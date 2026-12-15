const GIS_SRC = 'https://accounts.google.com/gsi/client';
const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.appdata';
const SCOPE = `${DRIVE_SCOPE} openid email profile`;
const USERINFO_URL = 'https://openidconnect.googleapis.com/v1/userinfo';
const TOKENINFO_URL = 'https://oauth2.googleapis.com/tokeninfo';

let gisReady = null;

function loadGis() {
  if (window.google?.accounts?.oauth2) return Promise.resolve();
  if (gisReady) return gisReady;
  gisReady = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${GIS_SRC}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () => reject(new Error('Failed to load Google Identity Services')));
      return;
    }
    const script = document.createElement('script');
    script.src = GIS_SRC;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Google Identity Services'));
    document.head.appendChild(script);
  });
  return gisReady;
}

function decodeJwtPayload(token) {
  try {
    const part = String(token || '').split('.')[1];
    if (!part) return null;
    const b64 = part.replace(/-/g, '+').replace(/_/g, '/');
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch (_) {
    return null;
  }
}

async function fetchUserInfo(accessToken) {
  const res = await fetch(USERINFO_URL, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`UserInfo ${res.status}: ${text.slice(0, 120)}`);
  }
  const info = await res.json();
  if (!info?.sub) throw new Error('UserInfo response missing sub');
  return {
    sub: String(info.sub),
    email: info.email ? String(info.email) : null,
    name: info.name ? String(info.name) : null,
  };
}

function scopeSet(scopeStr) {
  return new Set(
    String(scopeStr || '')
      .split(/\s+/)
      .map((s) => s.trim())
      .filter(Boolean),
  );
}

function isAuthCancelError(err) {
  const msg = String(err?.message || err || '').toLowerCase();
  return (
    msg.includes('popup_closed') ||
    msg.includes('popup closed') ||
    msg.includes('access_denied') ||
    msg.includes('user_cancelled') ||
    msg.includes('user canceled') ||
    msg.includes('user cancelled')
  );
}

/**
 * True when the access token includes Drive appdata.
 * Prefers the GIS response scope string when present; otherwise asks tokeninfo.
 * Network/tokeninfo failures fail closed (return false).
 */
async function tokenHasDriveScope(accessToken, grantedScopeStr) {
  if (grantedScopeStr && scopeSet(grantedScopeStr).has(DRIVE_SCOPE)) return true;
  try {
    const res = await fetch(
      `${TOKENINFO_URL}?access_token=${encodeURIComponent(accessToken)}`,
    );
    if (!res.ok) return false;
    const info = await res.json();
    const granted = scopeSet(info.scope || info.scopes);
    return granted.has(DRIVE_SCOPE);
  } catch (_) {
    return false;
  }
}

/**
 * Browser Google auth helper. Interactive token requests must run from a click.
 * GIS token client does not return id_token; identity comes from UserInfo.
 */
export function createGoogleAuth({ clientId, onChange } = {}) {
  let accessToken = null;
  let expiresAt = 0;
  let profile = null;
  let lastGrantedScope = null;

  function emit() {
    // Do not pass the bearer token to UI listeners.
    onChange?.({
      signedIn: !!accessToken && Date.now() < expiresAt,
      expiresAt,
      profile,
    });
  }

  function clearLocalSession() {
    accessToken = null;
    expiresAt = 0;
    profile = null;
    lastGrantedScope = null;
  }

  async function requestToken({ prompt } = {}) {
    if (!clientId) throw new Error('Set a Google OAuth client ID first');
    await loadGis();
    return new Promise((resolve, reject) => {
      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: SCOPE,
        // After logout/re-login, force the full scope set (Drive + identity) in one consent.
        callback: async (response) => {
          if (response.error) {
            reject(new Error(response.error_description || response.error));
            return;
          }
          try {
            const token = response.access_token;
            const expiresIn = Number(response.expires_in || 3600);
            lastGrantedScope = response.scope || null;
            // Token model never returns id_token; resolve identity via UserInfo.
            const nextProfile = await fetchUserInfo(token);
            if (response.id_token) {
              const payload = decodeJwtPayload(response.id_token);
              if (payload?.email && !nextProfile.email) nextProfile.email = payload.email;
              if (payload?.name && !nextProfile.name) nextProfile.name = payload.name;
            }
            accessToken = token;
            expiresAt = Date.now() + expiresIn * 1000;
            profile = nextProfile;
            emit();
            resolve(token);
          } catch (err) {
            clearLocalSession();
            emit();
            reject(err);
          }
        },
        error_callback: (err) => reject(new Error(err?.message || err?.type || 'auth failed')),
      });
      const opts = {};
      if (prompt !== undefined) opts.prompt = prompt;
      client.requestAccessToken(opts);
    });
  }

  /**
   * Acquire a token that includes drive.appdata.
   * Escalates quiet → consent at most once. User cancel never opens a second popup.
   */
  async function requestDriveToken({ prompt, allowConsentRetry = true } = {}) {
    let token;
    try {
      token = await requestToken({ prompt });
    } catch (err) {
      if (!allowConsentRetry || prompt === 'consent' || isAuthCancelError(err)) throw err;
      // Quiet request failed without a user dismiss (e.g. no prior grant).
      return requestDriveToken({ prompt: 'consent', allowConsentRetry: false });
    }
    if (await tokenHasDriveScope(token, lastGrantedScope)) return token;
    clearLocalSession();
    emit();
    if (!allowConsentRetry || prompt === 'consent') {
      throw new Error(
        'Google sign-in is missing Drive backup permission. Use Sign in again and accept Drive access.',
      );
    }
    return requestDriveToken({ prompt: 'consent', allowConsentRetry: false });
  }

  return {
    getAccessToken() {
      if (accessToken && Date.now() < expiresAt - 5000) return accessToken;
      return null;
    },
    getProfile() {
      return profile;
    },
    isSignedIn() {
      return !!this.getAccessToken() && !!profile?.sub;
    },
    async signIn() {
      // Single escalation path lives in requestDriveToken — no outer consent fallback.
      return requestDriveToken({ prompt: '', allowConsentRetry: true });
    },
    async ensureTokenInteractive() {
      const current = this.getAccessToken();
      if (current && profile?.sub) {
        if (await tokenHasDriveScope(current, lastGrantedScope)) return current;
        clearLocalSession();
        emit();
      }
      return requestDriveToken({ prompt: '', allowConsentRetry: true });
    },
    async trySilentToken() {
      const current = this.getAccessToken();
      if (current && profile?.sub) {
        if (await tokenHasDriveScope(current, lastGrantedScope)) return current;
        return null;
      }
      try {
        return await requestDriveToken({ prompt: '', allowConsentRetry: false });
      } catch (_) {
        return null;
      }
    },
    signOut() {
      // Clear the in-tab session only. Revoking the grant often causes the next
      // Sign in to return an identity-only token (Drive 403 insufficient scopes).
      clearLocalSession();
      emit();
    },
  };
}
