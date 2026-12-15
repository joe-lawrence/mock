/**
 * Google Drive appDataFolder adapter.
 * getAccessToken must return a current bearer token string.
 */
export function createGoogleDrive({ getAccessToken }) {
  async function authHeaders() {
    const token = typeof getAccessToken === 'function' ? await getAccessToken() : getAccessToken;
    if (!token) throw new Error('Not signed in');
    return { Authorization: `Bearer ${token}` };
  }

  async function driveFetch(url, opts = {}) {
    const headers = {
      ...(await authHeaders()),
      ...(opts.headers || {}),
    };
    const res = await fetch(url, { ...opts, headers });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`Drive ${res.status}: ${text.slice(0, 200)}`);
    }
    return res;
  }

  async function listAll() {
    const files = [];
    let pageToken = '';
    do {
      const params = new URLSearchParams({
        spaces: 'appDataFolder',
        pageSize: '100',
        fields: 'nextPageToken,files(id,name,createdTime,modifiedTime,appProperties)',
        q: "trashed=false",
      });
      if (pageToken) params.set('pageToken', pageToken);
      const res = await driveFetch(`https://www.googleapis.com/drive/v3/files?${params}`);
      const data = await res.json();
      for (const f of data.files || []) {
        files.push({
          id: f.id,
          name: f.name,
          createdTime: f.createdTime,
          modifiedTime: f.modifiedTime,
          appProperties: f.appProperties || {},
          kind: f.appProperties?.kind,
          maxClock: f.appProperties?.maxClock,
          deviceId: f.appProperties?.deviceId,
          snapshotId: f.appProperties?.snapshotId,
        });
      }
      pageToken = data.nextPageToken || '';
    } while (pageToken);
    return files;
  }

  return {
    kind: 'google',
    async listFiles() {
      return listAll();
    },
    async readFile(fileId) {
      const res = await driveFetch(
        `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media`,
      );
      return res.json();
    },
    async createFile({ name, body, appProperties = {} }) {
      const metadata = {
        name,
        parents: ['appDataFolder'],
        appProperties: Object.fromEntries(
          Object.entries(appProperties).map(([k, v]) => [k, String(v)]),
        ),
      };
      const metaJson = JSON.stringify(metadata);
      const bodyJson = JSON.stringify(body);
      let boundary = `boundary_${crypto.randomUUID().replace(/-/g, '')}`;
      // Ensure the MIME delimiter cannot appear in either JSON part.
      while (metaJson.includes(boundary) || bodyJson.includes(boundary)) {
        boundary = `boundary_${crypto.randomUUID().replace(/-/g, '')}`;
      }
      const multipart =
        `--${boundary}\r\n` +
        `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
        `${metaJson}\r\n` +
        `--${boundary}\r\n` +
        `Content-Type: application/json\r\n\r\n` +
        `${bodyJson}\r\n` +
        `--${boundary}--`;
      const res = await driveFetch(
        'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,createdTime,modifiedTime,appProperties',
        {
          method: 'POST',
          headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
          body: multipart,
        },
      );
      return res.json();
    },
    async updateFile(fileId, { body, appProperties } = {}) {
      if (appProperties) {
        await driveFetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            appProperties: Object.fromEntries(
              Object.entries(appProperties).map(([k, v]) => [k, String(v)]),
            ),
          }),
        });
      }
      if (body !== undefined) {
        const res = await driveFetch(
          `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(fileId)}?uploadType=media&fields=id,name,modifiedTime,appProperties`,
          {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
          },
        );
        return res.json();
      }
      return { id: fileId };
    },
    async deleteFile(fileId) {
      await driveFetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}`, {
        method: 'DELETE',
      });
    },
  };
}
