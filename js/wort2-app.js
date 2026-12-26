import {
      setPiperAudioContextProvider,
      unlockPiperAudio,
      ensurePiperReady,
      speakGermanPiper,
      stopPiperAudio,
      isPiperReady,
    } from './piper-tts.js?v=wort2-piper-4';
    import { buildWort2Vocab } from './wort2-vocab.js?v=20261226-pron2';
    import {
      getExampleSentence,
      buildDictionaryReadings,
      resolvePluralForLemma,
    } from './wort2-dict.js?v=wort2-lexicon10';
    import { DICTIONARY_IMAGES } from './wort2-dict-images.js?v=1';
    import { buildDictionaryCard } from './wort2-citation.js?v=cite6';
    import {
      primaryMeaningGloss,
      getMeaningAcceptSet,
      getPluralMeaningAcceptSet,
      getLemmaAcceptSet,
      answersMatchAcceptSet,
      normalizeMeaningAnswer,
      formatGermanLemmaWithArticle,
      nounArticle,
      scoreTypedGermanAnswer,
      matchSisterGermanAnswer,
      matchSecondarySenseEnglish,
      meaningInvertChance,
      pickMeaningDistractors,
      buildMeaningMcOptions,
      meaningArticleTrapEligible,
      buildPluralGlossMcOptions,
      mcMeaningPluralGloss,
      canOfferEnglishPluralGloss,
    } from './wort2-meaning.js?v=meaning15';

    import {
      canOfferPluralMeaningCard,
      buildPluralMeaningMcOptions,
      formatNominativePlural,
      scoreTypedPluralAnswer,
      pickPluralMeaningSlot,
    } from './wort2-plural-foils.js?v=plural-foils7';
    import { flaggedCueHtml } from './lang-flags.js?v=1202flagalign';
    import {
      playKaraokeFlow,
      clearKaraokeTimers,
    } from './wort2-karaoke-flow.js?v=20261127-karaoke';
    import { karaokeSyllablesForPhrase } from './wort2-german-syllables.js?v=20261226-syl4';
    import {
      annotateBeatsWithPhonetics,
      phoneticHintForBeats,
    } from './wort2-german-phonetics.js?v=20261226-phon3';
    import { PHONETIC_OVERRIDES } from './wort2-phonetic-overrides.js?v=20261226-ov4';
    import {
      MAX_SCORE as SRS_MAX_SCORE,
      GRADUATION_RATIO as SRS_GRADUATION_RATIO,
      LEARNING_WORKING_SET_CAP,
      PACK_MOSTLY_MASTERED_RATIO,
      selectLearningWorkingSetIds,
      filterDealPool,
      sortDealWeight,
      meaningDealWeight,
      evaluatePackGraduation,
      findLowestUngraduatedPack,
      shouldAutoMiniSprint,
      sequentialPackRank,
      sequentialPackBias,
      selectSpotlightPackIndices,
      groupContiguousRuns,
      SPOTLIGHT_WEIGHT_COVERAGE,
      oldestScoreWeight,
      orderByLowestScore,
    } from './wort2-srs.js?v=srs6';
    import { createWort2Sync } from './wort2-sync.js?v=sync11';
    import { createSessionRosette } from './wort2-session-rosette.js?v=rosette11';
    const { VOCAB_DATA, LEVEL_DEFINITIONS, DICTIONARY } = buildWort2Vocab();

document.documentElement.dataset.wortBoot = 'loading';
const __wortBootLine = document.getElementById('app-status-line');
if (__wortBootLine) __wortBootLine.textContent = 'Loading JS…';

    // Immediately clear stuck overlays (Safari can leave `hidden`+`flex` visible).
    ['translation-popover', 'session-report-modal', 'word-bank-modal', 'pack-skyline-modal', 'confirm-toast', 'sync-blocking-overlay', 'sync-seed-modal', 'pool-exhausted-panel'].forEach((id) => {
      document.getElementById(id)?.classList.add('hidden');
    });

    // =========================================================================
    // 1. CURRICULUM VOCABULARY DATASET (nouns-gender.md & case.md)
    // =========================================================================
    // Visual styling tokens per grammatical trait (Blue=Masc, Red=Fem, Green=Neut, Green=Akk, Blue=Dat)
    const TRAIT_STYLES = {
      'der': {
        badgeBg: 'wm-badge wm-badge-der',
        headerBg: 'wm-header-der border',
        colTint: 'wm-col-der',
        titleText: 'wm-title-der',
        subLabel: 'Masculine',
        cardRevealBg: 'wm-card-der border-2',
        cardInvertedBg: 'wm-inv-der border-2',
        cardMissBg: 'wm-miss-der border-2',
        badgeInvertedBg: 'wm-badge-inv wm-badge-inv-der'
      },
      'die': {
        badgeBg: 'wm-badge wm-badge-die',
        headerBg: 'wm-header-die border',
        colTint: 'wm-col-die',
        titleText: 'wm-title-die',
        subLabel: 'Feminine',
        cardRevealBg: 'wm-card-die border-2',
        cardInvertedBg: 'wm-inv-die border-2',
        cardMissBg: 'wm-miss-die border-2',
        badgeInvertedBg: 'wm-badge-inv wm-badge-inv-die'
      },
      'das': {
        badgeBg: 'wm-badge wm-badge-das',
        headerBg: 'wm-header-das border',
        colTint: 'wm-col-das',
        titleText: 'wm-title-das',
        subLabel: 'Neuter',
        cardRevealBg: 'wm-card-das border-2',
        cardInvertedBg: 'wm-inv-das border-2',
        cardMissBg: 'wm-miss-das border-2',
        badgeInvertedBg: 'wm-badge-inv wm-badge-inv-das'
      },
      'Akk': {
        badgeBg: 'wm-badge wm-badge-Akk',
        headerBg: 'wm-header-Akk border',
        colTint: 'wm-col-Akk',
        titleText: 'wm-title-Akk',
        subLabel: 'Accusative',
        cardRevealBg: 'wm-card-Akk border-2',
        cardInvertedBg: 'wm-inv-Akk border-2',
        cardMissBg: 'wm-miss-Akk border-2',
        badgeInvertedBg: 'wm-badge-inv wm-badge-inv-Akk'
      },
      'Dat': {
        badgeBg: 'wm-badge wm-badge-Dat',
        headerBg: 'wm-header-Dat border',
        colTint: 'wm-col-Dat',
        titleText: 'wm-title-Dat',
        subLabel: 'Dative',
        cardRevealBg: 'wm-card-Dat border-2',
        cardInvertedBg: 'wm-inv-Dat border-2',
        cardMissBg: 'wm-miss-Dat border-2',
        badgeInvertedBg: 'wm-badge-inv wm-badge-inv-Dat'
      },
      'Zwei': {
        badgeBg: 'wm-badge wm-badge-das',
        headerBg: 'wm-header-das border',
        colTint: 'wm-col-das',
        titleText: 'wm-title-das',
        subLabel: 'Both',
        cardRevealBg: 'wm-card-das border-2',
        cardInvertedBg: 'wm-inv-das border-2',
        cardMissBg: 'wm-miss-das border-2',
        badgeInvertedBg: 'wm-badge-inv wm-badge-inv-das'
      },
      '+en': {
        badgeBg: 'wm-badge wm-badge-pl-en',
        headerBg: 'wm-header-pl-en border',
        colTint: 'wm-col-pl-en',
        titleText: 'wm-title-pl-en',
        subLabel: 'en ending',
        cardRevealBg: 'wm-card-pl-en border-2',
        cardInvertedBg: 'wm-inv-pl-en border-2',
        cardMissBg: 'wm-miss-pl-en border-2',
        badgeInvertedBg: 'wm-badge-inv wm-badge-inv-pl-en'
      },
      '+e': {
        badgeBg: 'wm-badge wm-badge-pl-e',
        headerBg: 'wm-header-pl-e border',
        colTint: 'wm-col-pl-e',
        titleText: 'wm-title-pl-e',
        subLabel: 'e ending',
        cardRevealBg: 'wm-card-pl-e border-2',
        cardInvertedBg: 'wm-inv-pl-e border-2',
        cardMissBg: 'wm-miss-pl-e border-2',
        badgeInvertedBg: 'wm-badge-inv wm-badge-inv-pl-e'
      },
      '+er': {
        badgeBg: 'wm-badge wm-badge-pl-er',
        headerBg: 'wm-header-pl-er border',
        colTint: 'wm-col-pl-er',
        titleText: 'wm-title-pl-er',
        subLabel: 'er ending',
        cardRevealBg: 'wm-card-pl-er border-2',
        cardInvertedBg: 'wm-inv-pl-er border-2',
        cardMissBg: 'wm-miss-pl-er border-2',
        badgeInvertedBg: 'wm-badge-inv wm-badge-inv-pl-er'
      },
      '+s': {
        badgeBg: 'wm-badge wm-badge-pl-s',
        headerBg: 'wm-header-pl-s border',
        colTint: 'wm-col-pl-s',
        titleText: 'wm-title-pl-s',
        subLabel: 's ending',
        cardRevealBg: 'wm-card-pl-s border-2',
        cardInvertedBg: 'wm-inv-pl-s border-2',
        cardMissBg: 'wm-miss-pl-s border-2',
        badgeInvertedBg: 'wm-badge-inv wm-badge-inv-pl-s'
      },
      '—': {
        badgeBg: 'wm-badge wm-badge-pl-zero',
        headerBg: 'wm-header-pl-zero border',
        colTint: 'wm-col-pl-zero',
        titleText: 'wm-title-pl-zero',
        subLabel: 'no ending',
        cardRevealBg: 'wm-card-pl-zero border-2',
        cardInvertedBg: 'wm-inv-pl-zero border-2',
        cardMissBg: 'wm-miss-pl-zero border-2',
        badgeInvertedBg: 'wm-badge-inv wm-badge-inv-pl-zero'
      }
    };

    const DOMAIN_CONFIG = {
      nouns: { label: 'Gender', traits: ['der', 'die', 'das'] },
      case: { label: 'Case', traits: ['Akk', 'Dat', 'Zwei'] },
      plurals: { label: 'Plurals', traits: ['+en', '+e', '+er', '+s', '—'] },
    };
    const PACK_DOMAINS = ['nouns', 'case', 'plurals'];

    /** Domains that speak the category label once (anchors / Learning), not on every word. */
    function isCategoryLabelDomain(domain) {
      return domain === 'case' || domain === 'plurals';
    }

    // =========================================================================
    // 2. PERSISTENT STATE, MULTI-PACK SELECTION & COMPOUND GATING ENGINE
    // =========================================================================
    const STORAGE_KEY = 'wortmatch_sort_pwa_v6';
    /** Sentinel pack id for the dynamic global My Pack. */
    const USER_PACK_ID = 'user';
    const VOCAB_BY_ID = new Map(VOCAB_DATA.map((w) => [w.id, w]));
    const PLURAL_ID_BY_NOUN = new Map();
    for (const w of VOCAB_DATA) {
      if (w.domain === 'plurals' && w.genderSourceId) PLURAL_ID_BY_NOUN.set(w.genderSourceId, w.id);
    }

    /** Meaning scores live on the noun row; plural rows point at that noun. */
    function meaningCanonId(wordId) {
      const word = VOCAB_BY_ID.get(wordId);
      return word?.genderSourceId || wordId;
    }

    function meaningCanonWord(word) {
      if (word?.domain === 'plurals' && word.genderSourceId) {
        return VOCAB_BY_ID.get(word.genderSourceId) || word;
      }
      return word;
    }

    function skillScoreId(wordId, skill) {
      const word = VOCAB_BY_ID.get(wordId);
      if (!word || !wordId) return wordId;
      if (skill === 'meaning' || skill === 'meaningType') return word.genderSourceId || wordId;
      if (skill === 'pluralRecognize' || skill === 'pluralProduce') {
        if (word.domain === 'plurals') return wordId;
        return PLURAL_ID_BY_NOUN.get(wordId) || wordId;
      }
      return wordId;
    }

    let wort2Sync = null;
    let syncStatusInfo = {
      signedIn: false,
      pending: 0,
      syncing: false,
      phase: 'idle',
      lastSyncAt: null,
      lastError: null,
      hasClientId: false,
      email: null,
      peerHint: null,
    };
    let syncOverlayDepth = 0;
    let syncPeerDismissedAt = null;
    let syncCompleteFlashTimer = null;

    /*
     * Bootstrap Icons (cloud / cloud-check / cloud-arrow-up / cloud-arrow-down) — MIT License.
     * Copyright (c) 2019-2024 The Bootstrap Authors
     *
     * Permission is hereby granted, free of charge, to any person obtaining a copy
     * of this software and associated documentation files (the "Software"), to deal
     * in the Software without restriction, including without limitation the rights
     * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
     * copies of the Software, and to permit persons to whom the Software is
     * furnished to do so, subject to the following conditions:
     *
     * The above copyright notice and this permission notice shall be included in
     * all copies or substantial portions of the Software.
     *
     * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
     * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
     * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
     * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
     * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
     * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
     * THE SOFTWARE.
     */
    const SYNC_ICON_CLOUD = `<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" class="bi bi-cloud sync-cloud-icon" viewBox="0 0 16 16" aria-hidden="true"><!-- Bootstrap Icons — MIT License — Copyright (c) 2019-2024 The Bootstrap Authors --><path d="M4.406 3.342A5.53 5.53 0 0 1 8 2c2.69 0 4.923 2 5.166 4.579C14.758 6.804 16 8.137 16 9.773 16 11.569 14.502 13 12.687 13H3.781C1.708 13 0 11.366 0 9.318c0-1.763 1.266-3.223 2.942-3.593.143-.863.698-1.723 1.464-2.383m.653.757c-.757.653-1.153 1.44-1.153 2.056v.448l-.445.049C2.064 6.805 1 7.952 1 9.318 1 10.785 2.23 12 3.781 12h8.906C13.98 12 15 10.988 15 9.773c0-1.216-1.02-2.228-2.313-2.228h-.5v-.5C12.188 4.825 10.328 3 8 3a4.53 4.53 0 0 0-2.941 1.1z"/></svg>`;
    const SYNC_ICON_CLOUD_CHECK = `<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" class="bi bi-cloud-check sync-cloud-icon" viewBox="0 0 16 16" aria-hidden="true"><!-- Bootstrap Icons — MIT License — Copyright (c) 2019-2024 The Bootstrap Authors --><path fill-rule="evenodd" d="M10.354 6.146a.5.5 0 0 1 0 .708l-3 3a.5.5 0 0 1-.708 0l-1.5-1.5a.5.5 0 1 1 .708-.708L7 8.793l2.646-2.647a.5.5 0 0 1 .708 0"/><path d="M4.406 3.342A5.53 5.53 0 0 1 8 2c2.69 0 4.923 2 5.166 4.579C14.758 6.804 16 8.137 16 9.773 16 11.569 14.502 13 12.687 13H3.781C1.708 13 0 11.366 0 9.318c0-1.763 1.266-3.223 2.942-3.593.143-.863.698-1.723 1.464-2.383m.653.757c-.757.653-1.153 1.44-1.153 2.056v.448l-.445.049C2.064 6.805 1 7.952 1 9.318 1 10.785 2.23 12 3.781 12h8.906C13.98 12 15 10.988 15 9.773c0-1.216-1.02-2.228-2.313-2.228h-.5v-.5C12.188 4.825 10.328 3 8 3a4.53 4.53 0 0 0-2.941 1.1z"/></svg>`;
    const SYNC_ICON_CLOUD_UP = `<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" class="bi bi-cloud-arrow-up sync-cloud-icon" viewBox="0 0 16 16" aria-hidden="true"><!-- Bootstrap Icons — MIT License — Copyright (c) 2019-2024 The Bootstrap Authors --><path fill-rule="evenodd" d="M7.646 5.146a.5.5 0 0 1 .708 0l2 2a.5.5 0 0 1-.708.708L8.5 6.707V10.5a.5.5 0 0 1-1 0V6.707L6.354 7.854a.5.5 0 1 1-.708-.708z"/><path d="M4.406 3.342A5.53 5.53 0 0 1 8 2c2.69 0 4.923 2 5.166 4.579C14.758 6.804 16 8.137 16 9.773 16 11.569 14.502 13 12.687 13H3.781C1.708 13 0 11.366 0 9.318c0-1.763 1.266-3.223 2.942-3.593.143-.863.698-1.723 1.464-2.383m.653.757c-.757.653-1.153 1.44-1.153 2.056v.448l-.445.049C2.064 6.805 1 7.952 1 9.318 1 10.785 2.23 12 3.781 12h8.906C13.98 12 15 10.988 15 9.773c0-1.216-1.02-2.228-2.313-2.228h-.5v-.5C12.188 4.825 10.328 3 8 3a4.53 4.53 0 0 0-2.941 1.1z"/></svg>`;
    const SYNC_ICON_CLOUD_DOWN = `<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" class="bi bi-cloud-arrow-down sync-cloud-icon" viewBox="0 0 16 16" aria-hidden="true"><!-- Bootstrap Icons — MIT License — Copyright (c) 2019-2024 The Bootstrap Authors --><path fill-rule="evenodd" d="M7.646 10.854a.5.5 0 0 0 .708 0l2-2a.5.5 0 0 0-.708-.708L8.5 9.293V5.5a.5.5 0 0 0-1 0v3.793L6.354 8.146a.5.5 0 1 0-.708.708z"/><path d="M4.406 3.342A5.53 5.53 0 0 1 8 2c2.69 0 4.923 2 5.166 4.579C14.758 6.804 16 8.137 16 9.773 16 11.569 14.502 13 12.687 13H3.781C1.708 13 0 11.366 0 9.318c0-1.763 1.266-3.223 2.942-3.593.143-.863.698-1.723 1.464-2.383m.653.757c-.757.653-1.153 1.44-1.153 2.056v.448l-.445.049C2.064 6.805 1 7.952 1 9.318 1 10.785 2.23 12 3.781 12h8.906C13.98 12 15 10.988 15 9.773c0-1.216-1.02-2.228-2.313-2.228h-.5v-.5C12.188 4.825 10.328 3 8 3a4.53 4.53 0 0 0-2.941 1.1z"/></svg>`;

    function syncVisualState(info = syncStatusInfo) {
      const phase = info.phase || (info.syncing ? 'syncing' : 'idle');
      if (info.lastError && !info.syncing) {
        return { kind: 'cloud', tone: 'problem', pulse: false, label: 'problem' };
      }
      if (info.syncing || phase === 'uploading' || phase === 'syncing') {
        if (phase === 'downloading') {
          return { kind: 'down', tone: 'ok', pulse: true, label: 'downloading' };
        }
        return { kind: 'up', tone: 'ok', pulse: true, label: 'uploading' };
      }
      if (phase === 'downloading') {
        return { kind: 'down', tone: 'ok', pulse: true, label: 'downloading' };
      }
      if (phase === 'synced') {
        return { kind: 'check', tone: 'ok', pulse: false, label: 'synced' };
      }
      if (!info.hasClientId || !info.signedIn) {
        return { kind: 'cloud', tone: 'disabled', pulse: false, label: 'disabled' };
      }
      if (info.peerHint?.stale) {
        return { kind: 'cloud', tone: 'problem', pulse: false, label: 'stale' };
      }
      return { kind: 'cloud', tone: 'ok', pulse: false, label: 'ok' };
    }

    function syncIconHtml(visual) {
      const toneClass =
        visual.tone === 'disabled'
          ? 'is-disabled'
          : visual.tone === 'problem'
            ? 'is-problem'
            : 'is-ok';
      const pulseClass = visual.pulse ? ' is-pulse' : '';
      const svg =
        visual.kind === 'check'
          ? SYNC_ICON_CLOUD_CHECK
          : visual.kind === 'up'
            ? SYNC_ICON_CLOUD_UP
            : visual.kind === 'down'
              ? SYNC_ICON_CLOUD_DOWN
              : SYNC_ICON_CLOUD;
      return svg.replace(
        'class="bi',
        `class="${toneClass}${pulseClass} bi`,
      );
    }

    function formatSyncStatus(info = syncStatusInfo) {
      const phase = info.phase || '';
      if (info.syncing || phase === 'uploading') return 'Backup: uploading…';
      if (phase === 'downloading') return 'Backup: downloading…';
      if (phase === 'synced') return 'Backup: synced';
      if (info.lastError) return `Backup: ${info.lastError}`;
      const pending = info.pending ? ` · ${info.pending} pending` : '';
      const peer = info.peerHint?.stale ? ' · other device newer' : '';
      if (info.signedIn) {
        const when = info.lastSyncAt
          ? ` · synced ${info.lastSyncAt.slice(11, 19)}`
          : '';
        return `Backup: ${info.email || 'signed in'}${when}${pending}${peer}`;
      }
      if (info.hasClientId) return `Backup: signed out${pending}`;
      return `Backup: local only${pending}`;
    }

    function paintSyncStatusTarget(el, text, visual) {
      if (!el) return;
      const icon = syncIconHtml(visual);
      const textSpan = el.querySelector?.('.sync-status-text');
      if (textSpan) {
        el.querySelectorAll('.sync-cloud-icon, svg.bi-cloud, svg.bi-cloud-check, svg.bi-cloud-arrow-up, svg.bi-cloud-arrow-down').forEach((n) => n.remove());
        textSpan.insertAdjacentHTML('beforebegin', icon);
        textSpan.textContent = text;
        return;
      }
      el.innerHTML = `${icon}<span class="sync-status-text"></span>`;
      const span = el.querySelector('.sync-status-text');
      if (span) span.textContent = text;
    }

    let syncSeedResolver = null;

    function openSyncSeedModal({ reason = 'first-sync' } = {}) {
      const modal = document.getElementById('sync-seed-modal');
      const title = document.getElementById('sync-seed-title');
      const copy = document.getElementById('sync-seed-copy');
      if (title) {
        title.textContent =
          reason === 'account-switch'
            ? 'Google account changed'
            : 'Scores on cloud and this device';
      }
      if (copy) {
        copy.textContent =
          reason === 'account-switch'
            ? 'This Google account already has a backup, and this browser still has scores from before. How should we combine them?'
            : 'This Google account already has a backup, and this device has local scores. How should we combine them?';
      }
      modal?.classList.remove('hidden');
      // Don't leave the blocking overlay covering the chooser.
      document.getElementById('sync-blocking-overlay')?.classList.add('hidden');
    }

    function closeSyncSeedModal() {
      document.getElementById('sync-seed-modal')?.classList.add('hidden');
    }

    function chooseSyncSeedConflict(info = {}) {
      return new Promise((resolve) => {
        syncSeedResolver = resolve;
        openSyncSeedModal(info);
      });
    }

    function resolveSyncSeedChoice(choice) {
      const resolve = syncSeedResolver;
      syncSeedResolver = null;
      closeSyncSeedModal();
      if (resolve) resolve(choice);
    }

    function setSyncBlockingOverlay(visible, info = syncStatusInfo) {
      const overlay = document.getElementById('sync-blocking-overlay');
      const iconEl = document.getElementById('sync-blocking-icon');
      const labelEl = document.getElementById('sync-blocking-label');
      if (!overlay) return;
      if (info.phase === 'choosing') {
        overlay.classList.add('hidden');
        overlay.setAttribute('aria-busy', 'false');
        return;
      }
      if (visible) {
        const phase = info.phase || '';
        const visual =
          phase === 'downloading'
            ? { kind: 'down', tone: 'ok', pulse: true }
            : phase === 'synced'
              ? { kind: 'check', tone: 'ok', pulse: false }
              : { kind: 'up', tone: 'ok', pulse: true };
        if (iconEl) iconEl.innerHTML = syncIconHtml(visual);
        if (labelEl) {
          labelEl.textContent =
            phase === 'downloading'
              ? 'Downloading scores…'
              : phase === 'synced'
                ? 'Backup complete'
                : phase === 'uploading'
                  ? 'Uploading scores…'
                  : 'Backing up scores…';
        }
        overlay.classList.remove('hidden');
        overlay.setAttribute('aria-busy', phase === 'synced' ? 'false' : 'true');
      } else if (syncOverlayDepth <= 0) {
        overlay.classList.add('hidden');
        overlay.setAttribute('aria-busy', 'false');
      }
    }

    function beginSyncOverlay() {
      syncOverlayDepth += 1;
      setSyncBlockingOverlay(true, syncStatusInfo);
    }

    function endSyncOverlay() {
      syncOverlayDepth = Math.max(0, syncOverlayDepth - 1);
      if (syncOverlayDepth === 0) setSyncBlockingOverlay(false);
    }

    async function runBlockingSync(runner) {
      beginSyncOverlay();
      try {
        return await runner();
      } finally {
        if (syncStatusInfo.phase === 'synced' || syncStatusInfo.phase === 'error') {
          setSyncBlockingOverlay(true, syncStatusInfo);
          await new Promise((r) => setTimeout(r, syncStatusInfo.phase === 'synced' ? 450 : 0));
        }
        endSyncOverlay();
      }
    }

    function paintPlaySyncButtons(visual = syncVisualState(syncStatusInfo)) {
      const pending = syncStatusInfo.pending || 0;
      const peerStale = !!syncStatusInfo.peerHint?.stale;
      const icon = syncIconHtml(visual);
      document.querySelectorAll('.sync-play-btn').forEach((btn) => {
        const iconSlot = btn.querySelector('.sync-play-btn-icon');
        const countEl = btn.querySelector('.sync-play-btn-count');
        if (iconSlot) iconSlot.innerHTML = icon;
        if (countEl) countEl.textContent = String(pending);
        btn.classList.toggle('is-empty', pending === 0);
        btn.classList.toggle('has-peer-stale', peerStale);
        btn.toggleAttribute('disabled', !!syncStatusInfo.syncing);
        const label =
          pending > 0
            ? `Sync backup · ${pending} pending`
            : peerStale
              ? 'Sync backup · other device newer'
              : 'Sync backup';
        btn.setAttribute('aria-label', label);
        btn.setAttribute('title', label);
      });
    }

    function renderSyncStatus(info) {
      if (info) syncStatusInfo = { ...syncStatusInfo, ...info };
      if (syncStatusInfo.phase === 'synced' && !syncStatusInfo.syncing) {
        if (syncCompleteFlashTimer) clearTimeout(syncCompleteFlashTimer);
        syncCompleteFlashTimer = setTimeout(() => {
          if (syncStatusInfo.phase === 'synced' && !syncStatusInfo.syncing) {
            syncStatusInfo = { ...syncStatusInfo, phase: 'idle' };
            renderSyncStatus();
          }
        }, 1600);
      }
      const text = formatSyncStatus(syncStatusInfo);
      const visual = syncVisualState(syncStatusInfo);
      paintSyncStatusTarget(document.getElementById('sync-menu-status'), text, visual);
      paintHeaderStatus();
      paintSyncStatusTarget(document.getElementById('sync-session-status'), text, visual);
      paintPlaySyncButtons(visual);
      if (syncStatusInfo.phase === 'choosing') {
        setSyncBlockingOverlay(false, syncStatusInfo);
      } else if (syncOverlayDepth > 0) {
        setSyncBlockingOverlay(true, syncStatusInfo);
      }

      // Header cloud buttons carry pending count; keep the floating banner off.
      document.getElementById('sync-play-banner')?.classList.add('hidden');

      document.getElementById('btn-sync-now')?.toggleAttribute('disabled', !!syncStatusInfo.syncing);
      document.getElementById('btn-sync-session')?.toggleAttribute('disabled', !!syncStatusInfo.syncing);
      document.getElementById('btn-sync-sign-in')?.toggleAttribute('disabled', !!syncStatusInfo.syncing);
    }

    async function runPlaySyncNow() {
      if (!wort2Sync) return;
      try {
        await runBlockingSync(async () => wort2Sync.syncNow());
        await wort2Sync.checkPeerRecency();
        updateHeaderAndLegend?.();
      } catch (err) {
        renderSyncStatus({ lastError: String(err?.message || err) });
      }
    }

    /**
     * Mid-play cloud button: sync now, but if Drive is newer than this device’s
     * last sync, ask before merging cross-device updates.
     */
    async function handlePlaySyncClick() {
      if (!wort2Sync || syncStatusInfo.syncing) return;
      if (!syncStatusInfo.hasClientId) {
        showConfirmToast({
          message: 'Set a Google client ID in the Backup menu to sync scores.',
          yesLabel: 'OK',
          noLabel: 'Close',
          onYes: () => {},
        });
        return;
      }
      if (!syncStatusInfo.signedIn) {
        showConfirmToast({
          message: 'Sign in to Google to sync your score backup?',
          yesLabel: 'Sign in',
          noLabel: 'Cancel',
          onYes: () => {
            void (async () => {
              try {
                await wort2Sync.signIn();
                await runPlaySyncNow();
              } catch (err) {
                renderSyncStatus({ lastError: String(err?.message || err) });
              }
            })();
          },
        });
        return;
      }

      let peer = null;
      try {
        peer = await wort2Sync.checkPeerRecency();
      } catch (_) {
        peer = null;
      }
      if (peer?.stale) {
        showConfirmToast({
          message:
            'Cloud backup was updated more recently on another device. Sync now to merge both?',
          yesLabel: 'Sync',
          noLabel: 'Cancel',
          onYes: () => {
            void runPlaySyncNow();
          },
        });
        return;
      }
      await runPlaySyncNow();
    }

    /**
     * Soft one-active-device rule: if another device synced more recently,
     * offer to sync before play (Cancel = play anyway).
     */
    async function guardPlayWithPeerSync(continueFn) {
      if (typeof continueFn !== 'function') return;
      if (!wort2Sync || !syncStatusInfo.signedIn) {
        continueFn();
        return;
      }
      let peer;
      try {
        peer = await wort2Sync.checkPeerRecency();
      } catch (_) {
        continueFn();
        return;
      }
      if (!peer?.stale) {
        continueFn();
        return;
      }
      const stamp = peer.newestPeer?.modifiedTime || peer.newerPeers?.[0]?.modifiedTime || '';
      if (stamp && stamp === syncPeerDismissedAt) {
        continueFn();
        return;
      }
      showConfirmToast({
        message: 'Another device synced more recently — sync before playing?',
        yesLabel: 'Sync',
        noLabel: 'Play anyway',
        onYes: () => {
          void runPlaySyncNow().then(() => continueFn());
        },
        onNo: () => {
          syncPeerDismissedAt = stamp || new Date().toISOString();
          continueFn();
        },
      });
    }

    function applySyncProgressToApp(dense, { replace = false } = {}) {
      if (!dense) return;
      if (replace) {
        const nextScores = {};
        const nextMeaning = {};
        const nextMeaningType = {};
        const nextPluralRec = {};
        const nextPluralProd = {};
        const nextPicture = {};
        for (const w of VOCAB_DATA) {
          nextScores[w.id] = typeof w.initialScore === 'number' ? w.initialScore : 0;
          nextMeaning[w.id] = 0;
          nextMeaningType[w.id] = 0;
          nextPluralRec[w.id] = 0;
          nextPluralProd[w.id] = 0;
          nextPicture[w.id] = 0;
        }
        for (const [id, value] of Object.entries(dense.scores || {})) nextScores[id] = value;
        for (const [id, value] of Object.entries(dense.meaningScores || {})) nextMeaning[id] = value;
        for (const [id, value] of Object.entries(dense.meaningTypeScores || {})) nextMeaningType[id] = value;
        for (const [id, value] of Object.entries(dense.pluralRecognizeScores || {})) {
          nextPluralRec[id] = value;
        }
        for (const [id, value] of Object.entries(dense.pluralProduceScores || {})) {
          nextPluralProd[id] = value;
        }
        for (const [id, value] of Object.entries(dense.pictureScores || {})) nextPicture[id] = value;
        appState.scores = nextScores;
        appState.meaningScores = nextMeaning;
        appState.meaningTypeScores = nextMeaningType;
        appState.pluralRecognizeScores = nextPluralRec;
        appState.pluralProduceScores = nextPluralProd;
        appState.pictureScores = nextPicture;
        appState.meaningUserAliases = { ...(dense.meaningUserAliases || {}) };
        appState.userPackIds = Object.entries(dense.myPack || {})
          .filter(([, present]) => !!present)
          .map(([id]) => id);
      } else {
        for (const [id, value] of Object.entries(dense.scores || {})) {
          appState.scores[id] = value;
        }
        for (const [id, value] of Object.entries(dense.meaningScores || {})) {
          appState.meaningScores[id] = value;
        }
        for (const [id, value] of Object.entries(dense.meaningTypeScores || {})) {
          appState.meaningTypeScores[id] = value;
        }
        for (const [id, value] of Object.entries(dense.pluralRecognizeScores || {})) {
          appState.pluralRecognizeScores[id] = value;
        }
        for (const [id, value] of Object.entries(dense.pluralProduceScores || {})) {
          appState.pluralProduceScores[id] = value;
        }
        for (const [id, value] of Object.entries(dense.pictureScores || {})) {
          appState.pictureScores[id] = value;
        }
        for (const [id, aliases] of Object.entries(dense.meaningUserAliases || {})) {
          appState.meaningUserAliases[id] = aliases;
        }
        if (dense.myPack && typeof dense.myPack === 'object') {
          const set = new Set(appState.userPackIds || []);
          for (const [id, present] of Object.entries(dense.myPack)) {
            if (present) set.add(id);
            else set.delete(id);
          }
          appState.userPackIds = [...set];
        }
      }
      const prefs = dense.prefs || {};
      if (Array.isArray(prefs.packSelection)) {
        appState.setupPackKeys = [...prefs.packSelection];
      }
      if (typeof prefs.practice === 'string') appState.setupPractice = prefs.practice;
      if (typeof prefs.sortMode === 'string') appState.sortMode = normalizeSortMode(prefs.sortMode);
      if (typeof prefs.soundEnabled === 'boolean') appState.soundEnabled = prefs.soundEnabled;
      if (typeof prefs.speechEnabled === 'boolean') appState.speechEnabled = prefs.speechEnabled;
      updateHeaderAndLegend?.();
    }

    function syncNoteCurrentScore(wordId, skill) {
      if (!wort2Sync || !wordId || !skill) return;
      let value = 0;
      const scoreId = skillScoreId(wordId, skill);
      if (skill === 'sort') value = appState.scores[scoreId] ?? 0;
      else if (skill === 'meaning') value = appState.meaningScores[scoreId] ?? 0;
      else if (skill === 'meaningType') value = appState.meaningTypeScores[scoreId] ?? 0;
      else if (skill === 'pluralRecognize') value = appState.pluralRecognizeScores[scoreId] ?? 0;
      else if (skill === 'pluralProduce') value = appState.pluralProduceScores[scoreId] ?? 0;
      else if (skill === 'picture') value = appState.pictureScores[scoreId] ?? 0;
      else return;
      wort2Sync.noteScore(scoreId, skill, value);
    }
    const MAX_SCORE = SRS_MAX_SCORE;
    const GRADUATION_RATIO = SRS_GRADUATION_RATIO; // 75% Learned marks a pack complete
    /** Hard cap so column chips + learning anchors still fit on one screen. */
    const MAX_ROUND_SORTABLES = 6;

    const SORT_MODE_CAPTIONS = {
      low: 'Weakest scores in the selected packs come up first.',
      srs: 'Due and rusted words in the selected packs get the usual spaced boost.',
      oldest: 'Words whose scores were last updated longest ago come up first.',
      focus: 'Misses come back sooner',
      sequential: 'Classic balanced rounds',
      unfinished: 'Finish open packs'
    };
    const SORT_MODES = new Set(['low', 'srs', 'oldest']);
    function normalizeSortMode(mode) {
      if (mode === 'focus') return 'low';
      if (mode === 'sequential') return 'srs';
      if (mode === 'unfinished') return 'oldest';
      return SORT_MODES.has(mode) ? mode : 'srs';
    }

    let appState = {
      domain: 'nouns',          // 'nouns' | 'case' | 'plurals'
      selectedPacks: {
        nouns: [1],
        case: [1],
        plurals: [1],
      },
      packCatalog: 'planned-v1',
      sortMode: 'srs',   // 'low' | 'srs' | 'oldest' — word order within selected packs
      setupDeckType: 'packs', // 'packs' | 'smart'
      setupSmartId: 'hot',    // 'hot' | 'cold' | 'wrong'
      setupSmartIds: [],      // selected dynamic packs
      soundEnabled: true,
      speechEnabled: true,
      streak: 0,
      bestStreak: 0,
      scores: {},               // { [wordId]: number (0..8) } — grammar / Sort lane
      meaningScores: {},        // { [wordId]: number (0..8) } — Meaning · Read (DE → EN)
      meaningTypeScores: {},    // { [wordId]: number (0..8) } — Meaning · Type (EN → DE)
      pluralRecognizeScores: {}, // { [wordId]: number (0..8) } — Plural · Read
      pluralProduceScores: {},  // { [wordId]: number (0..8) } — Plural · Type
      pictureScores: {},        // { [wordId]: number (0..8) } — reserved for picture match
      scoreModel: 'split-v2',
      meaningFocus: 'mix',      // 'mix' | 'read' | 'type'
      meaningUserAliases: {},   // { [wordId]: string[] } — learner-accepted gloss/lemma overrides
      meaningBootstrapped: {},  // { [wordId]: true } — Meaning first-look (How well?) done
      introduced: {},           // { [wordId]: true } — taught as anchor or sprint before sortable
      lastMissAt: {},           // { [wordId]: timestamp } — last wrong sort
      meaningLastMissAt: {},    // { [wordId]: timestamp } — last wrong meaning card
      lastMissRound: {},        // { [wordId]: roundsPlayed } — Sort miss at round N
      meaningLastMissRound: {}, // { [wordId]: roundsPlayed } — Meaning miss at round N
      lastSeenAt: {},           // { [wordId]: timestamp } — last Sort exposure
      meaningLastSeenAt: {},    // { [wordId]: timestamp } — last Meaning exposure
      roundsPlayed: 0,          // persistent Sort rounds + Meaning cards completed
      seenCombinations: [],     // Array of sorted ID strings
      userPackIds: [],          // global My Pack vocab ids (cross-domain)
    };

    let currentRound = null;
    let isChecked = false;
    /** Answer mode: learning anchors have been moved to the top of each column. */
    let answerLayoutActive = false;
    let nextRoundTransitioning = false;
    /** When true, sort deals from the full selected-pack pool (bypass Learning working-set cap). */
    let dealRelaxed = false;
    let bankFilter = 'all';       // tier / status filter
    let bankTraitFilter = 'all';  // grammatical trait
    let bankPackFilter = 'all';   // pack id or 'all'
    let bankSort = 'pack';
    let bankQuery = '';
    let bankOpenId = null;        // legacy expanded-row id (unused in lean bank)
    let bankRenderLimit = 40;
    /** Which pack/deck is expanded in All-words bank (`null` = all collapsed). */
    let bankExpandedPackId = null;
    /** 'full' = Word Bank drawer; 'pack' = lean pack score preview from home long-press. */
    let bankViewMode = 'full';
    let bankSmartId = null;
    /** Domain used by a pack word-list preview. `all` means My Pack across domains. */
    let bankPackDomain = null;
    let setupPacksOpen = true;
    let setupConfigOpen = false;
    const setupOpenGroups = new Set(['Dynamic Packs', 'A1']);
    let setupScoreGlyph = 'petals';
    let setupPractice = 'meaning';
    let appTab = 'practice';
    let practicePage = 'home';
    let progressLane = 'read';
    let wordsTabQuery = '';
    let wordsTabExpandedPackId = null;
    let wordListGroupMode = 'pack'; // 'pack' | 'word'
    const BANK_PAGE_SIZE = 40;
    /** One-shot Bank → practice: force these into the next generateRound(). */
    let practiceFocus = null;     // { focusId, relatedIds: string[] } | null
    let activeScreen = 'intro'; // 'intro' | 'sprint' | 'meaning' | 'game'
    const MEANING_SESSION_LENGTH = 12;
    let meaningState = null;    // { queue, index, locked, card } | null

    /** Per play-session stats (reset when starting game/sprint from setup). */
    let sessionStats = null;
    let lastSessionReport = null;
    let sessionRosette = null;

    const SESSION_SKILL_KEYS = ['sort', 'meaning', 'meaningType', 'pluralRecognize', 'pluralProduce'];

    function emptySkillProgress() {
      const out = {};
      for (const skill of SESSION_SKILL_KEYS) {
        out[skill] = {
          gained: 0,
          lost: 0,
          upIds: new Set(),
          downIds: new Set(),
          practicedIds: new Set(),
        };
      }
      return out;
    }

    function createEmptySessionStats() {
      return {
        mode: 'sort', // 'sort' | 'sprint' | 'meaning'
        startedAt: Date.now(),
        rounds: 0,
        perfectRounds: 0,
        sortsCorrect: 0,
        sortsWrong: 0,
        introducedIds: new Set(),
        graduatedIds: new Set(),
        demotedIds: new Set(),
        practicedIds: new Set(),
        skillProgress: emptySkillProgress(),
        peakStreak: 0,
        mistakes: []
      };
    }

    function noteSessionSkillDelta(skill, wordId, prev, next) {
      if (!wordId || !SESSION_SKILL_KEYS.includes(skill)) return;
      const sess = ensureSessionStats();
      if (!sess.skillProgress) sess.skillProgress = emptySkillProgress();
      const row = sess.skillProgress[skill];
      if (!row) return;
      row.practicedIds.add(wordId);
      const before = Number(prev) || 0;
      const after = Number(next) || 0;
      const delta = after - before;
      if (delta > 0) {
        row.gained += delta;
        row.upIds.add(wordId);
      } else if (delta < 0) {
        row.lost += -delta;
        row.downIds.add(wordId);
      }
    }

    function snapshotSkillProgress(progress) {
      return SESSION_SKILL_KEYS.map((skill) => {
        const row = progress?.[skill] || {};
        const gained = Number(row.gained) || 0;
        const lost = Number(row.lost) || 0;
        return {
          skill,
          gained,
          lost,
          net: gained - lost,
          wordsUp: row.upIds?.size || 0,
          wordsDown: row.downIds?.size || 0,
          practiced: row.practicedIds?.size || 0,
        };
      });
    }

    function sessionProgressTotals(report) {
      const rows = Array.isArray(report?.skillProgress) ? report.skillProgress : [];
      return rows.reduce(
        (acc, row) => {
          acc.gained += Number(row.gained) || 0;
          acc.lost += Number(row.lost) || 0;
          acc.wordsUp += Number(row.wordsUp) || 0;
          acc.wordsDown += Number(row.wordsDown) || 0;
          return acc;
        },
        { gained: 0, lost: 0, wordsUp: 0, wordsDown: 0 },
      );
    }

    function noteSessionPracticed(wordId) {
      if (!wordId) return;
      ensureSessionStats().practicedIds.add(wordId);
    }

    /** Word ids temporarily removed from this play session's deal queues. */
    let sessionRetiredIds = new Set();

    function ensureSessionStats() {
      if (!sessionStats) sessionStats = createEmptySessionStats();
      return sessionStats;
    }

    function resetSessionStats() {
      sessionStats = createEmptySessionStats();
      sessionRetiredIds = new Set();
      dealRelaxed = false;
      hidePoolExhaustedPanel();
    }

    function isRetiredFromSession(wordId) {
      return !!(wordId && sessionRetiredIds.has(wordId));
    }

    function retireWordFromSession(wordId) {
      if (!wordId) return false;
      sessionRetiredIds.add(wordId);
      // Drop from already-dealt Meaning / Sprint queues (future cards only).
      if (meaningState?.queue?.length) {
        const cur = meaningState.index || 0;
        meaningState.queue = meaningState.queue.filter((w, i) => {
          if (i < cur) return true;
          if (i === cur) return true; // keep current card if already showing
          return w?.id !== wordId;
        });
      }
      if (sprintState?.queue?.length) {
        const cur = sprintState.index || 0;
        sprintState.queue = sprintState.queue.filter((w, i) => {
          if (i <= cur) return true;
          return w?.id !== wordId;
        });
      }
      return true;
    }

    function snapshotSessionReport() {
      if (!sessionStats || sessionStats.rounds < 1) return null;
      const s = sessionStats;
      const practicedIds = [...(s.practicedIds || [])];
      // Include miss / milestone ids so older in-session paths still contribute.
      for (const m of s.mistakes || []) if (m?.id) practicedIds.push(m.id);
      for (const id of s.introducedIds || []) practicedIds.push(id);
      for (const id of s.graduatedIds || []) practicedIds.push(id);
      for (const id of s.demotedIds || []) practicedIds.push(id);
      const packWordIds = [...new Set(setupSelectedWords().map((w) => w.id))];
      return {
        mode: s.mode || 'sort',
        startedAt: s.startedAt,
        endedAt: Date.now(),
        rounds: s.rounds,
        perfectRounds: s.perfectRounds,
        sortsCorrect: s.sortsCorrect,
        sortsWrong: s.sortsWrong,
        introduced: s.introducedIds.size,
        graduated: s.graduatedIds.size,
        demoted: s.demotedIds.size,
        practicedIds: [...new Set(practicedIds)],
        packWordIds,
        skillProgress: snapshotSkillProgress(s.skillProgress),
        peakStreak: s.peakStreak,
        bestAllTime: appState.bestStreak,
        endStreak: appState.streak,
        mistakes: s.mistakes.slice(0, 12)
      };
    }

    /** Current skill averages across every word in the session packs (not only practiced). */
    function sessionAggregateScoreState(report) {
      const ids = report?.packWordIds?.length
        ? report.packWordIds
        : setupSelectedWords().map((w) => w.id);
      const words = setupUniqueWords(
        [...new Set(ids)].map((id) => VOCAB_BY_ID.get(id)).filter(Boolean),
      );
      if (!words.length) {
        return { scores: [0, 0, 0, 0, 0], gray: [false, false, false, false, false] };
      }
      return averageDisplayScore(words);
    }

    function persistLastSessionReport(report) {
      lastSessionReport = report;
      try {
        if (report) sessionStorage.setItem('wort2_last_session', JSON.stringify(report));
        else sessionStorage.removeItem('wort2_last_session');
      } catch (_) {}
    }

    function loadLastSessionReport() {
      try {
        const raw = sessionStorage.getItem('wort2_last_session');
        if (raw) lastSessionReport = JSON.parse(raw);
      } catch (_) {
        lastSessionReport = null;
      }
    }

    function formatSessionDuration(ms) {
      const sec = Math.max(1, Math.round(ms / 1000));
      if (sec < 60) return `${sec}s`;
      const m = Math.floor(sec / 60);
      const r = sec % 60;
      return r ? `${m}m ${r}s` : `${m}m`;
    }

    function renderSessionReportBody(report) {
      const body = document.getElementById('session-report-body');
      const sub = document.getElementById('session-report-sub');
      if (!body || !report) return;
      const isMeaning = report.mode === 'meaning';
      const dur = formatSessionDuration(report.endedAt - report.startedAt);
      const unit = isMeaning ? 'card' : 'round';
      if (sub) {
        sub.textContent = `${dur} · ${report.rounds} ${unit}${report.rounds === 1 ? '' : 's'}${isMeaning ? ' · Meaning' : ''}`;
      }
      const accuracy = report.sortsCorrect + report.sortsWrong > 0
        ? Math.round((report.sortsCorrect / (report.sortsCorrect + report.sortsWrong)) * 100)
        : 0;
      const mistakeLines = report.mistakes.length
        ? report.mistakes.map(m =>
            `<li class="flex items-center gap-2 py-0.5"><span class="px-1.5 py-0.5 rounded text-[10px] font-extrabold shrink-0" style="background:var(--surface-2)">${m.trait}</span><span class="wm-word-scroll font-semibold">${m.pluralForm || m.word}</span></li>`
          ).join('')
        : '<li style="color:var(--muted)">No misses this session</li>';

      const thirdTile = isMeaning
        ? `<div class="rounded-xl px-3 py-2.5" style="background:var(--surface-2)">
            <p class="wm-section-label mb-0.5">Cards</p>
            <p class="wm-display text-xl font-semibold">${report.sortsCorrect}/${report.rounds}</p>
            <p class="text-[10px]" style="color:var(--muted)">right / answered</p>
          </div>`
        : `<div class="rounded-xl px-3 py-2.5" style="background:var(--surface-2)">
            <p class="wm-section-label mb-0.5">Rounds</p>
            <p class="wm-display text-xl font-semibold">${report.perfectRounds}/${report.rounds}</p>
            <p class="text-[10px]" style="color:var(--muted)">perfect / played</p>
          </div>`;

      const totals = sessionProgressTotals(report);
      const hasSkillProgress = Array.isArray(report.skillProgress);
      const netPoints = totals.gained - totals.lost;
      const progressHeadline = hasSkillProgress
        ? `${netPoints > 0 ? '+' : ''}${netPoints} point${Math.abs(netPoints) === 1 ? '' : 's'}`
        : `${Number(report.introduced) || 0} word${Number(report.introduced) === 1 ? '' : 's'} gained · ${Number(report.graduated) || 0} leveled up`;
      const progressDetail = hasSkillProgress
        ? `${totals.wordsUp} word${totals.wordsUp === 1 ? '' : 's'} improved${totals.lost ? ` · −${totals.lost} lost` : ''}`
        : `${Number(report.graduated) || 0} reached Learned`;
      const skillLines = hasSkillProgress
        ? report.skillProgress
            .filter((row) => row.practiced || row.gained || row.lost)
            .map((row) => {
              const label = SCORE_SKILLS[SESSION_SKILL_KEYS.indexOf(row.skill)]?.label || row.skill;
              const net = Number(row.net) || 0;
              const netText = `${net > 0 ? '+' : ''}${net}`;
              const moveBits = [
                row.wordsUp ? `${row.wordsUp} up` : '',
                row.wordsDown ? `${row.wordsDown} down` : '',
              ].filter(Boolean).join(' · ') || `${row.practiced || 0} practiced`;
              return `<div class="session-skill-delta">
                <span>${escapeBankHtml(label)}</span>
                <span class="session-skill-delta-val">${netText} · ${moveBits}</span>
              </div>`;
            })
            .join('')
        : '';

      body.innerHTML = `
        <div class="grid grid-cols-2 gap-2">
          <div class="rounded-xl px-3 py-2.5" style="background:var(--surface-2)">
            <p class="wm-section-label mb-0.5">Accuracy</p>
            <p class="wm-display text-xl font-semibold">${accuracy}%</p>
            <p class="text-[10px]" style="color:var(--muted)">${report.sortsCorrect} right · ${report.sortsWrong} wrong</p>
          </div>
          <div class="rounded-xl px-3 py-2.5" style="background:var(--surface-2)">
            <p class="wm-section-label mb-0.5">Streak</p>
            <p class="wm-display text-xl font-semibold">${report.peakStreak}</p>
            <p class="text-[10px]" style="color:var(--muted)">peak · best ever ${report.bestAllTime}</p>
          </div>
          ${thirdTile}
          <div class="rounded-xl px-3 py-2.5" style="background:var(--surface-2)">
            <p class="wm-section-label mb-0.5">Progress</p>
            <p class="wm-display text-xl font-semibold">${progressHeadline}</p>
            <p class="text-[10px]" style="color:var(--muted)">${progressDetail}</p>
          </div>
        </div>
        ${skillLines ? `<div class="session-skill-deltas">${skillLines}</div>` : ''}
        ${report.graduated ? `<p class="text-[11px]" style="color:var(--muted)">${report.graduated} word${report.graduated === 1 ? '' : 's'} reached Learned</p>` : ''}
        ${report.demoted ? `<p class="text-[11px]" style="color:var(--muted)">${report.demoted} word${report.demoted === 1 ? '' : 's'} slipped below Learned</p>` : ''}
        <div>
          <p class="wm-section-label mb-1">Misses to revisit</p>
          <ul class="text-xs space-y-0.5">${mistakeLines}</ul>
        </div>
      `;
    }

    function destroySessionRosette() {
      if (sessionRosette) {
        sessionRosette.destroy();
        sessionRosette = null;
      }
      document.getElementById('session-rosette')?.setAttribute('hidden', '');
      document.getElementById('session-rosette-wrap')?.setAttribute('hidden', '');
    }

    function mountSessionRosette(report) {
      const root = document.getElementById('session-rosette');
      const stageEl = document.getElementById('session-rosette-stage');
      const svgEl = document.getElementById('session-rosette-svg');
      const petalsLayer = document.getElementById('session-rosette-petals');
      const stemDot = document.getElementById('session-rosette-stem');
      const stemRing = document.getElementById('session-rosette-stem-ring');
      const particleCanvas = document.getElementById('session-rosette-particles');
      const barsEl = document.getElementById('session-rosette-bars');
      const barTracksEl = document.getElementById('session-rosette-bar-tracks');
      const barBaselineEl = document.getElementById('session-rosette-bar-baseline');
      const legendEl = document.getElementById('session-rosette-legend');
      if (!root || !stageEl || !svgEl || !petalsLayer || !stemDot || !barsEl || !barTracksEl || !legendEl) {
        return;
      }

      destroySessionRosette();
      root.removeAttribute('hidden');
      const modes = sessionRosetteModes(report);
      const wrap = document.getElementById('session-rosette-wrap');
      const caption = document.getElementById('session-rosette-caption');
      wrap?.removeAttribute('hidden');
      const applyModeChrome = (mode) => {
        if (caption) caption.textContent = mode?.caption || 'Aggregate Pack Scores';
        stageEl.setAttribute(
          'aria-label',
          mode?.ariaLabel || 'Aggregate pack scores. Tap to show session delta.',
        );
      };
      applyModeChrome(modes[0]);
      sessionRosette = createSessionRosette({
        stageEl,
        svgEl,
        petalsLayer,
        stemDot,
        stemRing,
        particleCanvas,
        barsEl,
        barTracksEl,
        barBaselineEl,
        legendEl,
        modes,
        scores: modes[0].scores,
        gray: modes[0].gray,
        legendDetails: modes[0].legendDetails,
        onModeChange: applyModeChrome,
      });
      // Defer so layout has size before converge offscreen radius is measured.
      requestAnimationFrame(() => {
        sessionRosette?.start(modes[0].scores, modes[0].gray, modes[0].legendDetails);
      });
    }

    function sessionRosetteModes(report) {
      const agg = sessionAggregateScoreState(report);
      const aggregate = {
        scores: agg.scores,
        gray: agg.gray,
        legendDetails: null,
        caption: 'Aggregate Pack Scores',
        ariaLabel: 'Aggregate pack scores. Tap to show session delta.',
      };
      if (!Array.isArray(report?.skillProgress)) return [aggregate];
      const rows = SESSION_SKILL_KEYS.map((skill) =>
        report.skillProgress.find((row) => row.skill === skill) || {
          skill,
          gained: 0,
          lost: 0,
          net: 0,
          practiced: 0,
        },
      );
      const peak = Math.max(1, ...rows.map((row) => Math.max(0, Number(row.net) || 0)));
      const delta = {
        scores: rows.map((row) => {
          const net = Math.max(0, Number(row.net) || 0);
          return Math.round((net / peak) * 8);
        }),
        gray: rows.map((row) => !(row.practiced || row.gained || row.lost)),
        legendDetails: rows.map((row) => {
          if (!(row.practiced || row.gained || row.lost)) return '—';
          const net = Number(row.net) || 0;
          return `${net > 0 ? '+' : ''}${net}`;
        }),
        caption: 'Session Delta',
        ariaLabel: 'Session delta. Tap to show aggregate pack scores.',
      };
      return [aggregate, delta];
    }

    function openSessionReport(report) {
      if (!report) return;
      persistLastSessionReport(report);
      renderSessionReportBody(report);
      const modal = document.getElementById('session-report-modal');
      if (modal) modal.classList.remove('hidden');
      mountSessionRosette(report);
      refreshIntroSessionCard();
    }

    function closeSessionReport() {
      destroySessionRosette();
      const modal = document.getElementById('session-report-modal');
      if (modal) modal.classList.add('hidden');
    }

    function refreshIntroSessionCard() {
      const card = document.getElementById('intro-session-card');
      const line = document.getElementById('intro-session-summary');
      if (!card || !line) return;
      if (!lastSessionReport || lastSessionReport.rounds < 1) {
        card.classList.add('hidden');
        return;
      }
      const r = lastSessionReport;
      const accuracy = r.sortsCorrect + r.sortsWrong > 0
        ? Math.round((r.sortsCorrect / (r.sortsCorrect + r.sortsWrong)) * 100)
        : 0;
      const unit = r.mode === 'meaning' ? 'cards' : 'rounds';
      const totals = sessionProgressTotals(r);
      const netPoints = totals.gained - totals.lost;
      const progressBit = Array.isArray(r.skillProgress)
        ? `${netPoints > 0 ? '+' : ''}${netPoints} pts`
        : r.mode === 'meaning'
          ? `↑${r.graduated} to Learned`
          : `+${r.introduced} introduced`;
      line.textContent = `${r.rounds} ${unit} · ${accuracy}% · peak streak ${r.peakStreak} · ${progressBit}`;
      card.classList.remove('hidden');
    }

    function leavePlayToIntro({ showReport = true } = {}) {
      flushMeaningResultSound();
      const report = snapshotSessionReport();
      if (report) persistLastSessionReport(report);
      sessionStats = null;
      meaningState = null;
      sprintState = null;
      dealRelaxed = false;
      hidePoolExhaustedPanel();
      appTab = 'practice';
      practicePage = 'setup';
      showScreen('intro');
      refreshIntroSessionCard();
      if (showReport && report) openSessionReport(report);
      // End-of-session backup only when something is actually pending (avoid
      // forcing another blocking sync right after a mid-game sync with a clean queue).
      const pending = wort2Sync?.pendingCount?.() ?? syncStatusInfo.pending ?? 0;
      if (wort2Sync && syncStatusInfo.signedIn && pending > 0) {
        void runBlockingSync(async () => wort2Sync.syncIfPossible()).then(() => {
          renderSyncStatus();
          updateHeaderAndLegend?.();
        });
      }
    }

    function loadState() {
      let savedPackCatalog = 'planned-v1';
      let savedScoreModel = 'split-v2';
      try {
        const raw =
          localStorage.getItem(STORAGE_KEY) ||
          localStorage.getItem('wortmatch_sort_pwa_v5') ||
          localStorage.getItem('wortmatch_sort_pwa_v4');
        if (raw) {
          const parsed = JSON.parse(raw);
          savedPackCatalog = parsed.packCatalog || null;
          savedScoreModel = parsed.scoreModel || null;
          appState = {
            ...appState,
            ...parsed,
            selectedPacks: { ...appState.selectedPacks, ...(parsed.selectedPacks || {}) },
            introduced: { ...(parsed.introduced || {}) },
            lastMissAt: { ...(parsed.lastMissAt || {}) },
            meaningScores: { ...(parsed.meaningScores || {}) },
            meaningTypeScores: { ...(parsed.meaningTypeScores || {}) },
            pluralRecognizeScores: { ...(parsed.pluralRecognizeScores || {}) },
            pluralProduceScores: { ...(parsed.pluralProduceScores || {}) },
            pictureScores: { ...(parsed.pictureScores || {}) },
            meaningLastMissAt: { ...(parsed.meaningLastMissAt || {}) },
            meaningUserAliases: { ...(parsed.meaningUserAliases || {}) },
            meaningBootstrapped: { ...(parsed.meaningBootstrapped || {}) },
            lastMissRound: { ...(parsed.lastMissRound || {}) },
            meaningLastMissRound: { ...(parsed.meaningLastMissRound || {}) },
            lastSeenAt: { ...(parsed.lastSeenAt || {}) },
            meaningLastSeenAt: { ...(parsed.meaningLastSeenAt || {}) },
            roundsPlayed: Number.isFinite(parsed.roundsPlayed) ? parsed.roundsPlayed : 0,
            userPackIds: Array.isArray(parsed.userPackIds) ? parsed.userPackIds : [],
          };
        }
      } catch (e) {
        console.warn('Could not load saved state:', e);
      }

      if (appState.domain === 'twoway') {
        appState.domain = 'case';
      }
      if (appState.setupPractice === 'twoway') {
        appState.setupPractice = 'case';
      }
      if (!DOMAIN_CONFIG[appState.domain]) {
        appState.domain = 'nouns';
      }

      // Old pack ids point at different contents after the planned catalog.
      if (savedPackCatalog !== 'planned-v1') {
        appState.selectedPacks = { nouns: [1], case: [1], plurals: [1] };
        delete appState.setupPackKeys;
      }
      appState.packCatalog = 'planned-v1';

      // Migrate legacy `twoway` domain selection into merged `case` packs 5 & 6.
      const hadTwowayPack =
        (Array.isArray(appState.selectedPacks?.twoway) && appState.selectedPacks.twoway.length > 0) ||
        (Array.isArray(appState.setupPackKeys) &&
          appState.setupPackKeys.some((k) => String(k).startsWith('twoway:')));
      if (hadTwowayPack) {
        appState.selectedPacks.case = normalizeSelectedPackList([
          ...(appState.selectedPacks.case || []),
          5,
          6,
        ]);
        if (Array.isArray(appState.setupPackKeys)) {
          appState.setupPackKeys = [
            ...new Set([
              ...appState.setupPackKeys.filter((k) => !String(k).startsWith('twoway:')),
              'case:5',
              'case:6',
            ]),
          ];
        }
      }
      if (appState.selectedPacks && 'twoway' in appState.selectedPacks) {
        delete appState.selectedPacks.twoway;
      }

      // Keep My Pack membership valid against current vocab.
      appState.userPackIds = [
        ...new Set(
          (appState.userPackIds || []).filter((id) => VOCAB_BY_ID.has(id)),
        ),
      ];
      PACK_DOMAINS.forEach((dom) => {
        const validIds = new Set((LEVEL_DEFINITIONS[dom] || []).map((l) => l.id));
        const raw = (appState.selectedPacks[dom] || []).filter(
          (id) => id === USER_PACK_ID || id === 'user' || validIds.has(Number(id)),
        );
        appState.selectedPacks[dom] = normalizeSelectedPackList(raw);
      });

      // Drop legacy Words-per-round mix fields from older saves.
      delete appState.learningCount;
      delete appState.learnedCount;
      delete appState.masteredCount;

      if (!appState.introduced || typeof appState.introduced !== 'object') {
        appState.introduced = {};
      }
      if (!appState.lastMissAt || typeof appState.lastMissAt !== 'object') {
        appState.lastMissAt = {};
      }
      if (!appState.meaningScores || typeof appState.meaningScores !== 'object') {
        appState.meaningScores = {};
      }
      if (!appState.meaningTypeScores || typeof appState.meaningTypeScores !== 'object') {
        appState.meaningTypeScores = {};
      }
      delete appState.meaningTypeSprintIds;
      delete appState.meaningTypeSprintDone;
      if (!['mix', 'read', 'type'].includes(appState.meaningFocus)) appState.meaningFocus = 'mix';
      if (!appState.pluralRecognizeScores || typeof appState.pluralRecognizeScores !== 'object') {
        appState.pluralRecognizeScores = {};
      }
      if (!appState.pluralProduceScores || typeof appState.pluralProduceScores !== 'object') {
        appState.pluralProduceScores = {};
      }
      if (!appState.pictureScores || typeof appState.pictureScores !== 'object') {
        appState.pictureScores = {};
      }
      if (!appState.meaningLastMissAt || typeof appState.meaningLastMissAt !== 'object') {
        appState.meaningLastMissAt = {};
      }
      if (!appState.meaningUserAliases || typeof appState.meaningUserAliases !== 'object') {
        appState.meaningUserAliases = {};
      }
      if (!appState.meaningBootstrapped || typeof appState.meaningBootstrapped !== 'object') {
        appState.meaningBootstrapped = {};
      }
      if (!appState.lastMissRound || typeof appState.lastMissRound !== 'object') {
        appState.lastMissRound = {};
      }
      if (!appState.meaningLastMissRound || typeof appState.meaningLastMissRound !== 'object') {
        appState.meaningLastMissRound = {};
      }
      if (!appState.lastSeenAt || typeof appState.lastSeenAt !== 'object') {
        appState.lastSeenAt = {};
      }
      if (!appState.meaningLastSeenAt || typeof appState.meaningLastSeenAt !== 'object') {
        appState.meaningLastSeenAt = {};
      }
      if (!Number.isFinite(appState.roundsPlayed)) {
        appState.roundsPlayed = 0;
      }
      // Migrate: Learned+ meaning scores already left first-look behind.
      VOCAB_DATA.forEach((item) => {
        const canon = item.genderSourceId || item.id;
        const nounScore = appState.meaningScores?.[canon];
        const rowScore = appState.meaningScores?.[item.id];
        if (item.genderSourceId && typeof rowScore === 'number') {
          appState.meaningScores[canon] = Math.max(Number(nounScore) || 0, rowScore);
        }
        const typeNoun = appState.meaningTypeScores?.[canon];
        const typeRow = appState.meaningTypeScores?.[item.id];
        if (item.genderSourceId && typeof typeRow === 'number') {
          appState.meaningTypeScores[canon] = Math.max(Number(typeNoun) || 0, typeRow);
        }
        if (item.genderSourceId && appState.meaningBootstrapped?.[item.id]) {
          appState.meaningBootstrapped[canon] = true;
        }
        if (item.genderSourceId && appState.meaningLastSeenAt?.[item.id]) {
          appState.meaningLastSeenAt[canon] = Math.max(
            Number(appState.meaningLastSeenAt[canon]) || 0,
            Number(appState.meaningLastSeenAt[item.id]) || 0,
          );
        }
        const ms = appState.meaningScores?.[canon];
        if (typeof ms === 'number' && ms >= 3) {
          appState.meaningBootstrapped[canon] = true;
        }
      });
      appState.sortMode = normalizeSortMode(appState.sortMode);
      if (!['hot', 'cold', 'wrong'].includes(appState.setupSmartId)) appState.setupSmartId = 'hot';
      if (!Array.isArray(appState.setupSmartIds) || (!appState.setupSmartIds.length && appState.setupDeckType === 'smart')) {
        appState.setupSmartIds =
          appState.setupDeckType === 'smart' ? [appState.setupSmartId] : [];
      }
      appState.setupSmartIds = ['hot', 'cold', 'wrong'].filter((id) => appState.setupSmartIds.includes(id));
      appState.setupDeckType = appState.setupSmartIds.length ? 'smart' : 'packs';
      if (appState.setupSmartIds.length) appState.setupSmartId = appState.setupSmartIds[0];

      PACK_DOMAINS.forEach((dom) => {
        const validIds = new Set((LEVEL_DEFINITIONS[dom] || []).map((l) => l.id));
        const raw = (appState.selectedPacks[dom] || []).filter(
          (id) => id === USER_PACK_ID || id === 'user' || validIds.has(Number(id)),
        );
        appState.selectedPacks[dom] = normalizeSelectedPackList(raw);
      });

      // split-v1 already stored Meaning as Read. Keep those scores and leave Type as saved.
      if (savedScoreModel !== 'split-v1' && savedScoreModel !== 'split-v2') {
        appState.introduced = {};
        appState.meaningBootstrapped = {};
        appState.scores = {};
        appState.meaningScores = {};
        appState.meaningTypeScores = {};
        appState.pluralRecognizeScores = {};
        appState.pluralProduceScores = {};
        appState.pictureScores = {};
      }
      appState.scoreModel = 'split-v2';

      // Seed missing scores from curated initialScore; Learned+ counts as already introduced.
      // Also reseed a never-played all-zero save (legacy v4/v5 ignored initialScore).
      const scoreIds = VOCAB_DATA.map(item => item.id);
      const allZero =
        scoreIds.length > 0 &&
        scoreIds.every(id => (appState.scores[id] ?? 0) === 0);
      const neverTaught = Object.keys(appState.introduced).length === 0;
      const reseedFromInitial = allZero && neverTaught;

      VOCAB_DATA.forEach(item => {
        if (typeof appState.scores[item.id] !== 'number' || reseedFromInitial) {
          appState.scores[item.id] =
            typeof item.initialScore === 'number' ? item.initialScore : 0;
        }
        if (typeof appState.meaningScores[item.id] !== 'number') {
          appState.meaningScores[item.id] = 0;
        }
        if (typeof appState.meaningTypeScores[item.id] !== 'number') {
          appState.meaningTypeScores[item.id] = 0;
        }
        if (typeof appState.pluralRecognizeScores[item.id] !== 'number') {
          appState.pluralRecognizeScores[item.id] = 0;
        }
        if (typeof appState.pluralProduceScores[item.id] !== 'number') {
          appState.pluralProduceScores[item.id] = 0;
        }
        if (typeof appState.pictureScores[item.id] !== 'number') {
          appState.pictureScores[item.id] = 0;
        }
        if (getTier(appState.scores[item.id]) !== 'learning') {
          appState.introduced[item.id] = true;
        }
      });
      saveState();
    }

    /** True once a word has been taught (anchor / sprint) or is already Learned+. */
    function isIntroduced(wordId) {
      if (!wordId) return false;
      if (appState.introduced[wordId]) return true;
      return getTier(appState.scores[wordId] ?? 0) !== 'learning';
    }

    function markIntroduced(wordId) {
      if (!wordId || appState.introduced[wordId]) return;
      appState.introduced[wordId] = true;
      if (sessionStats) sessionStats.introducedIds.add(wordId);
    }

    function saveState() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
      } catch (e) {
        console.warn('Could not save state:', e);
      }
    }

    const LOCAL_BACKUP_KIND = 'wortmatch-local-backup';
    const LOCAL_BACKUP_FORMAT = 1;

    function localBackupFilename() {
      const d = new Date();
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `wortmatch-backup-${y}-${m}-${day}.json`;
    }

    function buildLocalBackupPayload() {
      saveState();
      return {
        kind: LOCAL_BACKUP_KIND,
        formatVersion: LOCAL_BACKUP_FORMAT,
        exportedAt: new Date().toISOString(),
        storageKey: STORAGE_KEY,
        appState: JSON.parse(JSON.stringify(appState)),
      };
    }

    function localBackupFileFromPayload(payload) {
      const text = `${JSON.stringify(payload, null, 2)}\n`;
      return new File([text], localBackupFilename(), { type: 'application/json' });
    }

    function canShareBackupFile(file) {
      try {
        return !!(navigator.canShare && navigator.canShare({ files: [file] }));
      } catch (_) {
        return false;
      }
    }

    function refreshLocalBackupShareLabel() {
      const btn = document.getElementById('btn-local-backup-share');
      if (!btn) return;
      const probe = new File(['{}'], 'wortmatch-backup.json', { type: 'application/json' });
      btn.textContent = canShareBackupFile(probe) ? 'Share backup' : 'Download backup';
    }

    function downloadBackupFile(file) {
      const url = URL.createObjectURL(file);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name || localBackupFilename();
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    }

    async function shareOrDownloadLocalBackup() {
      const payload = buildLocalBackupPayload();
      const file = localBackupFileFromPayload(payload);
      setWortBrandMenuOpen(false);
      if (canShareBackupFile(file) && typeof navigator.share === 'function') {
        try {
          await navigator.share({
            files: [file],
            title: 'WortMatch backup',
            text: 'Local score backup',
          });
          return;
        } catch (err) {
          if (err && (err.name === 'AbortError' || err.name === 'NotAllowedError')) return;
          // Fall through to download if share fails for another reason.
        }
      }
      downloadBackupFile(file);
    }

    function unwrapLocalBackup(data) {
      if (!data || typeof data !== 'object' || Array.isArray(data)) {
        throw new Error('Backup file is not valid JSON object');
      }
      if (data.kind === LOCAL_BACKUP_KIND && data.appState && typeof data.appState === 'object') {
        return data.appState;
      }
      // Raw localStorage dump (DevTools copy) or older hand-made export.
      if (
        (data.scores && typeof data.scores === 'object') ||
        (data.meaningScores && typeof data.meaningScores === 'object')
      ) {
        return data;
      }
      throw new Error('Not a WortMatch score backup');
    }

    function clearAppStateMapsForRestore() {
      appState.scores = {};
      appState.meaningScores = {};
      appState.meaningTypeScores = {};
      appState.pluralRecognizeScores = {};
      appState.pluralProduceScores = {};
      appState.pictureScores = {};
      appState.meaningUserAliases = {};
      appState.meaningBootstrapped = {};
      appState.introduced = {};
      appState.lastMissAt = {};
      appState.meaningLastMissAt = {};
      appState.lastMissRound = {};
      appState.meaningLastMissRound = {};
      appState.lastSeenAt = {};
      appState.meaningLastSeenAt = {};
      appState.selectedPacks = { nouns: [], case: [], plurals: [] };
      appState.userPackIds = [];
      appState.seenCombinations = [];
      appState.setupPackKeys = [];
    }

    function applyLocalBackupState(rawState) {
      const state = unwrapLocalBackup(rawState);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      clearAppStateMapsForRestore();
      loadState();
      bankOpenId = null;
      updateHeaderAndLegend();
      if (elBankModal && !elBankModal.classList.contains('hidden')) renderWordBank();
      if (activeScreen === 'game') startNewRound();
    }

    function showLocalBackupNotice(message) {
      showConfirmToast({
        message,
        yesLabel: 'OK',
        noLabel: 'Close',
      });
    }

    async function restoreLocalBackupFromFile(file) {
      if (!file) return;
      const text = await file.text();
      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch (_) {
        showLocalBackupNotice('Could not read backup JSON.');
        return false;
      }
      try {
        unwrapLocalBackup(parsed);
      } catch (err) {
        showLocalBackupNotice(String(err?.message || err));
        return false;
      }
      return new Promise((resolve) => {
        showConfirmToast({
          message: 'Replace local scores with this backup file?',
          yesLabel: 'Restore',
          noLabel: 'Cancel',
          onYes: () => {
            try {
              applyLocalBackupState(parsed);
              showLocalBackupNotice('Local scores restored from file.');
              resolve(true);
            } catch (err) {
              showLocalBackupNotice(String(err?.message || err));
              resolve(false);
            }
          },
          onNo: () => resolve(false),
        });
      });
    }

    function getTier(score) {
      if (score >= 6) return 'mastered';
      if (score >= 3) return 'learned';
      return 'learning';
    }

    const TIER_LABEL = {
      learning: 'Learning',
      learned: 'Learned',
      mastered: 'Mastered',
    };

    /*
     * Bootstrap Icons (lock / chevron-down) — MIT License.
     * Copyright (c) 2019-2024 The Bootstrap Authors
     *
     * Permission is hereby granted, free of charge, to any person obtaining a copy
     * of this software and associated documentation files (the "Software"), to deal
     * in the Software without restriction, including without limitation the rights
     * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
     * copies of the Software, and to permit persons to whom the Software is
     * furnished to do so, subject to the following conditions:
     *
     * The above copyright notice and this permission notice shall be included in
     * all copies or substantial portions of the Software.
     *
     * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
     * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
     * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
     * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
     * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
     * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
     * THE SOFTWARE.
     */
    const ICON_LOCK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" class="bi bi-lock bank-lock-icon" viewBox="0 0 16 16" aria-hidden="true"><!-- Bootstrap Icons — MIT License — Copyright (c) 2019-2024 The Bootstrap Authors --><path fill-rule="evenodd" d="M8 0a4 4 0 0 1 4 4v2.05a2.5 2.5 0 0 1 2 2.45v5a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 2 13.5v-5a2.5 2.5 0 0 1 2-2.45V4a4 4 0 0 1 4-4M4.5 7A1.5 1.5 0 0 0 3 8.5v5A1.5 1.5 0 0 0 4.5 15h7a1.5 1.5 0 0 0 1.5-1.5v-5A1.5 1.5 0 0 0 11.5 7zM8 1a3 3 0 0 0-3 3v2h6V4a3 3 0 0 0-3-3"/></svg>`;
    const ICON_CHEVRON_DOWN_SVG = `<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" class="bi bi-chevron-down bank-deck-chevron-icon" viewBox="0 0 16 16" aria-hidden="true"><!-- Bootstrap Icons — MIT License — Copyright (c) 2019-2024 The Bootstrap Authors --><path fill-rule="evenodd" d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708"/></svg>`;
    /** gemini.html #2 Symmetrical Voice Wave (24 viewBox → rendered 18px). */
    const ICON_SYM_VOICE_WAVE_SVG = `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><rect class="sym-1" x="2.5" y="7" width="3.6" height="10" rx="1.8"/><rect class="sym-2" x="7.8" y="3" width="3.6" height="18" rx="1.8"/><rect class="sym-3" x="12.6" y="3" width="3.6" height="18" rx="1.8"/><rect class="sym-4" x="17.9" y="7" width="3.6" height="10" rx="1.8"/></svg>`;
    /**
     * Bootstrap Icons gear-fill — MIT License
     * Copyright (c) 2019-2024 The Bootstrap Authors
     *
     * Permission is hereby granted, free of charge, to any person obtaining a copy
     * of this software and associated documentation files (the "Software"), to deal
     * in the Software without restriction, including without limitation the rights
     * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
     * copies of the Software, and to permit persons to whom the Software is
     * furnished to do so, subject to the following conditions:
     *
     * The above copyright notice and this permission notice shall be included in
     * all copies or substantial portions of the Software.
     *
     * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
     * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
     * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
     * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
     * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
     * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
     * THE SOFTWARE.
     */
    const ICON_GEAR_SVG = `<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" class="bi bi-gear-fill" viewBox="0 0 16 16" aria-hidden="true"><path d="M9.405 1.05c-.413-1.4-2.397-1.4-2.81 0l-.1.34a1.464 1.464 0 0 1-2.105.872l-.31-.17c-1.283-.698-2.686.705-1.987 1.987l.169.311c.446.82.023 1.841-.872 2.105l-.34.1c-1.4.413-1.4 2.397 0 2.81l.34.1a1.464 1.464 0 0 1 .872 2.105l-.17.31c-.698 1.283.705 2.686 1.987 1.987l.311-.169a1.464 1.464 0 0 1 2.105.872l.1.34c.413 1.4 2.397 1.4 2.81 0l.1-.34a1.464 1.464 0 0 1 2.105-.872l.31.17c1.283.698 2.686-.705 1.987-1.987l-.169-.311a1.464 1.464 0 0 1 .872-2.105l.34-.1c1.4-.413 1.4-2.397 0-2.81l-.34-.1a1.464 1.464 0 0 1-.872-2.105l.17-.31c.698-1.283-.705-2.686-1.987-1.987l-.311.169a1.464 1.464 0 0 1-2.105-.872zM8 10.93a2.929 2.929 0 1 1 0-5.86 2.929 2.929 0 0 1 0 5.858z"/></svg>`;

    const MEANING_GLYPH_SIZE = 36;
    let meaningGlyphFrame = 0;
    let meaningScoreAnim = null;
    let meaningScoreReveal = null;
    let meaningPetalAnims = [];
    let meaningConvergeWordId = null;
    let meaningConvergePending = false;
    /** Correct/wrong SFX waits for the score-petal center pulse. */
    let meaningResultSound = null;
    const MEANING_BURST_SIZE = 112;
    const MEANING_MISS_GLOW_MS = 520;
    let meaningBurstParticles = [];
    let meaningBurstRaf = 0;
    let meaningBurstLastTs = 0;
    let meaningBurstGen = 0;

    function queueMeaningResultSound(type) {
      if (type === 'correct' || type === 'wrong') meaningResultSound = type;
    }

    function flushMeaningResultSound() {
      const type = meaningResultSound;
      meaningResultSound = null;
      if (type) playSound(type);
    }

    function meaningSkillGlyphIndex(skill) {
      if (skill === 'meaningType') return 2;
      if (skill === 'pluralRecognize') return 3;
      if (skill === 'pluralProduce') return 4;
      return 1;
    }

    function meaningRevealSkill(wordObj) {
      if (meaningScoreAnim?.wordId === wordObj?.id) return meaningScoreAnim.skill;
      return skillForMeaningCard();
    }

    function meaningBurstCanvas() {
      return document.querySelector('#meaning-score-pill .meaning-score-particles');
    }

    function clearMeaningBurst() {
      meaningBurstGen += 1;
      meaningBurstParticles = [];
      if (meaningBurstRaf) {
        cancelAnimationFrame(meaningBurstRaf);
        meaningBurstRaf = 0;
      }
      const canvas = meaningBurstCanvas();
      const ctx = canvas?.getContext?.('2d');
      if (ctx && canvas) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    function placeMeaningBurstCanvas(canvas) {
      const pill = document.getElementById('meaning-score-pill');
      const petals = pill?.querySelector('.meaning-score-petals');
      if (!canvas || !pill || !petals) return;
      const pillRect = pill.getBoundingClientRect();
      const petalRect = petals.getBoundingClientRect();
      if (petalRect.width < 1 || petalRect.height < 1) {
        canvas.style.left = '';
        canvas.style.top = '';
        return;
      }
      canvas.style.left = `${petalRect.left + petalRect.width / 2 - pillRect.left - MEANING_BURST_SIZE / 2}px`;
      canvas.style.top = `${petalRect.top + petalRect.height / 2 - pillRect.top - MEANING_BURST_SIZE / 2}px`;
      canvas.style.transform = 'none';
    }

    function ensureMeaningBurstCanvas() {
      const pill = document.getElementById('meaning-score-pill');
      if (!pill || pill.classList.contains('hidden')) return null;
      let canvas = pill.querySelector('.meaning-score-particles');
      if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.className = 'meaning-score-particles';
        canvas.setAttribute('aria-hidden', 'true');
        pill.appendChild(canvas);
      }
      placeMeaningBurstCanvas(canvas);
      return canvas;
    }

    function renderMeaningBurstFrame(now) {
      const canvas = ensureMeaningBurstCanvas();
      const ctx = canvas?.getContext?.('2d');
      if (!canvas || !ctx) {
        meaningBurstRaf = 0;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - meaningBurstLastTs) / 1000));
      meaningBurstLastTs = now;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const px = Math.max(1, Math.round(MEANING_BURST_SIZE * dpr));
      if (canvas.width !== px || canvas.height !== px) {
        canvas.width = px;
        canvas.height = px;
      }
      const cx = MEANING_BURST_SIZE * 0.5;
      const cy = MEANING_BURST_SIZE * 0.5;
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, MEANING_BURST_SIZE, MEANING_BURST_SIZE);
      const alive = [];
      for (const p of meaningBurstParticles) {
        if (p.gen !== meaningBurstGen) continue;
        p.age += dt;
        if (p.age < 0) {
          alive.push(p);
          continue;
        }
        const t = p.age / p.life;
        if (t >= 1) continue;
        const ease = Math.pow(t, 2.15);
        const alphaEnv = t < 0.14 ? t / 0.14 : Math.pow(1 - (t - 0.14) / 0.86, 1.35);
        const r = p.innerR + (p.outerR - p.innerR) * ease;
        const x = cx + Math.cos(p.angle) * r;
        const y = cy + Math.sin(p.angle) * r;
        ctx.globalAlpha = Math.max(0, Math.min(1, p.maxAlpha * alphaEnv));
        if (p.kind === 'streak') {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.size;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(
            x - Math.cos(p.angle) * p.streakLen * (0.4 + ease * 0.6),
            y - Math.sin(p.angle) * p.streakLen * (0.4 + ease * 0.6),
          );
          ctx.stroke();
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(x, y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        alive.push(p);
      }
      ctx.restore();
      meaningBurstParticles = alive;
      meaningBurstRaf = meaningBurstParticles.length ? requestAnimationFrame(renderMeaningBurstFrame) : 0;
    }

    function spawnMeaningBurst(wordObj) {
      if (!wordObj || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const canvas = ensureMeaningBurstCanvas();
      if (!canvas?.getContext?.('2d')) return;
      const state = displayScoreState(wordObj);
      const scale = MEANING_BURST_SIZE / 200;
      const maxR = MEANING_BURST_SIZE * 0.42;
      const grays =
        document.documentElement.getAttribute('data-theme') === 'dark'
          ? ['#e8ecf1', '#9aa3b2', '#6f7886']
          : ['#1c2430', '#5f6b7a', '#8b95a3'];
      meaningBurstGen += 1;
      const gen = meaningBurstGen;
      meaningBurstParticles = [];
      state.scores.forEach((raw, i) => {
        if (state.gray[i]) return;
        const score = Math.min(8, Math.max(0, raw));
        const baseRad = (((360 * i) / GLYPH_SKILL_COUNT - 90) * Math.PI) / 180;
        const count = Math.round(2 + score * 0.4);
        for (let k = 0; k < count; k++) {
          meaningBurstParticles.push({
            kind: k % 3 === 0 ? 'streak' : 'mote',
            color: grays[k % grays.length],
            angle: baseRad + (Math.random() - 0.5) * 0.4,
            innerR: (8 + Math.random() * 12) * scale,
            outerR: maxR * (0.72 + Math.random() * 0.28),
            size: Math.max(0.8, (1.1 + Math.random() * 1.5) * scale),
            streakLen: (9 + Math.random() * 12) * scale,
            maxAlpha: 0.22 + Math.random() * 0.16,
            age: -((i * 56 * 0.45) / 1000),
            life: (620 * 0.9 * (0.85 + Math.random() * 0.25)) / 1000,
            gen,
          });
        }
      });
      if (!meaningBurstParticles.length) return;
      if (!meaningBurstRaf) {
        meaningBurstLastTs = performance.now();
        meaningBurstRaf = requestAnimationFrame(renderMeaningBurstFrame);
      }
    }

    function cancelMeaningGlyphAnim() {
      if (meaningGlyphFrame) clearTimeout(meaningGlyphFrame);
      meaningGlyphFrame = 0;
      meaningPetalAnims.forEach((anim) => {
        try { anim.cancel(); } catch (_) {}
      });
      meaningPetalAnims = [];
      meaningConvergeWordId = null;
      meaningConvergePending = false;
      clearMeaningBurst();
      document.getElementById('meaning-card')?.classList.remove('is-petal-zoom');
      document.getElementById('meaning-score-pill')?.classList.remove('is-miss-glow');
    }

    /** Question mode stays quiet: no score text and no petals until reveal. */
    function hideMeaningScoreGlyph() {
      cancelMeaningGlyphAnim();
      flushMeaningResultSound();
      meaningScoreAnim = null;
      meaningScoreReveal = null;
      const el = document.getElementById('meaning-score-pill');
      if (!el) return;
      el.className = 'meaning-score-glyph hidden';
      el.innerHTML = '';
      el.setAttribute('aria-hidden', 'true');
      el.removeAttribute('aria-label');
      el.removeAttribute('title');
    }

    function meaningSkillColor(skill) {
      return SCORE_SKILLS[meaningSkillGlyphIndex(skill)]?.color || 'var(--ink)';
    }

    function meaningScoreArrowHtml(up) {
      // Filled chevron that reaches the SVG box, so it matches the score digit height.
      const d = up
        ? 'M6 0.8 L10.6 6.15 H7.45 V15.2 H4.55 V6.15 H1.4 Z'
        : 'M6 15.2 L10.6 9.85 H7.45 V0.8 H4.55 V9.85 H1.4 Z';
      return (
        `<span class="meaning-score-arrow${up ? ' is-up' : ' is-down'}" aria-hidden="true">` +
        `<svg viewBox="0 0 12 16" focusable="false"><path d="${d}"/></svg>` +
        `</span>`
      );
    }

    function meaningScoreLineHtml(reveal, { pending = false } = {}) {
      if (!reveal) return '';
      const color = meaningSkillColor(reveal.skill);
      return `<span class="meaning-score-line${pending ? ' is-pending' : ''}" style="color:${color}"><span class="meaning-score-mark is-score">${reveal.score}</span>${meaningScoreArrowHtml(!!reveal.up)}</span>`;
    }

    function meaningScorePetalsHtml(scores, size, gray = []) {
      const sliced = glyphSlice(scores, gray);
      const cx = size / 2;
      const cy = size / 2;
      const n = GLYPH_SKILL_COUNT;
      const parts = sliced.scores.map((score, i) => {
        const closed = !!sliced.gray[i];
        const shown = Math.min(8, Math.max(0, score));
        const len = closed ? size * 0.16 : 5 + (shown / 8) * (size * 0.38);
        const rot = (360 * i) / n;
        const rx = Math.max(2.2, len * 0.28).toFixed(1);
        const ry = (len * 0.48).toFixed(1);
        const petalCy = (-(len * 0.55)).toFixed(1);
        const shape = closed
          ? `<ellipse class="meaning-petal-shape" cx="0" cy="${petalCy}" rx="${rx}" ry="${ry}" fill="none" stroke="color-mix(in srgb, var(--muted) 70%, transparent)" stroke-width="1.2" stroke-dasharray="2 1.6" />`
          : `<ellipse class="meaning-petal-shape" cx="0" cy="${petalCy}" rx="${rx}" ry="${ry}" fill="${SCORE_SKILLS[i].color}" opacity="${(0.35 + (shown / 8) * 0.65).toFixed(2)}" />`;
        return `<g class="meaning-petal-orbit" data-base-rot="${rot}" style="transform:rotate(${rot}deg)">${shape}</g>`;
      });
      const pad = 8;
      const box = size + pad * 2;
      return `<svg class="score-petals" width="${box}" height="${box}" viewBox="${-pad} ${-pad} ${box} ${box}" aria-hidden="true"><defs><filter id="meaning-stem-glow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="0.9" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g transform="translate(${cx} ${cy})"><circle class="meaning-petal-stem-ring" cx="0" cy="0" r="3.1" fill="none" stroke="currentColor" stroke-width="1.1" opacity="0" />${parts.join('')}<circle class="meaning-petal-stem" cx="0" cy="0" r="2.6" fill="currentColor" filter="url(#meaning-stem-glow)" /></g></svg>`;
    }

    function meaningPetalTravelPx(rotDeg) {
      const card = document.getElementById('meaning-card')?.getBoundingClientRect();
      const petals = document.querySelector('#meaning-score-pill .meaning-score-petals')?.getBoundingClientRect();
      if (!card || !petals) return 28;
      const cx = petals.left + petals.width / 2;
      const cy = petals.top + petals.height / 2;
      const pad = 14;
      const rad = (rotDeg * Math.PI) / 180;
      // Local -Y after CSS rotate(rot): outward along this petal.
      const dx = Math.sin(rad);
      const dy = -Math.cos(rad);
      let travel = 120;
      if (dx > 0.01) travel = Math.min(travel, (card.right - pad - cx) / dx);
      if (dx < -0.01) travel = Math.min(travel, (cx - card.left - pad) / -dx);
      if (dy > 0.01) travel = Math.min(travel, (card.bottom - pad - cy) / dy);
      if (dy < -0.01) travel = Math.min(travel, (cy - card.top - pad) / -dy);
      return Math.max(10, travel);
    }

    function meaningScoreChangeFinalized() {
      const card = meaningState?.card;
      if (!card) return true;
      return !card.awaitingOverride && !card.awaitingRate;
    }

    function pulseMeaningSkillFlower(wordObj) {
      if (!wordObj || !meaningScoreChangeFinalized()) {
        paintMeaningScoreGlyph(wordObj, { settled: true });
        return;
      }
      const skill = meaningScoreReveal?.skill || meaningRevealSkill(wordObj);
      const glowIndex = meaningSkillGlyphIndex(skill);
      const glowMs = 720;
      paintMeaningScoreGlyph(wordObj, { settled: true, glowIndex, glowMs });
      if (meaningGlyphFrame) clearTimeout(meaningGlyphFrame);
      meaningGlyphFrame = setTimeout(() => {
        meaningGlyphFrame = 0;
        if (meaningScoreReveal?.wordId !== wordObj.id) return;
        paintMeaningScoreGlyph(wordObj, { settled: true });
      }, glowMs);
    }

    function settleMeaningScoreGlyph(wordObj) {
      meaningConvergeWordId = null;
      meaningConvergePending = false;
      document.getElementById('meaning-card')?.classList.remove('is-petal-zoom');
      pulseMeaningSkillFlower(wordObj);
    }

    function playMeaningPetalConverge(wordObj) {
      const pill = document.getElementById('meaning-score-pill');
      const card = document.getElementById('meaning-card');
      if (!pill || !wordObj) {
        flushMeaningResultSound();
        return;
      }
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) {
        flushMeaningResultSound();
        settleMeaningScoreGlyph(wordObj);
        return;
      }
      card?.classList.add('is-petal-zoom');
      const orbits = [...pill.querySelectorAll('.meaning-petal-orbit')];
      const inDur = 920;
      const stagger = 56;
      let completed = 0;
      orbits.forEach((orbit, i) => {
        const baseRot = Number(orbit.dataset.baseRot) || 0;
        const startRot = baseRot - (260 + i * 16);
        const shape = orbit.querySelector('.meaning-petal-shape');
        const travel = meaningPetalTravelPx(baseRot);
        const delay = i * stagger;
        const opacity = Number(shape?.getAttribute('opacity') || 1);
        const orbitAnim = orbit.animate(
          [
            { transform: `rotate(${startRot}deg)` },
            { transform: `rotate(${baseRot + 6}deg)`, offset: 0.86 },
            { transform: `rotate(${baseRot}deg)` },
          ],
          { duration: inDur, delay, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'both' },
        );
        meaningPetalAnims.push(orbitAnim);
        if (shape) {
          const shapeAnim = shape.animate(
            [
              { transform: `translateY(${-travel}px) rotate(-180deg) scale(0.32)`, opacity: 0 },
              {
                transform: `translateY(${(-travel * 0.23).toFixed(1)}px) rotate(-25deg) scale(0.88)`,
                opacity,
                offset: 0.72,
              },
              { transform: 'translateY(0px) rotate(0deg) scale(1)', opacity },
            ],
            { duration: inDur, delay, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'both' },
          );
          meaningPetalAnims.push(shapeAnim);
        }
        orbitAnim.onfinish = () => {
          completed += 1;
          if (completed !== orbits.length) return;
          if (meaningConvergeWordId !== wordObj.id) return;
          if (meaningConvergePending && meaningScoreReveal) {
            meaningScoreReveal.score = getSkillScore(wordObj.id, meaningScoreReveal.skill);
          }
          playMeaningCenterFlare(wordObj);
        };
      });
      if (!orbits.length) playMeaningCenterFlare(wordObj);
    }

    function meaningRevealIsMiss() {
      return !!(meaningScoreReveal && meaningScoreReveal.up === false);
    }

    function playMeaningMissFlowerGlow(pill) {
      if (!pill) return;
      pill.classList.remove('is-miss-glow');
      void pill.offsetWidth;
      pill.classList.add('is-miss-glow');
    }

    function playMeaningCenterFlare(wordObj) {
      flushMeaningResultSound();
      document.getElementById('meaning-card')?.classList.remove('is-petal-zoom');
      const miss = meaningRevealIsMiss();
      // Wrong: red center pulse + soft petal reflection of the ring; skip the explosion.
      if (!miss) spawnMeaningBurst(wordObj);
      const pill = document.getElementById('meaning-score-pill');
      const line = pill?.querySelector('.meaning-score-line');
      if (line && meaningScoreReveal) {
        const mark = line.querySelector('.meaning-score-mark');
        if (mark) mark.textContent = String(meaningScoreReveal.score);
        line.classList.remove('is-pending');
      }
      if (miss) playMeaningMissFlowerGlow(pill);
      const stem = pill?.querySelector('.meaning-petal-stem');
      const ring = pill?.querySelector('.meaning-petal-stem-ring');
      if (stem) {
        meaningPetalAnims.push(
          stem.animate(
            [
              { transform: 'scale(1)' },
              { transform: 'scale(1.35)' },
              { transform: 'scale(1)' },
            ],
            { duration: 300, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
          ),
        );
      }
      if (ring) {
        meaningPetalAnims.push(
          ring.animate(
            [
              { transform: 'scale(0.85)', opacity: 0.5 },
              { transform: 'scale(2.8)', opacity: 0 },
            ],
            { duration: 440, easing: 'ease-out', fill: 'forwards' },
          ),
        );
      }
      if (meaningGlyphFrame) clearTimeout(meaningGlyphFrame);
      meaningGlyphFrame = setTimeout(() => {
        meaningGlyphFrame = 0;
        if (meaningConvergeWordId !== wordObj.id) return;
        document.getElementById('meaning-score-pill')?.classList.remove('is-miss-glow');
        settleMeaningScoreGlyph(wordObj);
      }, miss ? MEANING_MISS_GLOW_MS : 440);
    }

    /** After Typo/Allow: flower is already zoomed in — replay success center + petal pulse. */
    function playMeaningPostZoomSuccess(wordObj) {
      if (!wordObj) return;
      cancelMeaningGlyphAnim();
      const skill = meaningRevealSkill(wordObj);
      meaningScoreReveal = {
        wordId: wordObj.id,
        skill,
        score: getSkillScore(wordObj.id, skill),
        phase: 'score',
        arrow: true,
        up: true,
      };
      meaningScoreAnim = null;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) {
        settleMeaningScoreGlyph(wordObj);
        return;
      }
      // Keep landed petals; repaint with stem/ring so the white center pulse can run.
      meaningConvergeWordId = wordObj.id;
      meaningConvergePending = false;
      paintMeaningScoreGlyph(wordObj, { pending: false });
      playMeaningCenterFlare(wordObj);
    }

    function paintMeaningScoreGlyph(wordObj, { settled = false, pending = false, glowIndex = -1, glowMs = 0 } = {}) {
      const el = document.getElementById('meaning-score-pill');
      if (!el || !wordObj) return;
      const state = displayScoreState(wordObj);
      const label = scoreGlyphLabel(state);
      const skill = meaningRevealSkill(wordObj);
      if (!meaningScoreReveal || meaningScoreReveal.wordId !== wordObj.id) {
        meaningScoreReveal = {
          wordId: wordObj.id,
          skill,
          score: getSkillScore(wordObj.id, skill),
          phase: 'score',
          arrow: true,
          up: meaningScoreReveal?.up ?? true,
        };
      }
      const missGlow = el.classList.contains('is-miss-glow');
      el.className = missGlow ? 'meaning-score-glyph is-miss-glow' : 'meaning-score-glyph';
      el.title = label;
      el.setAttribute('aria-label', `${label}. Score ${meaningScoreReveal.score}`);
      el.removeAttribute('aria-hidden');
      el.style.setProperty('--meaning-skill-color', meaningSkillColor(meaningScoreReveal.skill));
      el.innerHTML =
        `<span class="meaning-score-stack">` +
        `<span class="meaning-score-petals${glowIndex >= 0 ? ' is-glowing' : ''}"></span>` +
        `${meaningScoreLineHtml(meaningScoreReveal, { pending })}` +
        `</span>`;
      const petals = el.querySelector('.meaning-score-petals');
      if (petals) {
        petals.innerHTML = settled
          ? scorePetalsHtml(state.scores, MEANING_GLYPH_SIZE, state.gray, { pad: 8, glowIndex, glowMs })
          : meaningScorePetalsHtml(state.scores, MEANING_GLYPH_SIZE, state.gray);
      }
      ensureMeaningBurstCanvas();
    }

    function startMeaningPetalConverge(wordObj) {
      if (!wordObj) return;
      cancelMeaningGlyphAnim();
      meaningConvergeWordId = wordObj.id;
      paintMeaningScoreGlyph(wordObj, { pending: true });
      document.querySelectorAll('#meaning-score-pill .meaning-petal-shape').forEach((shape) => {
        shape.style.opacity = '0';
      });
      requestAnimationFrame(() => {
        if (meaningConvergeWordId !== wordObj.id) return;
        // Same-turn score commits land before the spin starts.
        if (meaningScoreAnim?.wordId === wordObj.id) {
          meaningScoreReveal = {
            ...(meaningScoreReveal || {}),
            wordId: wordObj.id,
            skill: meaningScoreAnim.skill,
            score: Number(meaningScoreAnim.to) || 0,
            phase: 'score',
            arrow: true,
            up:
              Number(meaningScoreAnim.to) > Number(meaningScoreAnim.from) ||
              (Number(meaningScoreAnim.to) === Number(meaningScoreAnim.from) && !!meaningScoreAnim.correct),
          };
          meaningScoreAnim = null;
        }
        paintMeaningScoreGlyph(wordObj, { pending: true });
        document.querySelectorAll('#meaning-score-pill .meaning-petal-shape').forEach((shape) => {
          shape.style.opacity = '0';
        });
        playMeaningPetalConverge(wordObj);
      });
    }

    function meaningFlowerAlreadyShown(wordObj) {
      const pill = document.getElementById('meaning-score-pill');
      return !!(
        wordObj &&
        pill &&
        !pill.classList.contains('hidden') &&
        meaningScoreReveal?.wordId === wordObj.id
      );
    }

    function showMeaningScoreGlyph(wordObj) {
      if (!wordObj) return;
      const anim = meaningScoreAnim?.wordId === wordObj.id ? meaningScoreAnim : null;
      if (meaningConvergeWordId === wordObj.id) {
        if (anim) playMeaningScoreGlyph(wordObj, anim);
        else meaningConvergePending = true;
        return;
      }
      if (meaningFlowerAlreadyShown(wordObj) && !anim) {
        paintMeaningScoreGlyph(wordObj, { settled: true });
        return;
      }
      if (!anim) {
        const skill = meaningRevealSkill(wordObj);
        meaningScoreReveal = {
          wordId: wordObj.id,
          skill,
          score: getSkillScore(wordObj.id, skill),
          phase: 'score',
          arrow: true,
          up: meaningScoreReveal?.wordId === wordObj.id ? meaningScoreReveal.up : true,
        };
        startMeaningPetalConverge(wordObj);
        return;
      }
      playMeaningScoreGlyph(wordObj, anim);
    }

    function playMeaningScoreGlyph(wordObj, anim) {
      const from = Number(anim.from) || 0;
      const to = Number(anim.to) || 0;
      meaningScoreReveal = {
        wordId: wordObj.id,
        skill: anim.skill,
        score: to,
        phase: 'score',
        arrow: true,
        up: to > from || (to === from && !!anim.correct),
      };
      meaningScoreAnim = null;
      if (meaningConvergeWordId === wordObj.id) {
        meaningConvergePending = true;
        return;
      }
      if (meaningFlowerAlreadyShown(wordObj)) {
        pulseMeaningSkillFlower(wordObj);
        return;
      }
      startMeaningPetalConverge(wordObj);
    }

    function noteMeaningScoreChange(wordObj, skill, prev, next, correct) {
      if (!wordObj) return;
      meaningScoreAnim = {
        wordId: wordObj.id,
        skill,
        from: prev,
        to: next,
        correct: !!correct,
      };
      const cardEl = document.getElementById('meaning-card');
      const revealed = cardEl?.dataset.answerRevealed === '1';
      if (revealed) playMeaningScoreGlyph(wordObj, meaningScoreAnim);
    }

    function isCompoundUnlocked(wordObj) {
      if (!wordObj || !wordObj.compound || !wordObj.compound.rootId) return true;
      const rootObj = VOCAB_DATA.find(w => w.id === wordObj.compound.rootId);
      // rootOnly bases exist for breakdown hints only — never gate compounds on them.
      if (rootObj?.rootOnly) return true;
      const rootScore = appState.scores[wordObj.compound.rootId] ?? 0;
      return rootScore >= 3; // Root must reach Learned tier first
    }

    /** Normalize selected pack list: positive ints + optional My Pack sentinel. */
    function normalizeSelectedPackList(list) {
      const nums = [];
      let hasUser = false;
      for (const x of list || []) {
        if (x === USER_PACK_ID || x === 'user') {
          hasUser = true;
          continue;
        }
        const n = Number(x);
        if (Number.isFinite(n) && n > 0) nums.push(n);
      }
      const unique = [...new Set(nums)].sort((a, b) => a - b);
      if (hasUser) unique.push(USER_PACK_ID);
      return unique;
    }

    function numericSelectedPackIds(domain) {
      return (appState.selectedPacks?.[domain] || []).filter(
        (id) => typeof id === 'number' && Number.isFinite(id),
      );
    }

    function isInUserPack(wordId) {
      return !!(wordId && (appState.userPackIds || []).includes(wordId));
    }

    function addToUserPack(wordId) {
      if (!wordId || !VOCAB_BY_ID.has(wordId)) return false;
      if (isInUserPack(wordId)) return false;
      appState.userPackIds = [...(appState.userPackIds || []), wordId];
      saveState();
      wort2Sync?.notePackAdd?.(wordId);
      return true;
    }

    function removeFromUserPack(wordId) {
      const prev = appState.userPackIds || [];
      if (!prev.includes(wordId)) return false;
      appState.userPackIds = prev.filter((id) => id !== wordId);
      saveState();
      wort2Sync?.notePackRemove?.(wordId);
      return true;
    }

    function getUserPackWords(domain = null) {
      const set = new Set(appState.userPackIds || []);
      return VOCAB_DATA.filter(
        (w) =>
          set.has(w.id) &&
          !w.rootOnly &&
          (domain == null || w.domain === domain),
      );
    }

    function wordPackIds(w) {
      if (Array.isArray(w?.packIds) && w.packIds.length) return w.packIds;
      return w?.level != null ? [w.level] : [];
    }

    function wordInPack(w, levelId) {
      return wordPackIds(w).some((id) => String(id) === String(levelId));
    }

    function packWordsForStats(domain, levelId) {
      if (levelId === USER_PACK_ID) return getUserPackWords(domain);
      return VOCAB_DATA.filter(
        (w) => w.domain === domain && wordInPack(w, levelId) && !w.rootOnly,
      );
    }

    function wordMatchesSelectedPacks(w, packSet) {
      if (wordPackIds(w).some((id) => packSet.has(id))) return true;
      if (packSet.has(USER_PACK_ID) && isInUserPack(w.id)) return true;
      return false;
    }

    function skillPackStats(items, getScore, { sortLane = false } = {}) {
      const total = items.length;
      let learnedOrBetter = 0;
      for (const w of items) {
        if (sortLane && w.sortExempt) {
          learnedOrBetter += 1;
          continue;
        }
        if ((getScore(w.id) ?? 0) >= 3) learnedOrBetter += 1;
      }
      const ratio = total > 0 ? learnedOrBetter / total : 1;
      return {
        total,
        learnedOrBetter,
        ratio,
        graduated: ratio >= GRADUATION_RATIO,
        lane: sortLane ? 'sort' : 'skill',
      };
    }

    function getLevelStats(domain, levelId) {
      const items = packWordsForStats(domain, levelId);
      return skillPackStats(items, (id) => appState.scores[id] ?? 0, { sortLane: true });
    }

    function getSelectedPackSet(domain) {
      return new Set(normalizeSelectedPackList(appState.selectedPacks[domain]));
    }

    const SETUP_GROUPS = [
      ['A1', 'A1'],
      ['A2', 'A2'],
      ['Base words', 'Base words'],
      ['Scenes', 'Scenes'],
      ['Gender patterns', 'Gender patterns'],
      ['Prepositions', 'Prepositions'],
      ['Case verbs', 'Case verbs'],
      ['Gender', 'Gender sets'],
      ['Plurals', 'Plural sets'],
      ['My Pack', 'My Pack'],
    ];
    const SETUP_PRACTICES = [
      { id: 'meaning', title: 'Meaning' },
      { id: 'gender', title: 'Gender' },
      { id: 'case', title: 'Case' },
      { id: 'plurals', title: 'Plurals' },
    ];
    const SETUP_ORDERS = [
      { id: 'low', title: 'Lower scores first' },
      { id: 'srs', title: 'SRS order' },
      { id: 'oldest', title: 'Oldest scores first' },
    ];
    const SMART_ICONS = {
      hot: `<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 16c3.314 0 6-2 6-5.5 0-1.5-.5-4-2.5-6 .25 1.5-1.25 2-1.25 2C11 4 9 .5 6 0c.357 2 .5 4-2 6-1.25 1-2 2.729-2 4.5C2 14 4.686 16 8 16m0-1c-1.657 0-3-1-3-2.75 0-.75.25-2 1.25-3C6.125 10 7 10.5 7 10.5c-.375-1.25.5-3.25 2-3.5-.179 1-.25 2 1 3 .625.5 1 1.364 1 2.25C11 14 9.657 15 8 15"/></svg>`,
      cold: `<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true"><path d="M11 6.5a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5z"/><path d="M3.5 0a.5.5 0 0 1 .5.5V1h8V.5a.5.5 0 0 1 1 0V1h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2h1V.5a.5.5 0 0 1 .5-.5M1 4v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V4z"/></svg>`,
      wrong: `<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" fill="currentColor" aria-hidden="true"><path d="M9 8C9 8.552 8.552 9 8 9C7.448 9 7 8.552 7 8C7 7.448 7.448 7 8 7C8.552 7 9 7.448 9 8ZM12 8C12 10.209 10.209 12 8 12C5.791 12 4 10.209 4 8C4 5.791 5.791 4 8 4C10.209 4 12 5.791 12 8ZM11 8C11 6.343 9.657 5 8 5C6.343 5 5 6.343 5 8C5 9.657 6.343 11 8 11C9.657 11 11 9.657 11 8ZM15 8C15 11.866 11.866 15 8 15C4.134 15 1 11.866 1 8C1 4.134 4.134 1 8 1C11.866 1 15 4.134 15 8ZM14 8C14 4.686 11.314 2 8 2C4.686 2 2 4.686 2 8C2 11.314 4.686 14 8 14C11.314 14 14 11.314 14 8Z"/></svg>`,
    };
    const SMART_DECKS = {
      meaning: [
        { id: 'hot', title: 'Active', sub: 'Current Learning working set' },
        { id: 'cold', title: 'Oldest', sub: 'Longest since last practice' },
        { id: 'wrong', title: 'Most wrong', sub: 'Recent misses and bounces' },
      ],
      sort: [
        { id: 'hot', title: 'Active', sub: 'Current Learning working set' },
        { id: 'cold', title: 'Oldest', sub: 'Longest since last practice' },
        { id: 'wrong', title: 'Most wrong', sub: 'Recent misses and bounces' },
      ],
    };
    // Bootstrap Icons, MIT License, Copyright (c) 2019-2024 The Bootstrap Authors.
    const SETUP_ORDER_ICONS = {
      low: `<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" class="bi bi-search" viewBox="0 0 16 16" aria-hidden="true"><path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0"/></svg>`,
      srs: `<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" class="bi bi-123" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.873 11.297V4.142H1.699L0 5.379v1.137l1.64-1.18h.06v5.961zm3.213-5.09v-.063c0-.618.44-1.169 1.196-1.169.676 0 1.174.44 1.174 1.106 0 .624-.42 1.101-.807 1.526L4.99 10.553v.744h4.78v-.99H6.643v-.069L8.41 8.252c.65-.724 1.237-1.332 1.237-2.27C9.646 4.849 8.723 4 7.308 4c-1.573 0-2.36 1.064-2.36 2.15v.057zm6.559 1.883h.786c.823 0 1.374.481 1.379 1.179.01.707-.55 1.216-1.421 1.21-.77-.005-1.326-.419-1.379-.953h-1.095c.042 1.053.938 1.918 2.464 1.918 1.478 0 2.642-.839 2.62-2.144-.02-1.143-.922-1.651-1.551-1.714v-.063c.535-.09 1.347-.66 1.326-1.678-.026-1.053-.933-1.855-2.359-1.845-1.5.005-2.317.88-2.348 1.898h1.116c.032-.498.498-.944 1.206-.944.703 0 1.206.435 1.206 1.07.005.64-.504 1.106-1.2 1.106h-.75z"/></svg>`,
      oldest: `<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" class="bi bi-bookmark-check" viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" d="M10.854 5.146a.5.5 0 0 1 0 .708l-3 3a.5.5 0 0 1-.708 0l-1.5-1.5a.5.5 0 1 1 .708-.708L7.5 7.793l2.646-2.647a.5.5 0 0 1 .708 0"/><path d="M2 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v13.5a.5.5 0 0 1-.777.416L8 13.101l-5.223 2.815A.5.5 0 0 1 2 15.5zm2-1a1 1 0 0 0-1 1v12.566l4.723-2.482a.5.5 0 0 1 .554 0L13 14.566V2a1 1 0 0 0-1-1z"/></svg>`,
      focus: `<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" class="bi bi-search" viewBox="0 0 16 16" aria-hidden="true"><path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0"/></svg>`,
      sequential: `<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" class="bi bi-123" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.873 11.297V4.142H1.699L0 5.379v1.137l1.64-1.18h.06v5.961zm3.213-5.09v-.063c0-.618.44-1.169 1.196-1.169.676 0 1.174.44 1.174 1.106 0 .624-.42 1.101-.807 1.526L4.99 10.553v.744h4.78v-.99H6.643v-.069L8.41 8.252c.65-.724 1.237-1.332 1.237-2.27C9.646 4.849 8.723 4 7.308 4c-1.573 0-2.36 1.064-2.36 2.15v.057zm6.559 1.883h.786c.823 0 1.374.481 1.379 1.179.01.707-.55 1.216-1.421 1.21-.77-.005-1.326-.419-1.379-.953h-1.095c.042 1.053.938 1.918 2.464 1.918 1.478 0 2.642-.839 2.62-2.144-.02-1.143-.922-1.651-1.551-1.714v-.063c.535-.09 1.347-.66 1.326-1.678-.026-1.053-.933-1.855-2.359-1.845-1.5.005-2.317.88-2.348 1.898h1.116c.032-.498.498-.944 1.206-.944.703 0 1.206.435 1.206 1.07.005.64-.504 1.106-1.2 1.106h-.75z"/></svg>`,
      unfinished: `<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" class="bi bi-bookmark-check" viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" d="M10.854 5.146a.5.5 0 0 1 0 .708l-3 3a.5.5 0 0 1-.708 0l-1.5-1.5a.5.5 0 1 1 .708-.708L7.5 7.793l2.646-2.647a.5.5 0 0 1 .708 0"/><path d="M2 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v13.5a.5.5 0 0 1-.777.416L8 13.101l-5.223 2.815A.5.5 0 0 1 2 15.5zm2-1a1 1 0 0 0-1 1v12.566l4.723-2.482a.5.5 0 0 1 .554 0L13 14.566V2a1 1 0 0 0-1-1z"/></svg>`,
    };
    const SCORE_SKILLS = [
      { label: 'Sort', color: '#2f6fed' },
      { label: 'Meaning · Read', color: '#c47a22' },
      { label: 'Meaning · Type', color: '#b45309' },
      { label: 'Plural · Read', color: '#a6436d' },
      { label: 'Plural · Type', color: '#0e7468' },
    ];
    /** Five practiced skills at 72°. Picture stays stored and unpracticed. */
    const GLYPH_SKILL_COUNT = 5;
    /** Extra viewBox room so score-8 tips and the reveal pulse stay unclipped. */
    const SCORE_PETAL_PAD = 4;

    function setupKeysFromSelectedPacks() {
      const keys = [];
      let user = false;
      for (const domain of PACK_DOMAINS) {
        for (const id of appState.selectedPacks?.[domain] || []) {
          if (id === USER_PACK_ID || id === 'user') user = true;
          else if (Number.isFinite(Number(id))) keys.push(`${domain}:${Number(id)}`);
        }
      }
      if (user) keys.push('user');
      return [...new Set(keys)];
    }

    function syncSelectedPacksFromSetup() {
      const keys = new Set(appState.setupPackKeys || []);
      const next = { nouns: [], case: [], plurals: [] };
      for (const key of keys) {
        if (key === 'user') {
          next.nouns.push(USER_PACK_ID);
          next.case.push(USER_PACK_ID);
          next.plurals.push(USER_PACK_ID);
          continue;
        }
        const sep = String(key).indexOf(':');
        if (sep < 0) continue;
        const domain = String(key).slice(0, sep);
        const id = Number(String(key).slice(sep + 1));
        if (next[domain] && Number.isFinite(id)) next[domain].push(id);
      }
      appState.selectedPacks = {
        nouns: normalizeSelectedPackList(next.nouns),
        case: normalizeSelectedPackList(next.case),
        plurals: normalizeSelectedPackList(next.plurals),
      };
    }

    function setupPackCatalog() {
      const packs = [];
      for (const [group] of SETUP_GROUPS) {
        if (group === 'My Pack') continue;
        const domain =
          group === 'Prepositions' || group === 'Case verbs'
            ? 'case'
            : group === 'Plurals'
              ? 'plurals'
              : 'nouns';
        for (const lvl of LEVEL_DEFINITIONS[domain] || []) {
          if (lvl.group !== group) continue;
          packs.push({
            key: `${domain}:${lvl.id}`,
            domain,
            id: lvl.id,
            group,
            title: lvl.title,
            words: packWordsForStats(domain, lvl.id),
          });
        }
      }
      packs.push({
        key: 'user',
        domain: 'user',
        id: USER_PACK_ID,
        group: 'My Pack',
        title: 'My Pack',
        words: getUserPackWords(),
      });
      return packs;
    }

    function ensureSetupPackKeys() {
      if (!Array.isArray(appState.setupPackKeys)) {
        appState.setupPackKeys = setupKeysFromSelectedPacks();
      }
      const valid = new Set(setupPackCatalog().map((p) => p.key));
      appState.setupPackKeys = appState.setupPackKeys.filter((key) => valid.has(key));
      if (!['meaning', 'gender', 'case', 'plurals'].includes(setupPractice)) setupPractice = 'meaning';
      if (appState.setupPractice && ['meaning', 'gender', 'case', 'plurals'].includes(appState.setupPractice)) {
        setupPractice = appState.setupPractice;
      }
      syncSelectedPacksFromSetup();
    }

    function rememberSetupPack(domain, id) {
      if (!Array.isArray(appState.setupPackKeys)) appState.setupPackKeys = setupKeysFromSelectedPacks();
      const key = id === USER_PACK_ID ? 'user' : `${domain}:${id}`;
      if (!appState.setupPackKeys.includes(key)) appState.setupPackKeys.push(key);
    }

    function setupSelectedKeys() {
      return new Set(appState.setupPackKeys || []);
    }

    function setupUniqueWords(list) {
      const seen = new Set();
      const out = [];
      for (const w of list) {
        const key = w.genderSourceId || w.id;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(w);
      }
      return out;
    }

    function setupSelectedWords() {
      const selected = setupSelectedKeys();
      const out = [];
      for (const pack of setupPackCatalog()) {
        if (selected.has(pack.key)) out.push(...pack.words);
      }
      return out;
    }

    function selectedSmartIds() {
      const ids = Array.isArray(appState.setupSmartIds) ? appState.setupSmartIds : [];
      return ['hot', 'cold', 'wrong'].filter((id) => ids.includes(id));
    }

    function smartDeckActive() {
      return selectedSmartIds().length > 0;
    }

    function setSelectedSmartIds(ids) {
      appState.setupSmartIds = ['hot', 'cold', 'wrong'].filter((id) => ids.includes(id));
      appState.setupDeckType = appState.setupSmartIds.length ? 'smart' : 'packs';
      if (appState.setupSmartIds.length) appState.setupSmartId = appState.setupSmartIds[0];
    }

    function setupAllPackWords() {
      const out = [];
      for (const pack of setupPackCatalog()) out.push(...pack.words);
      return out;
    }

    function setupScopeWords() {
      if (smartDeckActive()) return setupAllPackWords();
      return setupSelectedWords();
    }

    function packSetForPool(domain) {
      if (smartDeckActive()) {
        return new Set(
          normalizeSelectedPackList([
            ...(LEVEL_DEFINITIONS[domain] || []).map((level) => level.id),
            USER_PACK_ID,
          ]),
        );
      }
      return getSelectedPackSet(domain);
    }

    function smartDeckCount(smartId) {
      return applySmartDeckFilter(setupUniqueWords(setupAllPackWords()), {
        forMeaning: setupPractice === 'meaning',
        smartIds: [smartId],
      }).length;
    }

    function smartDeckRowsHtml() {
      const mode = setupPractice === 'meaning' ? 'meaning' : 'sort';
      return SMART_DECKS[mode]
        .map((deck) => {
          const on = selectedSmartIds().includes(deck.id);
          return `<button type="button" class="setup-tree-pack${on ? ' is-on' : ''}" role="treeitem" aria-selected="${on}" data-smart="${deck.id}" title="Tap to select · long-press for words">
            <span class="setup-tree-check" aria-hidden="true">${on ? '✓' : ''}</span>
            <span>${escapeBankHtml(deck.title)}</span>
            <small>${smartDeckCount(deck.id)}</small>
          </button>`;
        })
        .join('');
    }

    function lastPracticeAt(wordId, forMeaning) {
      const meaningId = meaningCanonId(wordId);
      if (forMeaning) {
        return appState.meaningLastSeenAt?.[meaningId] || appState.lastSeenAt?.[wordId] || 0;
      }
      return appState.lastSeenAt?.[wordId] || appState.meaningLastSeenAt?.[meaningId] || 0;
    }

    function wordHasRecentMiss(wordId, forMeaning) {
      const meaningId = meaningCanonId(wordId);
      if (forMeaning) {
        return !!(
          appState.meaningLastMissAt?.[meaningId] ||
          typeof appState.meaningLastMissRound?.[meaningId] === 'number' ||
          appState.lastMissAt?.[wordId]
        );
      }
      return !!(
        appState.lastMissAt?.[wordId] ||
        typeof appState.lastMissRound?.[wordId] === 'number' ||
        appState.meaningLastMissAt?.[meaningId]
      );
    }

    function smartDeckWords(pool, smartId, forMeaning) {
      const getScore = forMeaning
        ? (id) => meaningLaneScore(id)
        : (id) => appState.scores?.[id] ?? 0;
      if (smartId === 'hot') {
        const working = selectLearningWorkingSetIds(pool, getScore, LEARNING_WORKING_SET_CAP);
        return pool.filter((w) => working.has(w.id));
      }
      if (smartId === 'wrong') {
        return pool.filter((w) => wordHasRecentMiss(w.id, forMeaning));
      }
      const ranked = [...pool].sort((a, b) => {
        const ta = lastPracticeAt(a.id, forMeaning);
        const tb = lastPracticeAt(b.id, forMeaning);
        if (ta !== tb) return ta - tb;
        return String(a.id).localeCompare(String(b.id));
      });
      return ranked.slice(0, Math.min(18, ranked.length));
    }

    function applySmartDeckFilter(pool, { forMeaning = false, smartIds = null } = {}) {
      if (!pool?.length) return pool || [];
      const ids = smartIds || (smartDeckActive() ? selectedSmartIds() : []);
      if (!ids.length) return pool;
      const seen = new Set();
      const out = [];
      for (const smartId of ids) {
        for (const word of smartDeckWords(pool, smartId, forMeaning)) {
          const key = word.genderSourceId || word.id;
          if (seen.has(key) || seen.has(word.id)) continue;
          seen.add(key);
          seen.add(word.id);
          out.push(word);
        }
      }
      return out;
    }

    function setupPracticeWords(practiceId = setupPractice) {
      const scoped = setupUniqueWords(setupScopeWords());
      const words = practiceId === 'meaning' ? scoped.map((w) => meaningCanonWord(w)) : scoped;
      return applySmartDeckFilter(setupUniqueWords(words), {
        forMeaning: practiceId === 'meaning',
      });
    }

    function setupPluralCandidates(words) {
      const nouns = words.filter(
        (w) => w.domain === 'nouns' && w.pos === 'noun' && String(w.pluralForm || '').trim(),
      );
      const pluralItems = words.filter((w) => w.domain === 'plurals');
      return setupUniqueWords([...nouns, ...pluralItems]);
    }

    /**
     * In Case sort, bare verbs are never Two-way (`Zwei`), so exclude verbs
     * whenever `Zwei` is one of the two active columns.
     */
    function caseTraitPairAllowed(a, b, pool) {
      if (!a || !b || a === b) return false;
      const excludeVerbs = a === 'Zwei' || b === 'Zwei';
      const hasA = pool.some((w) => w && w.trait === a && (!excludeVerbs || w.pos !== 'verb'));
      const hasB = pool.some((w) => w && w.trait === b && (!excludeVerbs || w.pos !== 'verb'));
      return hasA && hasB;
    }

    function caseValidTraitPairs(pool) {
      const pairs = [];
      const list = DOMAIN_CONFIG.case.traits;
      for (let i = 0; i < list.length; i += 1) {
        for (let j = i + 1; j < list.length; j += 1) {
          if (caseTraitPairAllowed(list[i], list[j], pool)) pairs.push([list[i], list[j]]);
        }
      }
      return pairs;
    }

    function meaningTypeEligibleWords(words) {
      return (words || []).filter((w) => (appState.meaningScores?.[meaningCanonId(w.id)] ?? 0) >= 3);
    }

    function meaningLaneWords(words) {
      return meaningFocus() === 'type' ? meaningTypeEligibleWords(words) : words;
    }

    function meaningLanePackWords(domain, packId) {
      return meaningLaneWords(packWordsForStats(domain, packId));
    }

    function isMeaningPackMostlyMastered(domain, packId) {
      const items = meaningLanePackWords(domain, packId);
      if (!items.length) return true;
      const mastered = items.filter((w) => meaningLaneScore(w.id) >= 6).length;
      return mastered / items.length >= PACK_MOSTLY_MASTERED_RATIO;
    }

    /** Words and score source that match the practice chosen on the setup screen. */
    function setupProgressPool(practiceId = setupPractice) {
      if (practiceId === 'plurals') {
        const ids = setupPluralPracticeIds();
        return VOCAB_DATA.filter((w) => ids.has(w.id) && !w.rootOnly);
      }
      if (practiceId === 'meaning') return meaningLaneWords(setupEligibleWords(practiceId));
      return setupEligibleWords(practiceId);
    }

    function meaningFocus() {
      return appState.meaningFocus === 'read' || appState.meaningFocus === 'type'
        ? appState.meaningFocus
        : 'mix';
    }

    function meaningLaneScore(wordId) {
      const scoreId = meaningCanonId(wordId);
      if (meaningFocus() === 'type') return appState.meaningTypeScores?.[scoreId] ?? 0;
      return appState.meaningScores?.[scoreId] ?? 0;
    }

    /** Score "Lower scores first" walks in Meaning: the weaker Mix skill, else the focused skill. */
    function meaningLowOrderScore(wordId) {
      const read = getMeaningScore(wordId);
      const type = getSkillScore(wordId, 'meaningType');
      if (meaningFocus() === 'type') return type;
      if (meaningFocus() === 'mix' && read >= 3) return Math.min(read, type);
      return read;
    }

    function sessionCountsMeaningSkill(skill) {
      const focus = meaningFocus();
      if (focus === 'read') return skill === 'meaning';
      if (focus === 'type') return skill === 'meaningType';
      return skill === 'meaning' || skill === 'meaningType';
    }

    function typeFocusUnlocked(words = setupEligibleWords('meaning')) {
      return (words || []).some((w) => (appState.meaningScores?.[meaningCanonId(w.id)] ?? 0) >= 3);
    }

    function setupProgressScore(word, practiceId = setupPractice) {
      if (practiceId === 'meaning') return meaningLaneScore(word.id);
      return appState.scores?.[word.id] ?? 0;
    }

    function setupProgressLabel(practiceId = setupPractice) {
      if (practiceId === 'meaning') return meaningFocus() === 'type' ? 'Meaning · Type' : 'Meaning · Read';
      if (practiceId === 'plurals') return 'Plurals';
      if (practiceId === 'case') return 'Case';
      return 'Gender';
    }

    function countSetupProgress(words, practiceId = setupPractice) {
      let mastered = 0;
      let learned = 0;
      let learning = 0;
      for (const w of words) {
        const tier = getTier(setupProgressScore(w, practiceId));
        if (tier === 'mastered') mastered += 1;
        else if (tier === 'learned') learned += 1;
        else learning += 1;
      }
      return { mastered, learned, learning, total: words.length };
    }

    function setupEligibleWords(practiceId, words = setupPracticeWords(practiceId)) {
      if (practiceId === 'meaning') return setupUniqueWords(words);
      if (practiceId === 'case') return words.filter((w) => w.domain === 'case');
      if (practiceId === 'plurals') return setupPluralCandidates(words);
      return setupUniqueWords(
        words.filter(
          (w) =>
            w.domain === 'nouns' &&
            w.pos === 'noun' &&
            !w.sortExempt &&
            ['der', 'die', 'das'].includes(w.trait),
        ),
      );
    }

    function setupMissingNote(practiceId) {
      if (!smartDeckActive() && !setupSelectedKeys().size) return 'Choose at least one pack';
      const eligible = setupEligibleWords(practiceId);
      if (practiceId === 'case') {
        if (!eligible.length) return 'No case words in this selection';
        if (!caseValidTraitPairs(eligible).length) {
          const hasZwei = eligible.some((w) => w.trait === 'Zwei');
          const hasOtherNonVerb = eligible.some((w) => w.trait !== 'Zwei' && w.pos !== 'verb');
          if (hasZwei && !hasOtherNonVerb && eligible.some((w) => w.pos === 'verb')) {
            return 'Add a preposition pack to pair with Two-way';
          }
          return 'Select at least 2 cases (e.g. Akk + Dat)';
        }
        return '';
      }
      if (eligible.length) return '';
      if (practiceId === 'plurals') return 'No plural nouns in this selection';
      if (practiceId === 'meaning') return 'No words in this selection';
      return 'No nouns in this selection';
    }

    function setupPackLabel(pack) {
      return String(pack.title || '').replace(/^(A1|A2|Base words|Gender patterns|Scene|Gender|Plurals) · /, '');
    }

    function wordScoreVector(id) {
      const meaningId = skillScoreId(id, 'meaning');
      const pluralId = skillScoreId(id, 'pluralRecognize');
      return [
        appState.scores?.[id] ?? 0,
        appState.meaningScores?.[meaningId] ?? 0,
        appState.meaningTypeScores?.[meaningId] ?? 0,
        appState.pluralRecognizeScores?.[pluralId] ?? 0,
        appState.pluralProduceScores?.[pluralId] ?? 0,
      ];
    }

    function wordCanHavePluralQuestions(word) {
      if (!word) return false;
      const probe = { ...word };
      if (!probe.pos && (probe.domain === 'nouns' || probe.domain === 'plurals')) probe.pos = 'noun';
      ensureWordPluralFields(probe);
      return canOfferPluralMeaningCard(probe);
    }

    function skillApplicability(word) {
      if (!word) return [true, true, true, true, true];
      const sortOk =
        !word.sortExempt &&
        !word.rootOnly &&
        (word.domain === 'case' ||
          word.domain === 'plurals' ||
          (word.domain === 'nouns' && ['der', 'die', 'das'].includes(word.trait)));
      const meaningOk = !word.rootOnly;
      const pluralOk = wordCanHavePluralQuestions(word);
      return [sortOk, meaningOk, meaningOk, pluralOk, pluralOk];
    }

    function wordHasApplicableProgress(word, scores, applicable) {
      if (applicable.some((ok, i) => ok && Number(scores[i]) > 0)) return true;
      const id = word?.id;
      if (!id) return false;
      return !!(
        appState.meaningLastSeenAt?.[meaningCanonId(id)] ||
        appState.lastSeenAt?.[id] ||
        appState.introduced?.[id]
      );
    }

    function meaningScoreForGlyph(word) {
      const id = word?.genderSourceId || word?.id;
      return appState.meaningScores?.[id] ?? 0;
    }

    function meaningTypeScoreForGlyph(word) {
      const id = word?.genderSourceId || word?.id;
      return appState.meaningTypeScores?.[id] ?? 0;
    }

    function displayScoreState(word) {
      const scores = wordScoreVector(word?.id).map((score) => Number(score) || 0);
      const applicable = skillApplicability(word);
      const progressed = wordHasApplicableProgress(word, scores, applicable);
      const readLocked = meaningScoreForGlyph(word) < 3;
      const typeLocked = readLocked && meaningTypeScoreForGlyph(word) <= 0;
      const gray = scores.map((_, i) => {
        if (i === 2 && (typeLocked || !applicable[i])) return true;
        if ((i === 3 || i === 4) && (readLocked || !applicable[i])) return true;
        return progressed && !applicable[i];
      });
      return {
        scores: scores.map((score, i) => (gray[i] ? 0 : score)),
        gray,
        applicable,
      };
    }

    function averageScoreVector(words) {
      const list = words || [];
      const sums = Array.from({ length: GLYPH_SKILL_COUNT }, () => 0);
      const unavailable = Array.from({ length: GLYPH_SKILL_COUNT }, () => true);
      for (const w of list) {
        const shown = displayScoreState(w);
        for (let i = 0; i < GLYPH_SKILL_COUNT; i += 1) {
          if (!shown.gray[i]) sums[i] += Number(shown.scores[i]) || 0;
          if (!shown.gray[i]) unavailable[i] = false;
        }
      }
      return {
        scores: sums.map((sum, i) => (unavailable[i] || !list.length ? 0 : sum / list.length)),
        gray: unavailable.map((none) => list.length > 0 && none),
      };
    }

    function averageDisplayScore(words) {
      return averageScoreVector(words);
    }

    function scoreTierColor(score) {
      if (score >= 6) return 'var(--ok, #0f7a6e)';
      if (score >= 3) return 'var(--signal)';
      if (score >= 1) return 'var(--amber)';
      return 'color-mix(in srgb, var(--muted) 40%, transparent)';
    }

    function polarPoint(cx, cy, r, i, n) {
      const a = -Math.PI / 2 + (Math.PI * 2 * i) / n;
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    }

    function glyphSlice(scores, gray = []) {
      return {
        scores: (scores || []).slice(0, GLYPH_SKILL_COUNT),
        gray: (gray || []).slice(0, GLYPH_SKILL_COUNT),
      };
    }

    function scorePetalsHtml(scores, size, gray = [], opts = {}) {
      const sliced = glyphSlice(scores, gray);
      const cx = size / 2;
      const cy = size / 2;
      const n = GLYPH_SKILL_COUNT;
      const activeIndex = Number.isInteger(opts.activeIndex) ? opts.activeIndex : -1;
      const parts = sliced.scores.map((score, i) => {
        const closed = !!sliced.gray[i];
        const live = i === activeIndex && Number.isFinite(opts.activeScore) ? opts.activeScore : score;
        const shown = Math.min(8, Math.max(0, live));
        // Pulse may draw the practiced petal a little past its resting length.
        const lenScore = i === activeIndex ? Math.min(9.2, Math.max(0, live)) : shown;
        const len = closed ? size * 0.16 : 5 + (lenScore / 8) * (size * 0.38);
        const [x, y] = polarPoint(cx, cy, len * 0.55, i, n);
        const rot = (360 * i) / n;
        const rx = Math.max(2.2, len * 0.28).toFixed(1);
        const ry = (len * 0.48).toFixed(1);
        if (closed) {
          return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${x.toFixed(1)} ${y.toFixed(1)})" fill="none" stroke="color-mix(in srgb, var(--muted) 70%, transparent)" stroke-width="1.2" stroke-dasharray="2 1.6" />`;
        }
        const fill = SCORE_SKILLS[i].color;
        const opacity = 0.35 + (shown / 8) * 0.65;
        const glow = i === opts.glowIndex;
        const petal = `<ellipse class="${glow ? 'is-glow' : ''}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${fill}" opacity="${opacity.toFixed(2)}" />`;
        if (!glow) return petal;
        const glowMs = Math.max(480, Number(opts.glowMs) || 720);
        const dur = `${(glowMs / 1000).toFixed(2)}s`;
        const haloRx = (Number(rx) * 1.7).toFixed(1);
        const haloRy = (Number(ry) * 1.45).toFixed(1);
        // Draw a real halo behind the practiced petal. CSS filters on SVG ellipses often never show.
        return (
          `<ellipse class="petal-glow-halo" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${haloRx}" ry="${haloRy}" transform="rotate(${rot} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${fill}" opacity="0.12">` +
          `<animate attributeName="opacity" values="0.08;0.42;0.12;0.48;0.08" dur="${dur}" repeatCount="1" />` +
          `</ellipse>` +
          `<ellipse class="is-glow" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${fill}" opacity="${opacity.toFixed(2)}">` +
          `<animate attributeName="opacity" values="${opacity.toFixed(2)};1;${opacity.toFixed(2)};1;${opacity.toFixed(2)}" dur="${dur}" repeatCount="1" />` +
          `</ellipse>`
        );
      });
      const pad = Number.isFinite(opts.pad) ? opts.pad : SCORE_PETAL_PAD;
      const box = size + pad * 2;
      return `<svg class="score-petals" width="${box}" height="${box}" viewBox="${-pad} ${-pad} ${box} ${box}" aria-hidden="true">${parts.join('')}<circle cx="${cx}" cy="${cy}" r="2.6" fill="currentColor" /></svg>`;
    }

    function scoreBarsHtml(scores, gray = []) {
      const sliced = glyphSlice(scores, gray);
      return `<span class="score-bars">${sliced.scores
        .map((score, i) => {
          const closed = !!sliced.gray[i];
          const shown = Math.min(8, Math.max(0, score));
          const background = closed
            ? 'transparent'
            : scoreTierColor(score);
          const border = closed
            ? '1px dashed color-mix(in srgb, var(--muted) 70%, transparent)'
            : '0';
          const title = closed
            ? `${SCORE_SKILLS[i].label} unavailable`
            : `${SCORE_SKILLS[i].label} ${Number(score).toFixed(1)}`;
          return `<span title="${title}" style="height:${4 + shown * 3}px;background:${background};border:${border};box-sizing:border-box"></span>`;
        })
        .join('')}</span>`;
    }

    function scoreGlyphLabel(state) {
      const scores = Array.isArray(state) ? state : state?.scores || [];
      const gray = Array.isArray(state) ? [] : state?.gray || [];
      const sliced = glyphSlice(scores, gray);
      return sliced.scores
        .map((score, i) =>
          sliced.gray[i]
            ? `${SCORE_SKILLS[i].label} unavailable`
            : `${SCORE_SKILLS[i].label} ${Number(score).toFixed(1).replace(/\.0$/, '')}`,
        )
        .join(', ');
    }

    function scoreGlyphHtml(state, size = 42, { interactive = true } = {}) {
      const scores = Array.isArray(state) ? state : state?.scores || [];
      const gray = Array.isArray(state) ? [] : state?.gray || [];
      const inner =
        setupScoreGlyph === 'bars' ? scoreBarsHtml(scores, gray) : scorePetalsHtml(scores, size, gray);
      const label = scoreGlyphLabel(state);
      if (!interactive) {
        return `<span class="score-glyph is-static" aria-hidden="true">${inner}</span>`;
      }
      const mode = setupScoreGlyph === 'bars' ? 'Score bars' : 'Score petals';
      return `<button type="button" class="score-glyph" data-score-glyph title="${mode}: ${label}. Click to switch petals and bars" aria-label="${mode}. ${label}">${inner}</button>`;
    }

    function wordScoreBreakdownHtml(word) {
      if (!word) return '';
      const state = displayScoreState(word);
      const rows = [];
      for (let i = 0; i < GLYPH_SKILL_COUNT; i += 1) {
        const label = SCORE_SKILLS[i].label;
        if (state.gray[i]) {
          const reason =
            (i === 2 || i === 3 || i === 4) && meaningScoreForGlyph(word) < 3
              ? 'Unlocks at Meaning · Read 3'
              : 'not practiced for this word';
          rows.push(`<li><span>${escapeBankHtml(label)}</span><span>${escapeBankHtml(reason)}</span></li>`);
          continue;
        }
        const score = Number(state.scores[i]) || 0;
        rows.push(
          `<li><span>${escapeBankHtml(label)}</span><span>${score}/${MAX_SCORE} · ${TIER_LABEL[getTier(score)]}</span></li>`,
        );
      }
      return `<ul class="dict-score-breakdown">${rows.join('')}</ul>`;
    }

    function fillDictionaryScoreBreakdown(word) {
      const box = document.getElementById('trans-score-breakdown');
      if (!box) return;
      box.innerHTML = wordScoreBreakdownHtml(word);
      box.classList.toggle('hidden', !word);
    }

    function activeLearningCount(practiceId = setupPractice) {
      if (practiceId === 'meaning') {
        const rawPool = Array.isArray(appState.setupPackKeys)
          ? getMeaningSetupPool()
          : getActiveWorkingPool(appState.domain, { forMeaning: true });
        const pool = meaningLaneWords(rawPool);
        return selectLearningWorkingSetIds(
          pool,
          (id) => meaningLaneScore(id),
          LEARNING_WORKING_SET_CAP,
        ).size;
      }
      const domain =
        practiceId === 'plurals' ? 'plurals' : practiceId === 'case' ? 'case' : 'nouns';
      const pool = getActiveWorkingPool(domain);
      return selectLearningWorkingSetIds(
        pool,
        (id) => appState.scores?.[id] ?? 0,
        LEARNING_WORKING_SET_CAP,
      ).size;
    }

    function setupPluralPracticeIds() {
      const words = setupPracticeWords();
      const nounIds = new Set(
        words
          .filter((w) => w.domain === 'nouns' && w.pos === 'noun' && String(w.pluralForm || '').trim())
          .map((w) => w.id),
      );
      const ids = new Set(words.filter((w) => w.domain === 'plurals').map((w) => w.id));
      for (const w of VOCAB_DATA) {
        if (w.domain !== 'plurals' || w.rootOnly) continue;
        if (w.genderSourceId && nounIds.has(w.genderSourceId)) ids.add(w.id);
      }
      return ids;
    }

    function getActiveWorkingPool(domain, { forMeaning = false } = {}) {
      if (domain === 'plurals' && Array.isArray(appState.setupPackKeys) && !forMeaning) {
        const ids = setupPluralPracticeIds();
        return VOCAB_DATA.filter((w) => {
          if (!ids.has(w.id) || w.rootOnly) return false;
          if (isRetiredFromSession(w.id)) return false;
          if (w.sortExempt) return false;
          return isCompoundUnlocked(w);
        });
      }
      const packSet = packSetForPool(domain);
      const pool = VOCAB_DATA.filter(w => {
        if (w.domain !== domain) return false;
        if (w.rootOnly) return false;
        if (isRetiredFromSession(w.id)) return false;
        if (!wordMatchesSelectedPacks(w, packSet)) return false;
        // Gender Sort skips verb/adj bases; Meaning still drills them.
        if (!forMeaning && w.sortExempt) return false;
        return isCompoundUnlocked(w);
      });
      return applySmartDeckFilter(pool, { forMeaning });
    }

    function getMeaningSetupPool() {
      const seen = new Set();
      const out = [];
      for (const domain of PACK_DOMAINS) {
        const packSet = packSetForPool(domain);
        if (!packSet.size) continue;
        for (const w of getActiveWorkingPool(domain, { forMeaning: true })) {
          const key = w.genderSourceId || w.id;
          if (seen.has(key) || seen.has(w.id)) continue;
          seen.add(key);
          seen.add(w.id);
          out.push(w);
        }
      }
      const byKey = new Map();
      for (const w of out) {
        const key = w.genderSourceId || w.id;
        const prev = byKey.get(key);
        if (!prev || (prev.domain === 'plurals' && w.domain !== 'plurals')) byKey.set(key, w);
      }
      return [...byKey.values()].map((w) => meaningCanonWord(w));
    }

    function needsBootstrapSprint(domain) {
      const pool = getActiveWorkingPool(domain);
      const traits = DOMAIN_CONFIG[domain].traits;
      const learnedOrMasteredCount = pool.filter(w => (appState.scores[w.id] ?? 0) >= 3).length;
      const traitsWithLearned = traits.filter(t =>
        pool.some(w => w.trait === t && (appState.scores[w.id] ?? 0) >= 3)
      ).length;
      return learnedOrMasteredCount < 2 || traitsWithLearned < 2;
    }

    function autoAdvanceGraduatedPacks(domain) {
      const levels = LEVEL_DEFINITIONS[domain] || [];
      if (!levels.length) return;
      const packSet = getSelectedPackSet(domain);
      // My Pack is not part of sequential curriculum unlock.
      const selectedIds = [...packSet].filter((id) => typeof id === 'number');
      if (!selectedIds.length) return;
      // Pivot = lowest selected pack still incomplete, or highest selected if all graduated.
      // Unlock next ONLY when that pivot actually has graduated === true.
      const pivotId = findLowestUngraduatedPack(selectedIds, levels, (id) => getLevelStats(domain, id));
      if (pivotId == null) return;
      const pivotStats = getLevelStats(domain, pivotId);
      if (pivotStats.graduated !== true) return;
      const nextPack = levels
        .map((level) => level.id)
        .filter((id) => typeof id === 'number' && id > pivotId)
        .sort((a, b) => a - b)[0];
      if (nextPack != null && !packSet.has(nextPack)) {
        packSet.add(nextPack);
        appState.selectedPacks[domain] = normalizeSelectedPackList([...packSet]);
        rememberSetupPack(domain, nextPack);
      }
    }

    // =========================================================================
    // 3. WEB AUDIO SYNTHESIZER & iOS SAFARI-SAFE GERMAN PRONUNCIATION
    // =========================================================================
    let audioCtx = null;
    let cachedEnglishVoice = null;
    let cachedGermanVoice = null;
    let headerStatusMsg = 'Loading JS…';
    let headerStatusSticky = false;
    let speechUnlocked = false;
    let speakAfterCancel = false;
    let piperSpeakGen = 0;
    let piperWarmStarted = false;
    /** Dictionary karaoke highlight timers (Schnapp playKaraokeFlow bag). */
    const dictKaraokeTimers = [];
    /** Refined from prior karaoke onEnd — feeds estimateUtteranceMs. */
    let ttsMsPerChar = null;

    function isIOSAudioDevice() {
      const ua = navigator.userAgent || '';
      if (/iPhone|iPad|iPod/i.test(ua)) return true;
      if (/Chrome|Chromium|Edg\/|Firefox|Linux|Windows|Android|CrOS|X11/i.test(ua)) {
        return false;
      }
      return navigator.platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1;
    }

    /** Desktop + mobile Safari/WebKit — Piper WASM/MediaStream freezes these. */
    function isSafariWebKit() {
      const ua = navigator.userAgent || '';
      if (/Chrome|Chromium|CriOS|Edg\/|Firefox|FxiOS|Android/i.test(ua)) return false;
      return /Safari/i.test(ua) || /Apple/i.test(navigator.vendor || '');
    }

    /** Safari: route to speaker like Music app (silent switch otherwise mutes). */
    function usePlaybackSession() {
      try {
        const session = navigator.audioSession;
        if (session && session.type !== 'playback') session.type = 'playback';
      } catch {
        /* ignore */
      }
    }

    let audioUnlockedOnce = false;
    let voiceStatusTimer = null;

    function setVoiceStatus(msg) {
      const el = document.getElementById('voice-status');
      if (!el) return;
      if (voiceStatusTimer) {
        clearTimeout(voiceStatusTimer);
        voiceStatusTimer = null;
      }
      if (!msg) {
        el.textContent = '';
        el.classList.remove('is-on');
        return;
      }
      el.textContent = msg;
      el.classList.add('is-on');
      voiceStatusTimer = setTimeout(() => {
        el.classList.remove('is-on');
        voiceStatusTimer = null;
      }, 4200);
    }

    function paintHeaderStatus() {
      const line = document.getElementById('app-status-line');
      if (!line) return;
      if (headerStatusMsg) {
        line.textContent = headerStatusMsg;
        return;
      }
      line.textContent = formatSyncStatus(syncStatusInfo);
    }

    /** Header status line, plus the in-play status line and floating pill. */
    function setAppStatus(msg, { sticky = false } = {}) {
      headerStatusMsg = msg || '';
      headerStatusSticky = !!sticky && !!msg;
      paintHeaderStatus();
      const gameLine = document.getElementById('game-status-line');
      if (gameLine) {
        gameLine.textContent = msg || '';
      }
      if (document.body.classList.contains('is-playing')) {
        if (msg) setVoiceStatus(msg);
        else if (!sticky) setVoiceStatus('');
      } else {
        setVoiceStatus('');
      }
      if (msg && !sticky) {
        if (voiceStatusTimer) clearTimeout(voiceStatusTimer);
        voiceStatusTimer = setTimeout(() => {
          if (!headerStatusSticky && headerStatusMsg === msg) {
            headerStatusMsg = '';
            paintHeaderStatus();
          }
          setVoiceStatus('');
          voiceStatusTimer = null;
        }, 4200);
      }
    }

    function piperProgressLabel(info) {
      const url = String(info?.url || '');
      if (url.startsWith('piper://runtime')) {
        const n = info?.loaded ?? 0;
        if (n <= 0) return 'Loading TTS engine…';
        if (n === 1) return 'Loading phonemizer…';
        return 'TTS engine ready…';
      }
      if (url.includes('piper://voice')) {
        const n = info?.loaded ?? 0;
        if (n <= 0) return 'Downloading German voice…';
        if (n === 1) return 'Loading voice model…';
        return 'Voice ready';
      }
      return 'Loading voice…';
    }

    function initAudio() {
      try {
        usePlaybackSession();
        resolveVoices();

        // SFX AudioContext — skip on iOS (steals Piper's only session).
        if (!isIOSAudioDevice()) {
          if (!audioCtx) {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (AudioContextClass) {
              audioCtx = new AudioContextClass();
            }
          }
          if (audioCtx && audioCtx.state === 'suspended') {
            audioCtx.resume();
          }
        }

        // Unlock Piper in-gesture (MediaStream is skipped inside piper on Safari).
        void unlockPiperAudio()
          .then(() => {
            audioUnlockedOnce = true;
          })
          .catch(() => {
            audioUnlockedOnce = true;
          });

        if (!speechUnlocked && 'speechSynthesis' in window) {
          try {
            const primer = new SpeechSynthesisUtterance(' ');
            primer.volume = 0;
            primer.rate = 10;
            window.speechSynthesis.resume();
            window.speechSynthesis.speak(primer);
            speechUnlocked = true;
            speakAfterCancel = false;
          } catch {
            /* later speak can retry */
          }
        }
      } catch (err) {
        console.warn('[wort2] initAudio failed', err);
        audioUnlockedOnce = true;
      }
    }

    function warmPiperVoice() {
      if (!appState.speechEnabled) return;
      if (piperWarmStarted) return;
      if (isPiperReady()) {
        setAppStatus('Voice ready');
        return;
      }
      piperWarmStarted = true;
      setAppStatus('Loading German voice…');
      // Yield so the tap can paint / navigate before WASM work.
      const start = () => {
        void ensurePiperReady((info) => setAppStatus(piperProgressLabel(info)))
          .then(() => setAppStatus('Voice ready'))
          .catch((err) => {
            console.warn('[wort2] Piper warm failed', err);
            piperWarmStarted = false;
            const de = cachedGermanVoice ? cachedGermanVoice.name : 'device';
            setAppStatus(`Using ${de} voice`);
          });
      };
      if (typeof requestIdleCallback === 'function') {
        requestIdleCallback(start, { timeout: 800 });
      } else {
        setTimeout(start, 180);
      }
    }

    function initSchnappTts() {
      setPiperAudioContextProvider(() => {
        if (isIOSAudioDevice()) return null;
        if (!audioCtx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (AC) audioCtx = new AC();
        }
        if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
        return audioCtx;
      });
      // Do NOT unlock audio from capture-phase document listeners.
      // On Safari, AudioContext / MediaStream work in capture can freeze the
      // tab and swallow the originating tap before it reaches any button.
      // Unlock only from Start / Sprint / speak (after UI has navigated).
    }

    function resolveVoices() {
      if (!('speechSynthesis' in window)) return;
      const voices = window.speechSynthesis.getVoices();
      if (!voices || voices.length === 0) return;

      const enVoices = voices.filter(v => v.lang && v.lang.toLowerCase().startsWith('en'));
      cachedEnglishVoice =
        enVoices.find(v => v.lang === 'en-US' && /samantha|alex|daniel/i.test(v.name)) ||
        enVoices.find(v => v.lang === 'en-US') ||
        enVoices.find(v => v.lang === 'en-GB') ||
        enVoices[0] ||
        cachedEnglishVoice;

      const deVoices = voices.filter(v => v.lang && v.lang.toLowerCase().startsWith('de'));
      cachedGermanVoice =
        deVoices.find(v => /anna|petra|helena|markus|yannick|google|enhanced/i.test(v.name)) ||
        deVoices.find(v => /^de-DE/i.test(v.lang)) ||
        deVoices[0] ||
        cachedGermanVoice;
    }

    if ('speechSynthesis' in window) {
      window.speechSynthesis.addEventListener('voiceschanged', resolveVoices);
    }

    function playSound(type) {
      if (!appState.soundEnabled) return;
      // iOS: oscillator SFX fights Piper's single audio session — skip.
      if (isIOSAudioDevice()) return;
      initAudio();
      if (!audioCtx) return;

      const now = audioCtx.currentTime;

      if (type === 'sort') {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.exponentialRampToValueAtTime(520, now + 0.08);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.095);
      } else if (type === 'correct') {
        [523.25, 659.25, 783.99].forEach((freq, idx) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + idx * 0.06);
          gain.gain.setValueAtTime(0.11, now + idx * 0.06);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.25);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now + idx * 0.06);
          osc.stop(now + idx * 0.06 + 0.26);
        });
      } else if (type === 'wrong') {
        [230, 175].forEach((freq, idx) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq, now + idx * 0.09);
          gain.gain.setValueAtTime(0.08, now + idx * 0.09);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.22);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now + idx * 0.09);
          osc.stop(now + idx * 0.09 + 0.23);
        });
      }
    }

    function clearDictTtsHighlight() {
      document.querySelectorAll('.is-tts-active').forEach((el) => {
        el.classList.remove('is-tts-active');
      });
    }

    function markDictTtsActive(el) {
      clearDictTtsHighlight();
      el?.classList.add('is-tts-active');
    }

    function stopSpeech() {
      clearDictTtsHighlight();
      piperSpeakGen += 1;
      clearKaraokeTimers(dictKaraokeTimers);
      document.querySelectorAll('#trans-karaoke .wm-syl.is-active, #meaning-karaoke .wm-syl.is-active, #meaning-answer-karaoke .wm-syl.is-active').forEach((el) => {
        el.classList.remove('is-active');
      });
      document.querySelectorAll('[data-karaoke-replay].playing').forEach((btn) => {
        btn.classList.remove('playing');
      });
      try {
        stopPiperAudio();
      } catch {
        /* ignore */
      }
      if ('speechSynthesis' in window) {
        try {
          if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
            window.speechSynthesis.cancel();
            if (isIOSAudioDevice()) speakAfterCancel = true;
          }
        } catch {
          /* ignore */
        }
      }
    }

    /** English (and German fallback) via device speechSynthesis. */
    function speakText(text, onDone, langCode = 'en-US', hooks = null) {
      if (!appState.speechEnabled || !('speechSynthesis' in window) || !text) {
        if (onDone) onDone();
        return;
      }

      usePlaybackSession();
      resolveVoices();

      const startSpeak = () => {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }

        const utterance = new SpeechSynthesisUtterance(text);
        if (langCode.toLowerCase().startsWith('en')) {
          if (cachedEnglishVoice) utterance.voice = cachedEnglishVoice;
          utterance.lang = cachedEnglishVoice?.lang || 'en-US';
          utterance.rate = 1.02;
        } else {
          if (cachedGermanVoice) utterance.voice = cachedGermanVoice;
          utterance.lang = cachedGermanVoice?.lang || 'de-DE';
          utterance.rate = 0.96;
        }

        let finished = false;
        const finishOnce = () => {
          if (finished) return;
          finished = true;
          clearTimeout(fallbackTimer);
          if (onDone) onDone();
        };

        utterance.onstart = () => {
          hooks?.onStart?.();
        };
        utterance.onend = finishOnce;
        utterance.onerror = finishOnce;
        const fallbackTimer = setTimeout(finishOnce, Math.max(1800, text.length * 85));
        window.speechSynthesis.speak(utterance);
      };

      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
        speakAfterCancel = isIOSAudioDevice();
      }

      // WebKit drops speak() if it follows cancel() in the same turn.
      if (speakAfterCancel) {
        speakAfterCancel = false;
        setTimeout(startSpeak, 40);
      } else {
        startSpeak();
      }
    }

    function formatSpokenPhrase(wordObj, includeArticle) {
      if (!wordObj) return '';
      // Plurals mode: always speak nominative gender article with the singular noun.
      if (wordObj.domain === 'plurals' && wordObj.genderArticle) {
        return `${wordObj.genderArticle} ${wordObj.word}`;
      }
      if (includeArticle && wordObj.pos === 'noun' && ['der', 'die', 'das'].includes(wordObj.trait)) {
        return `${wordObj.trait} ${wordObj.word}`;
      }
      // Case labels are spoken separately (with a pause) — never glue "Accusative: für".
      return wordObj.word;
    }

    /**
     * Dictionary popup surface for the form under study.
     * Plurals → nominative plural "die Zeitungen" (karaoke/TTS/header).
     */
    function dictionarySurfacePhrase(wordObj) {
      if (!wordObj) return '';
      const plural = String(wordObj.pluralForm || '').trim();
      if (wordObj.domain === 'plurals' && plural) {
        return `die ${plural}`;
      }
      return formatSpokenPhrase(wordObj, true);
    }

    /** True when Plurals dictionary may show/speak the plural form (not a sort spoiler). */
    function canShowPluralDictionarySurface(wordObj, { revealAnswer = false, flags = null } = {}) {
      if (!wordObj || wordObj.domain !== 'plurals') return false;
      if (!String(wordObj.pluralForm || '').trim()) return false;
      return !!(revealAnswer || flags?.plural);
    }

    function formatDisplayWord(wordObj) {
      if (!wordObj) return '';
      // Bare lemma on chips / sort card — no gender article (plurals or otherwise).
      return wordObj.word;
    }

    /** Lexical gender color for a noun (trait, else stored article). */
    function nounGenderColorClass(wordObj, articleTrait = null) {
      const art =
        articleTrait ||
        (['der', 'die', 'das'].includes(wordObj?.trait) ? wordObj.trait : null) ||
        wordObj?.genderArticle ||
        nounArticle(wordObj);
      return TRAIT_STYLES[art]?.titleText || '';
    }

    function genderColoredNounHtml(wordObj, innerHtml, articleTrait = null) {
      const colorClass = nounGenderColorClass(wordObj, articleTrait);
      const body = innerHtml == null ? '' : String(innerHtml);
      return colorClass ? `<span class="${colorClass}">${body}</span>` : body;
    }

    function formatGenderArticleHtml(wordObj, { articleTrait = null } = {}) {
      if (!wordObj || wordObj.domain !== 'nouns') return '';
      const art = articleTrait || wordObj.trait;
      if (!['der', 'die', 'das'].includes(art)) return '';
      // Article stays body ink; noun carries gender color (column trait while sorting).
      return `<span class="wm-gender-article-text">${art}</span>\u00a0${genderColoredNounHtml(wordObj, escapeBankHtml(wordObj.word), art)}`;
    }

    /**
     * Map a sort trait to a written plural suffix.
     * +en → "n" when the stem already ends in -e (Abgabe → Abgaben, not Abgabeen).
     */
    function syntheticPluralSuffix(stem, trait) {
      if (trait === '—') return '';
      if (trait === '+e') return 'e';
      if (trait === '+er') return 'er';
      if (trait === '+s') return 's';
      if (trait === '+en') {
        const s = String(stem || '');
        // Weak -e stems take -n; otherwise -en (Zeitung → Zeitungen).
        if (/e$/i.test(s)) return 'n';
        return 'en';
      }
      return null;
    }

    /**
     * Split a lexical plural into base + colored suffix for display.
     * Prefers lexicon stem/ending (n vs en) over naive trait labels.
     */
    function lexicalPluralParts(wordObj) {
      const form = wordObj.pluralForm || '';
      const stem = wordObj.pluralStem || '';
      const ending = wordObj.pluralEnding;
      if (!ending || ending === '—' || ending === '-') {
        return { base: form || wordObj.word || '', suffix: '' };
      }
      if (form && stem && form.startsWith(stem) && form.slice(stem.length) === ending) {
        return { base: stem, suffix: ending };
      }
      if (form && form.endsWith(ending)) {
        return {
          base: form.slice(0, form.length - ending.length),
          suffix: ending,
        };
      }
      if (form) return { base: form, suffix: '' };
      return { base: wordObj.word || '', suffix: '' };
    }

    /** Escape text for HTML plural chips (lemmas are trusted, but keep markup safe). */
    function escapePluralHtml(text) {
      return String(text || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    /**
     * Bold umlaut vowels in the plural stem that mutated from a/o/u (or au→äu)
     * in the singular. Used in answer/reveal mode across all ending classes.
     */
    function highlightUmlautMutations(singular, pluralBase) {
      const s = String(singular || '');
      const p = String(pluralBase || '');
      if (!p) return '';
      if (!s || s === p) return escapePluralHtml(p);

      const sLow = s.toLowerCase();
      const pLow = p.toLowerCase();
      const mark = new Array(p.length).fill(false);
      let i = 0;
      let j = 0;

      while (i < s.length && j < p.length) {
        const sAu = sLow.slice(i, i + 2) === 'au';
        const pAeu = pLow[j] === 'ä' && pLow[j + 1] === 'u';
        if (sAu && pAeu) {
          mark[j] = true; // ä in äu
          i += 2;
          j += 2;
          continue;
        }

        const sc = sLow[i];
        const pc = pLow[j];
        if (
          (sc === 'a' && pc === 'ä') ||
          (sc === 'o' && pc === 'ö') ||
          (sc === 'u' && pc === 'ü')
        ) {
          mark[j] = true;
          i += 1;
          j += 1;
          continue;
        }

        if (sc === pc) {
          i += 1;
          j += 1;
          continue;
        }

        // Divergent length (rare) — advance the longer side's cursor carefully.
        i += 1;
        j += 1;
      }

      let html = '';
      for (let k = 0; k < p.length; k++) {
        const ch = escapePluralHtml(p[k]);
        html += mark[k] ? `<span class="wm-plural-umlaut">${ch}</span>` : ch;
      }
      return html;
    }

    /**
     * Plural with colored ending. `endingTrait` overrides the ending/color
     * (used while sorting so chips follow the column the user chose).
     * `highlightUmlaut` — answer/reveal only: bold mutated ä/ö/ü in the stem.
     */
    function formatPluralAnswerHtml(
      wordObj,
      { endingTrait = null, highlightUmlaut = false } = {}
    ) {
      if (!wordObj) return '';
      const trait = endingTrait || wordObj.trait;
      const st = TRAIT_STYLES[trait];
      const colorClass = st?.titleText || '';

      // Answer mode, or correctly placed in its ending column: lexical form
      // (Abgabe + n, Bücher + er) — never force trait label "en" onto an -e stem.
      if (!endingTrait || endingTrait === wordObj.trait) {
        const { base, suffix } = lexicalPluralParts(wordObj);
        const baseHtml = highlightUmlaut
          ? highlightUmlautMutations(wordObj.word, base)
          : escapePluralHtml(base);
        if (!suffix) return baseHtml;
        return `${baseHtml}<span class="wm-plural-ending-text ${colorClass}">${escapePluralHtml(suffix)}</span>`;
      }

      // Wrong column while sorting: synthesize from singular + trait ending.
      const stem = wordObj.word || '';
      const suffix = syntheticPluralSuffix(stem, trait);
      if (suffix == null || suffix === '') return escapePluralHtml(stem);
      return `${escapePluralHtml(stem)}<span class="wm-plural-ending-text ${colorClass}">${escapePluralHtml(suffix)}</span>`;
    }

    function formatDisplayWordHtml(
      wordObj,
      { showEnding = false, showArticle = false, highlightUmlaut = false } = {}
    ) {
      if (!wordObj) return '';
      if (wordObj.domain === 'plurals' && showEnding) {
        return formatPluralAnswerHtml(wordObj, { highlightUmlaut });
      }
      if (showArticle && wordObj.domain === 'nouns') {
        return formatGenderArticleHtml(wordObj) || formatDisplayWord(wordObj);
      }
      return formatDisplayWord(wordObj);
    }

    /**
     * Placed chips before Check: article/ending follow the column the user
     * chose (not the true answer — that would spoil).
     */
    function formatSortingWordHtml(wordObj, { columnTrait = null } = {}) {
      if (!wordObj) return '';
      if (wordObj.domain === 'plurals') {
        return formatPluralAnswerHtml(wordObj, {
          endingTrait: columnTrait || wordObj.trait,
        });
      }
      if (wordObj.domain === 'nouns') {
        return (
          formatGenderArticleHtml(wordObj, {
            articleTrait: columnTrait || wordObj.trait,
          }) || formatDisplayWord(wordObj)
        );
      }
      return formatDisplayWord(wordObj);
    }

    function columnTraitForSide(side) {
      if (!currentRound) return null;
      return side === 'left' ? currentRound.leftTrait : currentRound.rightTrait;
    }

    function categorySpokenLabel(wordObj) {
      if (!wordObj || !isCategoryLabelDomain(wordObj.domain)) return null;
      return TRAIT_STYLES[wordObj.trait]?.subLabel || wordObj.trait || null;
    }

    /**
     * Speak one German string via Piper (or device fallback).
     * Optional `hooks` mirror Schnapp withGermanUtterance (onStart may get durationMs).
     */
    function speakGermanUtterance(phrase, gen, onDone, hooks = null) {
      if (!phrase) {
        if (onDone) onDone();
        return;
      }
      const finish = () => {
        if (gen !== piperSpeakGen) return;
        hooks?.onEnd?.();
        if (onDone) onDone();
      };

      const run = async () => {
        try {
          if (!isPiperReady()) {
            warmPiperVoice();
            const waitMs = isSafariWebKit() || isIOSAudioDevice() ? 12000 : 1800;
            const ready = await Promise.race([
              ensurePiperReady((info) => setAppStatus(piperProgressLabel(info)))
                .then(() => true)
                .catch(() => false),
              new Promise((resolve) => setTimeout(() => resolve(false), waitMs))
            ]);
            if (gen !== piperSpeakGen) return;
            if (!ready) {
              setAppStatus(cachedGermanVoice ? 'Device German voice' : 'No German voice yet');
              speakText(phrase, finish, 'de-DE', {
                onStart: () => hooks?.onStart?.(),
              });
              return;
            }
            setAppStatus('Voice ready');
          }
          if (gen !== piperSpeakGen) return;
          await speakGermanPiper(phrase, {
            rate: hooks?.rate || 1,
            onStart: (info) => {
              if (gen !== piperSpeakGen) return;
              hooks?.onStart?.(info);
            },
            onEnd: finish,
            onError: (err) => {
              console.warn('[wort2] Piper speak error, falling back', err);
              if (gen !== piperSpeakGen) return;
              setAppStatus('Piper failed · device voice');
              speakText(phrase, finish, 'de-DE', {
                onStart: () => hooks?.onStart?.(),
              });
            },
          });
        } catch (err) {
          console.warn('[wort2] Piper unavailable, falling back', err);
          if (gen !== piperSpeakGen) return;
          setAppStatus('Using device voice');
          speakText(phrase, finish, 'de-DE', {
            onStart: () => hooks?.onStart?.(),
          });
        }
      };

      void run();
    }

    function speakGermanWord(wordObj, includeArticle = false, onDone = null) {
      if (!appState.speechEnabled || !wordObj) {
        if (onDone) onDone();
        return;
      }

      const gen = ++piperSpeakGen;
      const finish = () => {
        if (gen !== piperSpeakGen) return;
        if (onDone) onDone();
      };

      try {
        void unlockPiperAudio();
        initAudio();
      } catch (_) { /* ignore */ }

      // Case / plurals: category label …pause… word (never one glued phrase).
      if (includeArticle && isCategoryLabelDomain(wordObj.domain)) {
        const label = categorySpokenLabel(wordObj);
        const word = formatSpokenPhrase(wordObj, true);
        if (!label) {
          speakGermanUtterance(word, gen, finish);
          return;
        }
        speakGermanUtterance(label, gen, () => {
          if (gen !== piperSpeakGen) return;
          setTimeout(() => {
            if (gen !== piperSpeakGen) return;
            speakGermanUtterance(word, gen, finish);
          }, 420);
        });
        return;
      }

      const phrase = formatSpokenPhrase(wordObj, includeArticle);
      speakGermanUtterance(phrase, gen, finish);
    }

    function speakEnglishDefinition(text, onDone = null) {
      speakText(text, onDone, 'en-US');
    }

    initSchnappTts();

    // =========================================================================
    // 4. ROUND GENERATION WITH SORTABLE LEARNING WORDS & LEVEL PROGRESSION
    // =========================================================================
    function shuffleArray(arr) {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    }

    function pickRandom(pool, excludeIds = new Set()) {
      const filtered = pool.filter(item => !excludeIds.has(item.id));
      if (filtered.length === 0) return null;
      return filtered[Math.floor(Math.random() * filtered.length)];
    }

    /** Weighted pick; weightFn returns non-negative weight (0 = still eligible at epsilon). */
    function pickWeighted(pool, excludeIds = new Set(), weightFn = null) {
      const filtered = pool.filter(item => item && !excludeIds.has(item.id));
      if (filtered.length === 0) return null;
      if (!weightFn) return filtered[Math.floor(Math.random() * filtered.length)];
      const weights = filtered.map((item) => Math.max(0, Number(weightFn(item)) || 0));
      const total = weights.reduce((sum, w) => sum + w, 0);
      if (total <= 0) return filtered[Math.floor(Math.random() * filtered.length)];
      let r = Math.random() * total;
      for (let i = 0; i < filtered.length; i++) {
        r -= weights[i];
        if (r <= 0) return filtered[i];
      }
      return filtered[filtered.length - 1];
    }

    /** True when ≥80% of pack words already sit in Mastered (6–8) for this lane. */
    function isPackMostlyMasteredForLane(domain, packId, getScore) {
      const items = packWordsForStats(domain, packId);
      if (!items.length) return true;
      const mastered = items.filter((w) => (getScore(w.id) ?? 0) >= 6).length;
      return mastered / items.length >= PACK_MOSTLY_MASTERED_RATIO;
    }

    function getSortModePickWeight(word, { forAnchor = false } = {}) {
      const domain = appState.domain;
      const getScore = (id) => appState.scores[id] ?? 0;
      return sortDealWeight(word, {
        sortMode: appState.sortMode,
        getScore,
        getLevelStats: (levelId) => getLevelStats(domain, levelId),
        isIntroduced,
        roundsPlayed: appState.roundsPlayed ?? 0,
        lastMissRound: appState.lastMissRound,
        lastMissAt: appState.lastMissAt,
        lastSeenAt: appState.lastSeenAt,
        forAnchor,
        selectedPackIds: numericSelectedPackIds(domain),
        isPackMostlyMastered: (packId) => isPackMostlyMasteredForLane(domain, packId, getScore),
      });
    }

    function pickForSortMode(pool, excludeIds = new Set(), { forAnchor = false } = {}) {
      return pickWeighted(pool, excludeIds, (w) => getSortModePickWeight(w, { forAnchor }));
    }

    /** Sort deal pool: Learned+ always in; Learning capped to working set (Focus may bypass for misses). */
    function getSortDealPool(domain) {
      const pool = getActiveWorkingPool(domain);
      if (dealRelaxed) return pool;
      const workingSetIds = selectLearningWorkingSetIds(
        pool,
        (id) => appState.scores[id] ?? 0,
        LEARNING_WORKING_SET_CAP
      );
      const focusBypass = false;
      return filterDealPool(pool, {
        getScore: (id) => appState.scores[id] ?? 0,
        workingSetIds,
        focusBypass,
        hasRecentMiss: (id) =>
          !!(appState.lastMissAt?.[id] || typeof appState.lastMissRound?.[id] === 'number'),
      });
    }

    function poolLooksSolid(domain = appState.domain) {
      const pool = getActiveWorkingPool(domain);
      if (!pool.length) return false;
      const learned = pool.filter((w) => (appState.scores[w.id] ?? 0) >= 3).length;
      return learned / pool.length >= GRADUATION_RATIO;
    }

    function hidePoolExhaustedPanel() {
      const panel = document.getElementById('pool-exhausted-panel');
      if (!panel) return;
      panel.classList.add('hidden');
      panel.setAttribute('hidden', '');
    }

    function showPoolExhaustedPanel({ canReview = true } = {}) {
      const panel = document.getElementById('pool-exhausted-panel');
      const title = document.getElementById('pool-exhausted-title');
      const copy = document.getElementById('pool-exhausted-copy');
      const keepBtn = document.getElementById('btn-pool-keep-reviewing');
      if (!panel) return;

      const solid = poolLooksSolid();
      if (title) {
        title.textContent = solid ? 'Pack looks solid' : 'No more words to deal';
      }
      if (copy) {
        copy.textContent = canReview
          ? solid
            ? 'Most of this selection is Learned+. Keep reviewing, or head back to setup.'
            : 'This selection can’t build another round right now. You can keep reviewing from the full pool, or return to setup.'
          : 'Nothing left to deal from this selection. Return to setup to change packs or practice.';
      }
      if (keepBtn) {
        keepBtn.classList.toggle('hidden', !canReview);
        keepBtn.disabled = !canReview;
      }
      panel.classList.remove('hidden');
      panel.removeAttribute('hidden');
    }

    function getMeaningDealPool(domain) {
      const rawPool = Array.isArray(appState.setupPackKeys)
        ? getMeaningSetupPool()
        : getActiveWorkingPool(domain, { forMeaning: true });
      const pool = meaningLaneWords(rawPool);
      // Lower-scores-first has to see every weak word in the selection.
      // The Learning cap keeps all Learned+ items and drops most score-0/1/2
      // words, so mastered cards were showing up while weaker scores waited.
      if (appState.sortMode === 'low') return pool;
      const workingSetIds = selectLearningWorkingSetIds(
        pool,
        (id) => meaningLaneScore(id),
        LEARNING_WORKING_SET_CAP
      );
      const focusBypass = false;
      return filterDealPool(pool, {
        getScore: (id) => meaningLaneScore(id),
        workingSetIds,
        focusBypass,
        hasRecentMiss: (id) =>
          !!(appState.meaningLastMissAt?.[id] || typeof appState.meaningLastMissRound?.[id] === 'number'),
      });
    }

    function pickRelatedPracticeIds(focusWord) {
      const packSet = getSelectedPackSet(appState.domain);
      const pool = VOCAB_DATA.filter(w =>
        w.domain === appState.domain &&
        wordMatchesSelectedPacks(w, packSet) &&
        w.id !== focusWord.id
      );
      const related = [];
      const pushId = (id) => {
        if (id && !related.includes(id) && id !== focusWord.id) related.push(id);
      };

      if (focusWord.compound?.rootId) pushId(focusWord.compound.rootId);

      if (Array.isArray(focusWord.buildsCompounds)) {
        for (const surface of focusWord.buildsCompounds.slice(0, 2)) {
          const hit = pool.find(w => w.word === surface);
          if (hit) pushId(hit.id);
        }
      }

      const sameTraitMiss = pool
        .filter(w => w.trait === focusWord.trait && appState.lastMissAt?.[w.id])
        .sort((a, b) => (appState.lastMissAt[b.id] || 0) - (appState.lastMissAt[a.id] || 0));
      if (sameTraitMiss[0]) pushId(sameTraitMiss[0].id);

      return related.slice(0, 2);
    }

    function generateRound() {
      const packSet = getSelectedPackSet(appState.domain);
      const onlyPack = packSet.size === 1 ? [...packSet][0] : null;
      const packLabel =
        onlyPack == null
          ? `${packSet.size} Packs`
          : onlyPack === USER_PACK_ID
            ? 'My Pack'
            : (LEVEL_DEFINITIONS[appState.domain] || []).find((l) => l.id === onlyPack)?.title || `Pack ${onlyPack}`;
      const pendingPractice = practiceFocus;
      practiceFocus = null;

      const focusWord = pendingPractice
        ? VOCAB_DATA.find(w => w.id === pendingPractice.focusId)
        : null;
      const relatedIds = pendingPractice?.relatedIds || [];

      let domainItems = getSortDealPool(appState.domain);
      // Full selected-pack pool (not working-set capped) — used to backfill column anchors
      // when the deal pool omits an entire trait (common early in Case with many Learning words).
      const fullDomainPool = getActiveWorkingPool(appState.domain);
      // Practice may target a gated compound — still include it for this round.
      if (focusWord && !domainItems.some(w => w.id === focusWord.id)) {
        domainItems = [...domainItems, focusWord];
      }
      relatedIds.forEach(rid => {
        if (domainItems.some(w => w.id === rid)) return;
        const extra = VOCAB_DATA.find(w => w.id === rid);
        if (extra && extra.domain === appState.domain) domainItems = [...domainItems, extra];
      });

      const traits = DOMAIN_CONFIG[appState.domain].traits;
      const seenSet = new Set(appState.seenCombinations);
      /** Fixed round size — Learned → Mastered → introduced Learning (scarcity only). */
      const totalNeeded = MAX_ROUND_SORTABLES;

      const getExactBucket = (tier, trait, pool = domainItems) =>
        pool.filter(w => w.trait === trait && getTier(appState.scores[w.id] ?? 0) === tier);

      /** Learning words not yet taught as anchor/sprint — preferred for column anchors. */
      const getUnintroducedLearning = (trait, pool = domainItems) =>
        getExactBucket('learning', trait, pool).filter(w => !isIntroduced(w.id));

      /** Learning words already taught — only these may appear as Learning sortables. */
      const getIntroducedLearning = (trait, pool = domainItems) =>
        getExactBucket('learning', trait, pool).filter(w => isIntroduced(w.id));

      /** In Case sort, exclude bare verbs whenever Two-way (`Zwei`) is an active column. */
      const roundPoolFor = (pool, pairTraits) =>
        appState.domain === 'case' && pairTraits.includes('Zwei')
          ? pool.filter((w) => w && w.pos !== 'verb')
          : pool;

      const validCasePairs =
        appState.domain === 'case' ? caseValidTraitPairs(fullDomainPool) : null;
      if (validCasePairs && !validCasePairs.length) return null;

      /**
       * Anchor pool: prefer unintroduced Learning, then any Learning, then Learned.
       * Fall back to the full pack pool so a column isn't empty when the Learning
       * working-set cap left that trait out of domainItems.
       */
      const getAnchorPool = (trait, dealPool = domainItems, fullPool = fullDomainPool) => {
        const fromPool = (pool) => {
          const fresh = getUnintroducedLearning(trait, pool);
          if (fresh.length > 0) return fresh;
          const learning = getExactBucket('learning', trait, pool);
          if (learning.length > 0) return learning;
          const learned = getExactBucket('learned', trait, pool);
          if (learned.length > 0) return learned;
          const mastered = getExactBucket('mastered', trait, pool);
          if (mastered.length > 0) return mastered;
          return pool.filter((w) => w.trait === trait);
        };
        const deal = fromPool(dealPool);
        if (deal.length > 0) return deal;
        return fromPool(fullPool);
      };

      /**
       * Sortable pools never include unintroduced Learning words (except emergency fill).
       * Fill phases: learned (falls through to mastered) → mastered → introduced learning.
       */
      const getSortablePool = (tier, trait, pool = domainItems) => {
        if (tier === 'learning') {
          return getIntroducedLearning(trait, pool);
        }
        if (tier === 'learned') {
          const learned = getExactBucket('learned', trait, pool);
          if (learned.length > 0) return learned;
          return getExactBucket('mastered', trait, pool);
        }
        return getExactBucket('mastered', trait, pool);
      };

      /** How many non-anchor sortables a trait can still supply (preferred tiers). */
      const sortableSupply = (trait, excludeIds = new Set(), pool = domainItems) => {
        const pools = [
          ...getExactBucket('learned', trait, pool),
          ...getExactBucket('mastered', trait, pool),
          ...getIntroducedLearning(trait, pool),
        ];
        const seen = new Set();
        let n = 0;
        for (const w of pools) {
          if (!w || excludeIds.has(w.id) || seen.has(w.id)) continue;
          seen.add(w.id);
          n += 1;
        }
        return n;
      };

      const pushSortable = (sortableWords, usedIds, w) => {
        if (!w || usedIds.has(w.id)) return;
        usedIds.add(w.id);
        sortableWords.push({
          ...w,
          displayTier: getTier(appState.scores[w.id] ?? 0),
          assignedSide: null,
          isCorrect: null,
          movedFromSide: null
        });
      };

      /**
       * Last resort so rounds never ship with an empty sort queue (common early in
       * Plurals when almost everything is still cold Learning).
       */
      const emergencyFillSortables = (sortableWords, usedIds, pairTraits, pool = domainItems) => {
        const [leftTrait, rightTrait] = pairTraits;
        const cold = pool.filter(
          (w) =>
            w &&
            (w.trait === leftTrait || w.trait === rightTrait) &&
            !usedIds.has(w.id)
        );
        for (const w of shuffleArray(cold)) {
          if (sortableWords.length >= totalNeeded) break;
          pushSortable(sortableWords, usedIds, w);
        }
      };

      let bestRound = null;
      let isUnique = false;

      // Try up to 25 attempts to avoid repeating exact word sets
      for (let attempt = 0; attempt < 25; attempt++) {
        let pairTraits;
        if (validCasePairs) {
          const pairFresh = (p) => {
            const rp = roundPoolFor(domainItems, p);
            return p.some((t) => getUnintroducedLearning(t, rp).length > 0);
          };
          const pairSupply = (p) => {
            const rp = roundPoolFor(domainItems, p);
            return sortableSupply(p[0], new Set(), rp) + sortableSupply(p[1], new Set(), rp);
          };
          if (focusWord && traits.includes(focusWord.trait)) {
            const matching = validCasePairs.filter(
              (p) =>
                p.includes(focusWord.trait) &&
                (focusWord.pos !== 'verb' || !p.includes('Zwei')),
            );
            const pool = matching.length ? matching : validCasePairs;
            const ranked = shuffleArray(pool).sort((a, b) => pairSupply(b) - pairSupply(a));
            pairTraits = shuffleArray(ranked[0]);
          } else {
            const withFreshAndSupply = validCasePairs.filter((p) => pairFresh(p) && pairSupply(p) > 0);
            const withSupply = validCasePairs.filter((p) => pairSupply(p) > 0);
            const bucket = withFreshAndSupply.length
              ? withFreshAndSupply
              : withSupply.length
                ? withSupply
                : validCasePairs;
            pairTraits = shuffleArray(bucket[Math.floor(Math.random() * bucket.length)]);
          }
        } else if (focusWord && traits.includes(focusWord.trait)) {
          // Prefer a partner trait that can still supply sortables.
          const others = shuffleArray(traits.filter((t) => t !== focusWord.trait));
          const withSupply = others.find((t) => sortableSupply(t) > 0);
          const other = withSupply || others[0] || traits.find((t) => t !== focusWord.trait);
          pairTraits = shuffleArray([focusWord.trait, other]);
        } else {
          // Prefer traits that still have unintroduced Learning (anchors), but
          // require the *pair* to have some sortable supply after teaching.
          const traitsWithFresh = traits.filter((t) => getUnintroducedLearning(t).length > 0);
          const traitsWithLearning = traits.filter((t) => getExactBucket('learning', t).length > 0);
          const traitsWithSortables = traits.filter((t) => sortableSupply(t) > 0);

          const pickPair = (preferred) => {
            const pool = preferred.length ? preferred : traits;
            const ranked = shuffleArray(pool).sort(
              (a, b) => sortableSupply(b) - sortableSupply(a)
            );
            if (ranked.length >= 2) {
              // Keep at least one preferred/fresh trait when possible; pair with supply.
              const first = ranked[0];
              const partner =
                ranked.slice(1).find((t) => sortableSupply(t) > 0) ||
                shuffleArray(traits.filter((t) => t !== first)).sort(
                  (a, b) => sortableSupply(b) - sortableSupply(a)
                )[0] ||
                ranked[1];
              return shuffleArray([first, partner]);
            }
            if (ranked.length === 1) {
              const other =
                shuffleArray(traits.filter((t) => t !== ranked[0])).sort(
                  (a, b) => sortableSupply(b) - sortableSupply(a)
                )[0] || traits.find((t) => t !== ranked[0]);
              return shuffleArray([ranked[0], other]);
            }
            return shuffleArray(traits).slice(0, 2);
          };

          if (traitsWithFresh.length >= 1 && traitsWithSortables.length >= 1) {
            // Bias toward fresh anchors, but ensure sortable supply in the pair.
            const fresh = shuffleArray(traitsWithFresh);
            const first = fresh[0];
            const partner =
              shuffleArray(
                traitsWithSortables.filter((t) => t !== first)
              )[0] ||
              shuffleArray(traits.filter((t) => t !== first))[0];
            pairTraits = shuffleArray([first, partner]);
          } else if (traitsWithSortables.length >= 2) {
            pairTraits = pickPair(traitsWithSortables);
          } else if (traitsWithLearning.length >= 1) {
            pairTraits = pickPair(traitsWithLearning);
          } else {
            pairTraits = pickPair(traits);
          }
        }

        const [leftTrait, rightTrait] = pairTraits;
        const roundDomain = roundPoolFor(domainItems, pairTraits);
        const roundFull = roundPoolFor(fullDomainPool, pairTraits);
        const usedIds = new Set();
        // Keep the focus word as a sortable drill target, not an anchor.
        if (focusWord) usedIds.add(focusWord.id);

        const leftAnchor = pickForSortMode(getAnchorPool(leftTrait, roundDomain, roundFull), usedIds, { forAnchor: true });
        if (leftAnchor) usedIds.add(leftAnchor.id);

        const rightAnchor = pickForSortMode(getAnchorPool(rightTrait, roundDomain, roundFull), usedIds, { forAnchor: true });
        if (rightAnchor) usedIds.add(rightAnchor.id);

        // Don't ship a round with a blank column when that case still exists in the packs.
        const traitAvailable = (trait) =>
          roundDomain.some((w) => w.trait === trait) || roundFull.some((w) => w.trait === trait);
        if (
          (traitAvailable(leftTrait) && !leftAnchor) ||
          (traitAvailable(rightTrait) && !rightAnchor)
        ) {
          continue;
        }

        // Focus was reserved — allow it into sortables now.
        if (focusWord) usedIds.delete(focusWord.id);

        const sortableWords = [];
        const traitOk = (w) =>
          w &&
          (w.trait === leftTrait || w.trait === rightTrait) &&
          !(appState.domain === 'case' && pairTraits.includes('Zwei') && w.pos === 'verb');

        if (focusWord && traitOk(focusWord)) {
          pushSortable(sortableWords, usedIds, focusWord);
        }
        relatedIds.forEach((rid) => {
          if (sortableWords.length >= totalNeeded) return;
          const rel = roundDomain.find((w) => w.id === rid);
          if (traitOk(rel)) pushSortable(sortableWords, usedIds, rel);
        });

        // Focus mode: seed recent misses into the round before normal fill.
        if (appState.sortMode === 'focus' && !focusWord) {
          const recentMisses = roundDomain
            .filter((w) => traitOk(w) && appState.lastMissAt?.[w.id] && !usedIds.has(w.id))
            .sort((a, b) => (appState.lastMissAt[b.id] || 0) - (appState.lastMissAt[a.id] || 0));
          const missCap = Math.min(3, totalNeeded);
          for (const miss of recentMisses) {
            if (sortableWords.length >= missCap) break;
            // Prefer introduced learning / learned+; allow cold only if needed later.
            const tier = getTier(appState.scores[miss.id] ?? 0);
            if (tier === 'learning' && !isIntroduced(miss.id)) continue;
            pushSortable(sortableWords, usedIds, miss);
          }
        }

        // Prefer Learned, then Mastered; dip into introduced Learning only if still short.
        // Focus mode soft-caps fresh learned fillers when misses already seeded.
        const fillOrder = [
          ...Array(totalNeeded).fill('learned'),
          ...Array(totalNeeded).fill('mastered'),
          ...Array(totalNeeded).fill('learning'),
        ];
        for (const tier of fillOrder) {
          if (sortableWords.length >= totalNeeded) break;
          if (
            appState.sortMode === 'focus' &&
            tier === 'learned' &&
            sortableWords.some((w) => appState.lastMissAt?.[w.id]) &&
            sortableWords.length >= Math.ceil(totalNeeded * 0.5)
          ) {
            // Leave room for mastered/learning miss recycling.
            continue;
          }
          const targetTrait = pairTraits[Math.floor(Math.random() * 2)];
          let w = pickForSortMode(getSortablePool(tier, targetTrait, roundDomain), usedIds);
          if (!w) {
            const altTrait = targetTrait === leftTrait ? rightTrait : leftTrait;
            w = pickForSortMode(getSortablePool(tier, altTrait, roundDomain), usedIds);
          }
          pushSortable(sortableWords, usedIds, w);
        }

        // Never deal a round with nothing to sort (early Plurals / thin Learned).
        if (sortableWords.length === 0) {
          emergencyFillSortables(sortableWords, usedIds, pairTraits, roundDomain);
        }

        // Prefer attempts that actually have sortables; keep searching if empty.
        if (sortableWords.length === 0 && !focusWord) {
          continue;
        }

        const allIds = [leftAnchor?.id, rightAnchor?.id, ...sortableWords.map((w) => w.id)]
          .filter(Boolean)
          .sort();
        const comboKey = allIds.join('|');

        // Keep practice focus near the front of the unsorted queue.
        const orderedItems = focusWord
          ? [
              ...sortableWords.filter((w) => w.id === focusWord.id),
              ...shuffleArray(sortableWords.filter((w) => w.id !== focusWord.id)),
            ]
          : shuffleArray(sortableWords);

        const candidate = {
          leftTrait,
          rightTrait,
          leftAnchor,
          rightAnchor,
          items: orderedItems,
          comboKey,
          practiceFocusId: focusWord?.id || null,
        };

        // Prefer non-empty rounds over empty unique ones.
        if (
          !bestRound ||
          (orderedItems.length > 0 && bestRound.items.length === 0) ||
          (orderedItems.length > 0 && !seenSet.has(comboKey) && seenSet.has(bestRound.comboKey))
        ) {
          bestRound = candidate;
        }

        // Practice rounds always accept the first build (forced set).
        if (focusWord) {
          bestRound = candidate;
          isUnique = !seenSet.has(comboKey);
          break;
        }

        if (orderedItems.length > 0 && !seenSet.has(comboKey)) {
          bestRound = candidate;
          isUnique = true;
          break;
        }

        if (!bestRound) bestRound = candidate;
      }

      if (bestRound && !seenSet.has(bestRound.comboKey)) {
        appState.seenCombinations.push(bestRound.comboKey);
        if (appState.seenCombinations.length > 400) {
          appState.seenCombinations.shift();
        }
        saveState();
      }

      const statusEl = document.getElementById('combo-pool-status');
      if (statusEl) {
        if (focusWord) {
          statusEl.textContent = `Practice · ${focusWord.word}`;
        } else {
          statusEl.textContent = isUnique
            ? `${packLabel} · Unique`
            : `${packLabel} · Recycled`;
        }
      }

      return bestRound;
    }

    function practiceWordFromBank(wordId) {
      const wordObj = VOCAB_DATA.find(w => w.id === wordId);
      if (!wordObj || wordObj.domain !== appState.domain) return;

      const packSet = getSelectedPackSet(appState.domain);
      if (!wordMatchesSelectedPacks(wordObj, packSet)) {
        const addId = wordPackIds(wordObj)[0];
        if (addId != null) packSet.add(addId);
        appState.selectedPacks[appState.domain] = normalizeSelectedPackList([...packSet]);
        if (addId != null) rememberSetupPack(appState.domain, addId);
      }

      // Sortables require introduced Learning words — teach it now.
      markIntroduced(wordObj.id);
      const relatedIds = pickRelatedPracticeIds(wordObj);
      relatedIds.forEach(id => markIntroduced(id));

      practiceFocus = { focusId: wordObj.id, relatedIds };
      saveState();

      if (elBankModal) elBankModal.classList.add('hidden');
      bankOpenId = null;
      stopSpeech();

      initAudio();
      if (appState.speechEnabled) warmPiperVoice();

      if (activeScreen !== 'game') {
        resetSessionStats();
        ensureSessionStats();
        showScreen('game');
      } else {
        ensureSessionStats();
        startNewRound();
      }
    }

    // =========================================================================
    // 4B. BOOTSTRAP SPRINT ENGINE (RAPID COLD-START TIER SEEDING)
    // =========================================================================
    const elSprintScreen = document.getElementById('sprint-screen');
    const elMeaningScreen = document.getElementById('meaning-screen');
    let sprintState = null;

    function startBootstrapSprint(customQueue = null) {
      const domain = appState.domain;
      const pool = getActiveWorkingPool(domain);

      let queue;
      if (Array.isArray(customQueue) && customQueue.length > 0) {
        queue = customQueue;
      } else {
        const unlearnedInSelection = shuffleArray(pool.filter(w => (appState.scores[w.id] ?? 0) < 3));
        queue = unlearnedInSelection.length > 0 ? unlearnedInSelection : shuffleArray(pool);
      }

      sprintState = {
        queue,
        index: 0,
        seededCount: 0,
        locked: false
      };

      showScreen('sprint');
      renderSprintCard();
    }

    /** Short Sprint of unintroduced Learning words when the active set runs thin. */
    function startAutoMiniSprint() {
      const domain = appState.domain;
      const pool = getActiveWorkingPool(domain);
      const workingSetIds = selectLearningWorkingSetIds(
        pool,
        (id) => appState.scores[id] ?? 0,
        LEARNING_WORKING_SET_CAP
      );
      if (!shouldAutoMiniSprint({
        pool,
        getSortScore: (id) => appState.scores[id] ?? 0,
        isIntroduced,
        workingSetIds,
      })) {
        return false;
      }
      const unintroduced = pool.filter(
        (w) =>
          workingSetIds.has(w.id) &&
          !isIntroduced(w.id) &&
          (appState.scores[w.id] ?? 0) < 3
      );
      if (unintroduced.length === 0) return false;
      // Prefer ascending pack/id for deterministic topic variety.
      unintroduced.sort(
        (a, b) => (a.level - b.level) || String(a.id).localeCompare(String(b.id))
      );
      startBootstrapSprint(unintroduced.slice(0, 6));
      return true;
    }

    function renderSprintCard() {
      if (!sprintState || sprintState.index >= sprintState.queue.length) {
        showScreen('game');
        return;
      }

      const wordObj = sprintState.queue[sprintState.index];
      const cardEl = document.getElementById('sprint-card');
      cardEl.className = 'wm-surface w-full max-w-[320px] rounded-3xl border-2 p-6 text-center space-y-2 transition-all';
      cardEl.style.borderColor = 'var(--line-strong)';
      cardEl.style.color = 'var(--ink)';

      document.getElementById('sprint-counter').textContent = `${sprintState.index + 1} / ${sprintState.queue.length}`;
      // Case / two-way pack titles encode the answer (e.g. "Dative verbs", "OFUDGE").
      // Keep a neutral domain label so the sprint choice stays a real question.
      const sprintTagEl = document.getElementById('sprint-level-tag');
      if (sprintTagEl) {
        if (appState.domain === 'case') {
          sprintTagEl.textContent = DOMAIN_CONFIG.case.label;
        } else {
          sprintTagEl.textContent =
            (LEVEL_DEFINITIONS[appState.domain] || []).find((l) => l.id === wordObj.level)?.title ||
            `Pack ${wordObj.level}`;
        }
      }
      const sprintWordEl = document.getElementById('sprint-word');
      if (sprintWordEl) {
        // Reset prior marquee wrapper so a fresh measure runs on this lemma.
        sprintWordEl.textContent = formatDisplayWord(wordObj);
        sprintWordEl.classList.add('wm-word-scroll');
        scheduleWordScroll(sprintWordEl);
      }

      // Speak after paint so Safari isn't wedged mid-navigation.
      const spoken = wordObj;
      requestAnimationFrame(() => {
        setTimeout(() => {
          if (!sprintState || sprintState.queue[sprintState.index] !== spoken) return;
          speakGermanWord(spoken, false);
        }, 0);
      });

      const fb = document.getElementById('sprint-feedback-line');
      fb.textContent = '—';
      fb.className = 'h-5 text-xs font-bold text-transparent transition-colors';
      fb.style.color = '';

      // Bare case verbs are never Two-way (`Zwei`) — hide that button on verb cards.
      const traits =
        appState.domain === 'case' && wordObj.pos === 'verb'
          ? DOMAIN_CONFIG.case.traits.filter((t) => t !== 'Zwei')
          : DOMAIN_CONFIG[appState.domain].traits;
      const btnContainer = document.getElementById('sprint-buttons');
      btnContainer.className =
        traits.length <= 2
          ? 'grid grid-cols-2 gap-2.5'
          : traits.length === 3
            ? 'grid grid-cols-3 gap-2'
            : 'grid grid-cols-3 gap-2';

      btnContainer.innerHTML = traits.map(trait => {
        const st = TRAIT_STYLES[trait];
        return `
          <button type="button" data-sprint-trait="${trait}" class="py-3.5 px-2 rounded-2xl border-2 ${st.headerBg} active:scale-95 transition flex flex-col items-center justify-center shadow-xs">
            <span class="px-2 py-0.5 rounded-md text-xs font-extrabold ${st.badgeBg}">${trait}</span>
            <span class="text-[11px] font-bold ${st.titleText} mt-1">${st.subLabel}</span>
          </button>
        `;
      }).join('');

      btnContainer.querySelectorAll('[data-sprint-trait]').forEach(btn => {
        btn.addEventListener('click', () => handleSprintChoice(btn.dataset.sprintTrait));
      });
      kbChoiceIndex = 0;
      syncKbChoiceFocus(btnContainer);
    }

    function handleSprintChoice(chosenTrait) {
      if (!sprintState || sprintState.locked) return;
      sprintState.locked = true;
      initAudio();

      const wordObj = sprintState.queue[sprintState.index];
      const isDontKnow = chosenTrait === null;
      const isRight = !isDontKnow && chosenTrait === wordObj.trait;
      const st = TRAIT_STYLES[wordObj.trait];
      const cardEl = document.getElementById('sprint-card');
      const fb = document.getElementById('sprint-feedback-line');
      const sprintPrev = appState.scores[wordObj.id] ?? 0;

      if (isRight) {
        const prev = sprintPrev;
        appState.scores[wordObj.id] = Math.min(MAX_SCORE, Math.max(3, prev + 3));
        sprintState.seededCount++;
        playSound('correct');
        cardEl.className = `w-full max-w-[320px] rounded-3xl border-2 ${st.cardRevealBg} p-6 text-center space-y-2 transition-all`;
        cardEl.style.borderColor = '';
        fb.textContent = `✓ ${wordObj.trait} ${formatDisplayWord(wordObj)} → Learned`;
        fb.className = `h-5 text-xs font-extrabold ${st.titleText}`;
      } else if (isDontKnow) {
        appState.scores[wordObj.id] = 0;
        playSound('sort');
        cardEl.className = `w-full max-w-[320px] rounded-3xl border-2 ${st.cardRevealBg} p-6 text-center space-y-2 transition-all`;
        cardEl.style.borderColor = '';
        fb.textContent = `${wordObj.trait} ${formatDisplayWord(wordObj)} → Learning`;
        fb.className = `h-5 text-xs font-extrabold ${st.titleText}`;
      } else {
        appState.scores[wordObj.id] = 0;
        playSound('wrong');
        cardEl.className = `w-full max-w-[320px] rounded-3xl border-2 ${st.cardRevealBg} p-6 text-center space-y-2 transition-all`;
        cardEl.style.borderColor = '';
        fb.textContent = `✗ ${wordObj.trait} ${formatDisplayWord(wordObj)} → Anchor`;
        fb.className = 'h-5 text-xs font-extrabold';
        fb.style.color = 'var(--bad)';
      }

      noteSessionSkillDelta('sort', wordObj.id, sprintPrev, appState.scores[wordObj.id] ?? 0);
      // Sprint always reveals the correct trait — safe to sort later.
      markIntroduced(wordObj.id);
      syncNoteCurrentScore(wordObj.id, 'sort');

      autoAdvanceGraduatedPacks(appState.domain);
      saveState();
      updateHeaderAndLegend();

      const run = sprintState;
      const isWrong = !isRight && !isDontKnow;
      const delayMs = isWrong ? 1950 : 650;

      setTimeout(() => {
        if (sprintState !== run) return;
        sprintState.index++;
        sprintState.locked = false;
        renderSprintCard();
      }, delayMs);
    }

    // =========================================================================
    // 4b. MEANING MODE (SEPARATE SCORE LANE)
    // =========================================================================
    function getMeaningScore(wordId) {
      return appState.meaningScores[meaningCanonId(wordId)] ?? 0;
    }

    function skillScoreMap(skill) {
      if (skill === 'pluralRecognize') return appState.pluralRecognizeScores;
      if (skill === 'pluralProduce') return appState.pluralProduceScores;
      if (skill === 'picture') return appState.pictureScores;
      if (skill === 'sort') return appState.scores;
      if (skill === 'meaningType') return appState.meaningTypeScores;
      return appState.meaningScores;
    }

    function getSkillScore(wordId, skill) {
      const map = skillScoreMap(skill);
      if (!map || typeof map !== 'object') return 0;
      return map[skillScoreId(wordId, skill)] ?? 0;
    }

    function skillForMeaningCard(card = meaningState?.card) {
      if (card?.mode === 'plural-gloss') return 'pluralRecognize';
      if (card?.mode === 'plural') return 'pluralProduce';
      if (card?.direction === 'en-de') return 'meaningType';
      return 'meaning';
    }

    function getMeaningLevelStats(domain, levelId) {
      const items = meaningLanePackWords(domain, levelId);
      return skillPackStats(items, (id) => meaningLaneScore(id));
    }

    function meaningPickWeight(word) {
      const domain = appState.domain;
      const getScore = (id) => meaningLaneScore(id);
      return meaningDealWeight(word, {
        sortMode: appState.sortMode,
        getScore,
        getLevelStats: (levelId) => getMeaningLevelStats(domain, levelId),
        roundsPlayed: appState.roundsPlayed ?? 0,
        lastMissRound: appState.meaningLastMissRound,
        lastMissAt: appState.meaningLastMissAt,
        lastSeenAt: appState.meaningLastSeenAt,
        selectedPackIds: numericSelectedPackIds(domain),
        isPackMostlyMastered: (packId) => isMeaningPackMostlyMastered(domain, packId),
      });
    }

    function buildMeaningQueue(domain) {
      const pool = getMeaningDealPool(domain);
      if (pool.length === 0) return [];
      const n = Math.min(MEANING_SESSION_LENGTH, pool.length);
      if (appState.sortMode === 'low') {
        return orderByLowestScore(pool, (id) => meaningLowOrderScore(id)).slice(0, n);
      }
      // Mix first-look bootstrap with steady MC/type so calibration happens
      // throughout the session (not front-loaded).
      const remaining = pool.map((w) => ({
        w,
        weight: Math.max(0.05, meaningPickWeight(w))
      }));
      const picked = [];
      while (picked.length < n && remaining.length > 0) {
        const total = remaining.reduce((s, row) => s + row.weight, 0);
        let r = Math.random() * total;
        let idx = remaining.length - 1;
        for (let i = 0; i < remaining.length; i++) {
          r -= remaining[i].weight;
          if (r <= 0) {
            idx = i;
            break;
          }
        }
        picked.push(remaining[idx].w);
        remaining.splice(idx, 1);
      }
      return picked;
    }

    function isMeaningBootstrapped(wordId) {
      if (!wordId) return false;
      const scoreId = meaningCanonId(wordId);
      if (appState.meaningBootstrapped?.[scoreId]) return true;
      // Learned+ implies first-look already happened.
      return getMeaningScore(scoreId) >= 3;
    }

    function markMeaningBootstrapped(wordId) {
      if (!wordId) return;
      if (!appState.meaningBootstrapped || typeof appState.meaningBootstrapped !== 'object') {
        appState.meaningBootstrapped = {};
      }
      appState.meaningBootstrapped[meaningCanonId(wordId)] = true;
    }

    function startMeaningSession() {
      resetSessionStats();
      ensureSessionStats().mode = 'meaning';
      const queue = buildMeaningQueue(appState.domain);
      meaningState = {
        queue,
        index: 0,
        locked: false,
        card: null,
        served: 0,
        pluralGateCount: 0,
      };
      showScreen('meaning');
      renderMeaningCard();
      try {
        initAudio();
      } catch (_) { /* ignore */ }
      if (appState.speechEnabled) warmPiperVoice();
    }

    /** Material Icons "group" — Apache License 2.0 — Copyright Google LLC */
    const MEANING_PLURAL_SVG =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>';

    function hideMeaningAnswerPanel() {
      const panel = document.getElementById('meaning-answer-panel');
      if (panel) {
        panel.classList.add('hidden');
        panel.classList.remove('has-answer-revealed');
        panel.removeAttribute('title');
      }
      const strip = document.getElementById('meaning-user-strip');
      if (strip) {
        strip.classList.remove('is-shown', 'is-visible', 'is-arrive-mc', 'is-arrive-type');
      }
      const userText = document.getElementById('meaning-user-text');
      if (userText) {
        userText.textContent = '';
        userText.classList.remove('is-overflowing');
      }
      const reasonEl = document.getElementById('meaning-user-reason');
      if (reasonEl) {
        reasonEl.textContent = '';
        reasonEl.classList.add('hidden');
      }
      const answerKey = document.getElementById('meaning-answer-key');
      answerKey?.classList.remove('is-ok');
      const answerLine = document.getElementById('meaning-answer-line');
      if (answerLine) answerLine.innerHTML = '';
      document.getElementById('meaning-citation')?.classList.add('hidden');
      clearDictKaraoke('meaning-answer-karaoke');
    }

    function hideMeaningActionPanels() {
      hideMeaningAnswerPanel();
      document.getElementById('meaning-mc-actions')?.classList.add('hidden');
      document.getElementById('meaning-type-actions')?.classList.add('hidden');
      document.getElementById('meaning-rate-actions')?.classList.add('hidden');
      document.getElementById('meaning-gotit-actions')?.classList.add('hidden');
      document.getElementById('meaning-override-actions')?.classList.add('hidden');
      document.getElementById('meaning-alias-confirm')?.classList.add('hidden');
      document.getElementById('meaning-article-hint')?.classList.add('hidden');
      const mc = document.getElementById('meaning-mc-actions');
      if (mc) mc.innerHTML = '';
      const input = document.getElementById('meaning-type-input');
      if (input) {
        input.value = '';
        input.disabled = false;
      }
    }

    function meaningAcceptSetFor(wordObj, direction, { enPlural = false } = {}) {
      const set =
        direction === 'de-en'
          ? enPlural
            ? getPluralMeaningAcceptSet(wordObj)
            : getMeaningAcceptSet(wordObj)
          : getLemmaAcceptSet(wordObj);
      const extras = appState.meaningUserAliases?.[wordObj.id];
      if (Array.isArray(extras)) {
        for (const a of extras) {
          const n = normalizeMeaningAnswer(a);
          if (n) set.add(n);
        }
      }
      return set;
    }

    function buildPluralGlossMcOptionsFor(wordObj) {
      const domain = wordObj?.domain || appState.domain;
      const packSet = getSelectedPackSet(domain);
      const domainPool = VOCAB_DATA.filter(
        (w) => w.domain === domain && !w.rootOnly && wordPackIds(w).length
      );
      // Extra distractors: one slot is often the singular trap of the target.
      const distractors = pickMeaningDistractors(wordObj, domainPool, {
        direction: 'de-en',
        preferPackIds: packSet,
        count: 4,
      });
      return buildPluralGlossMcOptions(wordObj, distractors);
    }

    function rememberMeaningAlias(wordId, raw) {
      const n = normalizeMeaningAnswer(raw);
      if (!n || !wordId) return;
      if (!appState.meaningUserAliases || typeof appState.meaningUserAliases !== 'object') {
        appState.meaningUserAliases = {};
      }
      const list = Array.isArray(appState.meaningUserAliases[wordId])
        ? appState.meaningUserAliases[wordId]
        : [];
      if (!list.some((x) => normalizeMeaningAnswer(x) === n)) {
        list.push(String(raw || '').trim());
        appState.meaningUserAliases[wordId] = list;
        wort2Sync?.noteAlias?.(wordId, list[list.length - 1]);
      }
    }

    /** Keep Meaning running: refill queue instead of bouncing to setup. */
    function refillMeaningQueueOrStay() {
      if (!meaningState) return false;
      const next = buildMeaningQueue(appState.domain);
      if (!next.length) return false;
      meaningState.queue = next;
      meaningState.index = 0;
      return true;
    }

    function buildMeaningMcOptionsFor(wordObj, direction) {
      const domain = wordObj?.domain || appState.domain;
      const packSet = getSelectedPackSet(domain);
      const domainPool = VOCAB_DATA.filter(
        (w) => w.domain === domain && !w.rootOnly && wordPackIds(w).length
      );
      const typeScore = getSkillScore(wordObj.id, 'meaningType');
      const articleTrap =
        direction === 'en-de' && meaningArticleTrapEligible(wordObj, typeScore);
      const distractors = pickMeaningDistractors(wordObj, domainPool, {
        direction,
        preferPackIds: packSet,
        count: articleTrap ? 2 : 3
      });
      return buildMeaningMcOptions(wordObj, distractors, direction, { articleTrap });
    }

    /** Fill pluralForm/stem/ending from lexicon if the vocab row omitted them. */
    function ensureWordPluralFields(wordObj) {
      if (!wordObj || String(wordObj.pluralForm || '').trim()) return wordObj;
      const fromLex = resolvePluralForLemma(wordObj.word);
      if (fromLex?.form) {
        wordObj.pluralForm = fromLex.form;
        wordObj.pluralStem = fromLex.stem;
        wordObj.pluralEnding = fromLex.ending;
        wordObj.hasUmlaut = !!fromLex.umlaut;
        return wordObj;
      }
      const entry = dictEntryForWord(wordObj);
      const g = entry?.grammar?.plural;
      if (g?.form) {
        wordObj.pluralForm = g.form;
        wordObj.pluralStem = g.stem;
        wordObj.pluralEnding = g.ending;
        wordObj.hasUmlaut = !!g.umlaut;
      }
      return wordObj;
    }

    function buildMeaningCardModel(wordObj) {
      const score = getMeaningScore(wordObj.id);
      const tier = getTier(score);
      ensureWordPluralFields(wordObj);
      const canOffer = canOfferPluralMeaningCard(wordObj);
      const bootstrapped = isMeaningBootstrapped(wordObj.id);
      // Plural cards wait until Read is Learned, then follow the plural skill score.
      let pluralSlot = null;
      const focus = meaningFocus();
      if (canOffer && meaningState && score >= 3) {
        meaningState.pluralGateCount = (meaningState.pluralGateCount || 0) + 1;
        const recognize = getSkillScore(wordObj.id, 'pluralRecognize');
        const produce = getSkillScore(wordObj.id, 'pluralProduce');
        const pluralScore =
          recognize < 3 ? recognize : produce < 6 ? Math.max(3, Math.min(5, produce)) : produce;
        pluralSlot = pickPluralMeaningSlot({
          score: pluralScore,
          bootstrapped: true,
          canOffer,
          pluralGateCount: meaningState.pluralGateCount,
        });
        if (focus === 'read' && pluralSlot?.mode === 'plural') pluralSlot = null;
        if (focus === 'type' && pluralSlot?.mode === 'plural-gloss') pluralSlot = null;
      }
      try {
        document.documentElement.dataset.meaningPluralEligible = canOffer ? '1' : '0';
        document.documentElement.dataset.meaningPluralScore = String(score);
        document.documentElement.dataset.meaningPluralWord = String(wordObj?.word || '');
        document.documentElement.dataset.meaningPluralForm = String(wordObj?.pluralForm || '');
        document.documentElement.dataset.meaningPluralSlot = pluralSlot?.mode || '0';
      } catch (_) { /* ignore */ }

      if (pluralSlot?.mode === 'plural-gloss' && canOfferEnglishPluralGloss(wordObj)) {
        const format = pluralSlot.format;
        const glossPlural = mcMeaningPluralGloss(wordObj);
        const options = format === 'mc' ? buildPluralGlossMcOptionsFor(wordObj) : null;
        if (format !== 'mc' || (options && options.length >= 2)) {
          const citationCard = buildDictionaryCard(wordObj, { full: true, revealAnswer: true });
          const fullGloss = String(wordObj.meaning || '').trim();
          try {
            document.documentElement.dataset.meaningPlural = 'gloss';
          } catch (_) { /* ignore */ }
          return {
            wordObj,
            score,
            tier,
            mode: 'plural-gloss',
            format,
            direction: 'de-en',
            inverted: false,
            prompt: formatNominativePlural(wordObj.pluralForm),
            citation: citationCard.citation,
            gloss: primaryMeaningGloss(wordObj),
            fullGloss,
            glossPlural,
            pluralAnswer: formatNominativePlural(wordObj.pluralForm),
            options,
            awaitingRate: false,
            articleNudgeUsed: false,
            umlautNudgeUsed: false,
            englishGlossNudgeUsed: false,
            allowAliases: true,
          };
        }
      }

      if (pluralSlot?.mode === 'plural') {
        const format = pluralSlot.format;
        const options = format === 'mc' ? buildPluralMeaningMcOptions(wordObj) : null;
        // Need at least correct + one foil; otherwise fall through to gloss.
        if (format !== 'mc' || (options && options.length >= 2)) {
          const citationCard = buildDictionaryCard(wordObj, { full: true, revealAnswer: true });
          try {
            document.documentElement.dataset.meaningPlural = 'produce';
          } catch (_) { /* ignore */ }
          return {
            wordObj,
            score,
            tier,
            mode: 'plural',
            format,
            direction: 'de-en',
            inverted: false,
            prompt: formatGermanLemmaWithArticle(wordObj),
            citation: citationCard.citation,
            gloss: primaryMeaningGloss(wordObj),
            fullGloss: String(wordObj.meaning || '').trim(),
            pluralAnswer: formatNominativePlural(wordObj.pluralForm),
            options,
            awaitingRate: false,
            articleNudgeUsed: false,
            umlautNudgeUsed: false,
            englishGlossNudgeUsed: false,
            allowAliases: false,
          };
        }
      }
      try {
        document.documentElement.dataset.meaningPlural = '0';
      } catch (_) { /* ignore */ }

      // First Read look: bootstrap MC + self-rate. Later cards follow the skill on the card.
      const typeScore = getSkillScore(wordObj.id, 'meaningType');
      let format = 'mc';
      let inverted = false;
      if (focus === 'type') {
        inverted = true;
        format = getTier(typeScore) === 'mastered' ? 'type' : 'mc';
      } else if (focus === 'read') {
        if (!bootstrapped && score < 3) format = 'bootstrap';
        else if (tier === 'mastered') format = 'type';
      } else if (!bootstrapped && score < 3) {
        format = 'bootstrap';
      } else {
        if (appState.sortMode === 'low' && typeScore !== score) {
          inverted = typeScore < score;
        } else {
          inverted = Math.random() < meaningInvertChance(score);
        }
        const skillScore = inverted ? typeScore : score;
        format = getTier(skillScore) === 'mastered' ? 'type' : 'mc';
      }
      const direction = inverted ? 'en-de' : 'de-en';

      let options = null;
      if (format === 'bootstrap' || format === 'mc') {
        // Bootstrap always DE→EN (no invert) so the rating is about knowing the gloss.
        const dir = format === 'bootstrap' ? 'de-en' : direction;
        options = buildMeaningMcOptionsFor(wordObj, dir);
      }

      const effectiveDirection = format === 'bootstrap' ? 'de-en' : direction;
      const fullGloss = String(wordObj.meaning || '').trim();
      // EN→DE: show every slash gloss for clarity (not just the primary).
      const prompt =
        effectiveDirection === 'de-en'
          ? formatGermanLemmaWithArticle(wordObj)
          : fullGloss || primaryMeaningGloss(wordObj);
      const citationCard = buildDictionaryCard(wordObj, { full: true, revealAnswer: true });

      return {
        wordObj,
        score,
        tier,
        mode: 'gloss',
        format,
        direction: effectiveDirection,
        inverted: format === 'bootstrap' ? false : inverted,
        prompt,
        citation: citationCard.citation,
        gloss: primaryMeaningGloss(wordObj),
        fullGloss,
        options,
        awaitingRate: false,
        articleNudgeUsed: false,
        umlautNudgeUsed: false,
        allowAliases: true,
      };
    }

    /** die + plural form. Question cues stay plain; answer keys may mark mutated umlauts. */
    function formatMeaningPluralHtml(wordObj, { highlightUmlaut = false } = {}) {
      const form = String(wordObj?.pluralForm || '').trim();
      if (!form) return '';
      const inner = highlightUmlaut
        ? highlightUmlautMutations(wordObj?.word, form)
        : escapeBankHtml(form);
      const nounHtml = genderColoredNounHtml(wordObj, inner);
      return `<span class="wm-gender-article-text">die</span>\u00a0${nounHtml}`;
    }

    /** Plural MC label: uncolored die + gender-colored form. */
    function formatPluralMcLabelHtml(wordObj, label) {
      const raw = String(label || '').trim();
      const m = raw.match(/^(die)\s+(.+)$/i);
      if (!m) return escapeBankHtml(raw);
      return `<span class="wm-gender-article-text">die</span>\u00a0${genderColoredNounHtml(wordObj, escapeBankHtml(m[2]))}`;
    }

    function renderMeaningMcButtons(card) {
      const mcEl = document.getElementById('meaning-mc-actions');
      if (!mcEl) return;
      mcEl.classList.remove('hidden');
      // Production plural MC options carry the plural SVG; recognition options are EN glosses.
      const pluralPrefix =
        card.mode === 'plural'
          ? `<span class="wm-meaning-plural-icon" aria-hidden="true">${MEANING_PLURAL_SVG}</span>`
          : '';
      const optsHtml = (card.options || [])
        .map((opt, i) => {
          const labelHtml =
            card.mode === 'plural'
              ? formatPluralMcLabelHtml(card.wordObj, opt.label)
              : escapeBankHtml(opt.label);
          return `
        <button type="button" data-meaning-opt="${i}">${pluralPrefix}<span class="wm-meaning-mc-label">${labelHtml}</span></button>
      `;
        })
        .join('');
      mcEl.innerHTML =
        optsHtml +
        `<button type="button" class="wm-meaning-dontknow" data-meaning-dontknow="1">Don’t know</button>`;
      mcEl.querySelectorAll('[data-meaning-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.meaningOpt);
          handleMeaningMc(idx);
        });
      });
      mcEl.querySelector('[data-meaning-dontknow]')?.addEventListener('click', () => {
        handleMeaningDontKnow();
      });
      applyMcKeyHints(mcEl);
      // Seed keyboard focus on the first option.
      kbChoiceIndex = 0;
      syncKbChoiceFocus(mcEl);
    }

    const DESKTOP_KEYBOARD_USED_KEY = 'wortmatch_desktop_keyboard_used';
    let desktopKeyboardUsed = false;
    try {
      desktopKeyboardUsed = localStorage.getItem(DESKTOP_KEYBOARD_USED_KEY) === '1';
    } catch (_) {}

    function desktopMcKeyHintsOn() {
      return desktopKeyboardUsed;
    }

    /** Prefix visible Meaning MC buttons with "1 - " … after the first keyboard use. */
    function applyMcKeyHints(container = document.getElementById('meaning-mc-actions')) {
      if (!container) return;
      const on = desktopMcKeyHintsOn();
      [...container.querySelectorAll('button')].forEach((btn, i) => {
        const first = btn.firstElementChild;
        let hint = first?.classList?.contains('wm-mc-keyhint') ? first : null;
        if (!on) {
          hint?.remove();
          return;
        }
        if (!hint) {
          hint = document.createElement('span');
          hint.className = 'wm-mc-keyhint';
          btn.insertBefore(hint, btn.firstChild);
        }
        hint.textContent = `${i + 1} - `;
      });
    }

    function noteDesktopKeyboardUsed() {
      if (desktopKeyboardUsed) return;
      desktopKeyboardUsed = true;
      try {
        localStorage.setItem(DESKTOP_KEYBOARD_USED_KEY, '1');
      } catch (_) {}
      applyMcKeyHints();
    }

    function meaningMcAnswerButtons() {
      const mcEl = document.getElementById('meaning-mc-actions');
      if (!mcEl || mcEl.classList.contains('hidden')) return [];
      if (activeScreen !== 'meaning') return [];
      if (meaningState?.locked) return [];
      if (meaningState?.card?.awaitingNext || meaningState?.card?.awaitingOverride) return [];
      return [...mcEl.querySelectorAll('button')].filter(
        (btn) => !btn.disabled && !btn.classList.contains('hidden'),
      );
    }

    /** Keyboard focus index within the active choice button list (−1 = none). */
    let kbChoiceIndex = -1;

    function visibleChoiceButtons(container) {
      if (!container || container.classList.contains('hidden')) return [];
      return [...container.querySelectorAll('button')].filter(
        (btn) => !btn.disabled && !btn.classList.contains('hidden') && btn.offsetParent !== null
      );
    }

    /** Active MC / rate / override / alias-confirm choice strip for keyboard nav. */
    function activeChoiceContainer() {
      if (activeScreen === 'meaning') {
        const card = meaningState?.card;
        if (!card || meaningState?.locked) return null;
        const aliasEl = document.getElementById('meaning-alias-confirm');
        if (card.awaitingAliasConfirm && aliasEl && !aliasEl.classList.contains('hidden')) {
          return aliasEl;
        }
        const nextEl = document.getElementById('meaning-gotit-actions');
        if (card.awaitingNext && nextEl && !nextEl.classList.contains('hidden')) {
          return nextEl;
        }
        const overrideEl = document.getElementById('meaning-override-actions');
        if (card.awaitingOverride && overrideEl && !overrideEl.classList.contains('hidden')) {
          return overrideEl;
        }
        const rateEl = document.getElementById('meaning-rate-actions');
        if (card.awaitingRate && rateEl && !rateEl.classList.contains('hidden')) {
          return rateEl;
        }
        const mcEl = document.getElementById('meaning-mc-actions');
        if (
          (card.format === 'mc' || card.format === 'bootstrap') &&
          !card.awaitingRate &&
          !card.awaitingOverride &&
          mcEl &&
          !mcEl.classList.contains('hidden')
        ) {
          return mcEl;
        }
        return null;
      }
      if (activeScreen === 'sprint' && sprintState && !sprintState.locked) {
        const el = document.getElementById('sprint-buttons');
        if (el && visibleChoiceButtons(el).length) return el;
      }
      return null;
    }

    function syncKbChoiceFocus(container) {
      const buttons = visibleChoiceButtons(container);
      if (!buttons.length) {
        kbChoiceIndex = -1;
        return;
      }
      if (kbChoiceIndex < 0) kbChoiceIndex = 0;
      if (kbChoiceIndex >= buttons.length) kbChoiceIndex = buttons.length - 1;
      buttons.forEach((btn, i) => {
        btn.classList.toggle('is-kb-focus', i === kbChoiceIndex);
      });
    }

    function moveKbChoiceFocus(delta) {
      const container = activeChoiceContainer();
      if (!container) return false;
      const buttons = visibleChoiceButtons(container);
      if (!buttons.length) return false;
      if (kbChoiceIndex < 0) {
        kbChoiceIndex = delta > 0 ? 0 : buttons.length - 1;
      } else {
        kbChoiceIndex = (kbChoiceIndex + delta + buttons.length) % buttons.length;
      }
      syncKbChoiceFocus(container);
      return true;
    }

    function activateKbChoiceFocus() {
      const container = activeChoiceContainer();
      if (!container) return false;
      const buttons = visibleChoiceButtons(container);
      if (!buttons.length) return false;
      if (kbChoiceIndex < 0 || kbChoiceIndex >= buttons.length) kbChoiceIndex = 0;
      const btn = buttons[kbChoiceIndex];
      if (!btn) return false;
      btn.click();
      return true;
    }

    /** Clear MC choices after answer — gloss lives on the dictionary card below. */
    function clearMeaningMcChoices() {
      const mcEl = document.getElementById('meaning-mc-actions');
      if (!mcEl) return;
      mcEl.innerHTML = '';
      mcEl.classList.add('hidden');
      kbChoiceIndex = -1;
    }

    function renderMeaningCard() {
      if (!meaningState) return;
      if (meaningState.index >= meaningState.queue.length) {
        if (refillMeaningQueueOrStay()) {
          renderMeaningCard();
          return;
        }
        // Empty pool — only then return to setup.
        leavePlayToIntro({ showReport: true });
        meaningState = null;
        return;
      }

      const wordObj = meaningState.queue[meaningState.index];
      const card = buildMeaningCardModel(wordObj);
      meaningState.card = card;
      meaningState.locked = false;

      hideMeaningActionPanels();

      const cardEl = document.getElementById('meaning-card');
      // Hide until prompt / direction / karaoke layout are settled — avoids resize flicker.
      if (cardEl) cardEl.classList.add('is-preparing');

      document.getElementById('meaning-counter').textContent =
        `${(meaningState.served || 0) + 1}`;
      hideMeaningScoreGlyph();

      const promptEl = document.getElementById('meaning-prompt');
      const isPluralProduce = card.mode === 'plural';
      const isPluralGloss = card.mode === 'plural-gloss';
      const isTypeCard = card.format === 'type';
      const isPluralProduceType = isPluralProduce && isTypeCard;
      const typeField = document.getElementById('meaning-type-field');
      const typeLang = document.getElementById('meaning-type-lang');
      const typeLangCode = document.getElementById('meaning-type-lang-code');
      const pluralIcon = document.getElementById('meaning-plural-icon');
      // Type field lang chip: EN | DE | DE+plural SVG (same muted color as the icon).
      if (typeField) {
        typeField.classList.toggle('has-lang-icon', isTypeCard);
        typeField.classList.toggle('has-plural-icon', isPluralProduceType);
      }
      if (typeLang) typeLang.classList.toggle('hidden', !isTypeCard);
      if (typeLangCode) {
        const answerIsEn =
          isTypeCard &&
          !isPluralProduce &&
          (card.direction === 'de-en' || isPluralGloss);
        typeLangCode.textContent = answerIsEn ? 'EN' : 'DE';
      }
      if (pluralIcon) pluralIcon.classList.toggle('hidden', !isPluralProduceType);
      if (promptEl) {
        // Plural→EN: die+plural cue. Produce/DE→EN: singular lemma. EN→DE gloss: EN flag.
        const flagLang =
          card.direction === 'en-de' && !isPluralProduce && !isPluralGloss ? 'en' : 'de';
        let inner;
        if (isPluralGloss) {
          inner = formatMeaningPluralHtml(wordObj, { highlightUmlaut: false }) || escapeBankHtml(card.prompt);
        } else if (card.direction === 'de-en' || isPluralProduce) {
          inner = formatMeaningGermanHtml(wordObj);
        } else {
          inner = escapeBankHtml(card.prompt);
        }
        promptEl.classList.toggle(
          'is-en-gloss',
          card.direction === 'en-de' && !isPluralProduce && !isPluralGloss,
        );
        promptEl.innerHTML = flaggedCueHtml(flagLang, inner);
        // DE cues always use scroll machinery (animate only if overflowing).
        // EN glosses wrap instead of marquee.
        const cueText = promptEl.querySelector('.prompt-lang-text');
        if (cueText) {
          cueText.classList.toggle(
            'wm-word-scroll',
            card.direction === 'de-en' || isPluralProduce || isPluralGloss,
          );
        }
      }
      const directionEl = document.getElementById('meaning-direction');
      if (directionEl) {
        const verb = card.format === 'mc' || card.format === 'bootstrap' ? 'Select' : 'Give';
        if (isPluralProduce) {
          directionEl.innerHTML = `${verb} the <span class="wm-meaning-direction-em">plural</span> German translation`;
        } else if (card.direction === 'en-de' && !isPluralGloss) {
          directionEl.textContent = `${verb} the German translation`;
        } else {
          directionEl.textContent = `${verb} the English translation`;
        }
        directionEl.classList.remove('hidden');
      }
      document.getElementById('meaning-article-hint')?.classList.add('hidden');
      hideMeaningAnswerPanel();

      if (cardEl) {
        cardEl.style.borderColor = 'var(--line-strong)';
        cardEl.dataset.answerRevealed = '0';
        cardEl.dataset.meaningMode = card.mode || 'gloss';
        cardEl.classList.remove('has-answer-revealed');
        cardEl.removeAttribute('title');
      }

      if (card.format === 'bootstrap' || card.format === 'mc') {
        renderMeaningMcButtons(card);
      } else {
        document.getElementById('meaning-type-actions')?.classList.remove('hidden');
        const input = document.getElementById('meaning-type-input');
        if (input) {
          input.value = '';
          input.disabled = false;
          input.placeholder = '';
        }
      }

      // Stop prior cue; mount DE karaoke before unhiding so the card doesn’t grow later.
      stopSpeech();
      clearDictKaraoke('meaning-karaoke');
      const speakDeCue =
        card.direction === 'de-en' || card.mode === 'plural' || card.mode === 'plural-gloss';
      if (speakDeCue) {
        speakMeaningCue(wordObj, { pluralAnswer: card.mode === 'plural-gloss' });
      }

      requestAnimationFrame(() => {
        scheduleWordScroll(cardEl || promptEl);
        cardEl?.classList.remove('is-preparing');
        if (card.format === 'type') {
          const input = document.getElementById('meaning-type-input');
          if (input) {
            try {
              input.focus({ preventScroll: true });
            } catch (_) {
              input.focus();
            }
          }
        }
      });
    }

    function advanceMeaningCard(delayMs = 700) {
      setTimeout(() => {
        if (!meaningState) return;
        meaningState.served = (meaningState.served || 0) + 1;
        meaningState.index += 1;
        meaningState.locked = false;
        renderMeaningCard();
      }, delayMs);
    }

    function trackMeaningSessionResult(wordObj, correct, prevScore, nextScore) {
      const sess = ensureSessionStats();
      sess.mode = 'meaning';
      const prev = typeof prevScore === 'number' ? prevScore : 0;
      const next = typeof nextScore === 'number' ? nextScore : prev;
      noteSessionPracticed(wordObj?.id);
      noteSessionSkillDelta(skillForMeaningCard(), wordObj?.id, prev, next);

      if (correct) sess.sortsCorrect += 1;
      else {
        sess.sortsWrong += 1;
        if (!sess.mistakes.some((m) => m.id === wordObj.id)) {
          sess.mistakes.push({
            id: wordObj.id,
            word: wordObj.word,
            trait: wordObj.trait,
            genderArticle: wordObj.genderArticle || null
          });
        }
      }
      // One Meaning card ≈ one "round" unit in the shared report snapshot.
      sess.rounds += 1;

      // Mix counts Read or Type. Read focus and Type focus count only that skill.
      if (sessionCountsMeaningSkill(skillForMeaningCard())) {
        if (prev === 0) sess.introducedIds.add(wordObj.id);
        if (prev < 3 && next >= 3) sess.graduatedIds.add(wordObj.id);
        if (prev >= 3 && next < 3) sess.demotedIds.add(wordObj.id);
      }

      if (correct) {
        appState.streak += 1;
        appState.bestStreak = Math.max(appState.bestStreak, appState.streak);
      } else {
        appState.streak = 0;
      }
      sess.peakStreak = Math.max(sess.peakStreak, appState.streak);
    }

    /** Refresh the reveal glyph after a score change. */
    function refreshMeaningScorePill(wordObj) {
      if (!wordObj) return;
      showMeaningScoreGlyph(wordObj);
    }

    function recordMeaningExposure(wordObj, correct) {
      const nowTs = Date.now();
      const roundN = (appState.roundsPlayed ?? 0) + 1;
      appState.roundsPlayed = roundN;
      const seenId = meaningCanonId(wordObj.id);
      appState.meaningLastSeenAt[seenId] = nowTs;
      if (!correct) {
        appState.meaningLastMissAt[seenId] = nowTs;
        appState.meaningLastMissRound[seenId] = roundN;
      }
    }

    function applyMeaningScoreDelta(wordObj, correct, { silent = false } = {}) {
      const skill = skillForMeaningCard();
      const map = skillScoreMap(skill);
      const scoreId = skillScoreId(wordObj.id, skill);
      const prev = getSkillScore(wordObj.id, skill);
      const next = correct
        ? Math.min(MAX_SCORE, prev + 1)
        : Math.max(0, prev - 1);
      map[scoreId] = next;
      recordMeaningExposure(wordObj, correct);
      if (!silent) {
        queueMeaningResultSound(correct ? 'correct' : 'wrong');
      }
      trackMeaningSessionResult(wordObj, correct, prev, next);
      saveState();
      syncNoteCurrentScore(wordObj.id, skill);
      updateHeaderAndLegend();
      noteMeaningScoreChange(wordObj, skill, prev, next, correct);
    }

    function setMeaningScoreAbsolute(wordObj, nextScore, { correct, play } = {}) {
      const skill = skillForMeaningCard();
      const map = skillScoreMap(skill);
      const scoreId = skillScoreId(wordObj.id, skill);
      const prev = getSkillScore(wordObj.id, skill);
      const next = Math.max(0, Math.min(MAX_SCORE, nextScore));
      map[scoreId] = next;
      recordMeaningExposure(wordObj, !!correct);
      if (play === 'correct' || play === 'wrong') queueMeaningResultSound(play);
      else if (play === 'sort') playSound('sort');
      trackMeaningSessionResult(wordObj, !!correct, prev, next);
      saveState();
      syncNoteCurrentScore(wordObj.id, skill);
      updateHeaderAndLegend();
      noteMeaningScoreChange(wordObj, skill, prev, next, !!correct);
    }

    /** Build answer-key line HTML: flag (+ plural SVG) + answer text. */
    function meaningAnswerKeyHtml(card) {
      if (!card) return '';
      if (card.mode === 'plural') {
        const pluralHtml =
          formatMeaningPluralHtml(card.wordObj, { highlightUmlaut: true }) || escapeBankHtml(card.pluralAnswer || '');
        const icon = `<span class="wm-meaning-plural-icon" aria-hidden="true">${MEANING_PLURAL_SVG}</span>`;
        return `${icon}${flaggedCueHtml('de', pluralHtml)}`;
      }
      // plural-gloss: English plural gloss; DE→EN: singular gloss.
      if (card.mode === 'plural-gloss') {
        const gloss = escapeBankHtml(
          card.glossPlural || mcMeaningPluralGloss(card.wordObj) || card.fullGloss || card.gloss || '',
        );
        return flaggedCueHtml('en', gloss);
      }
      if (card.direction === 'de-en') {
        const gloss = escapeBankHtml(card.fullGloss || card.gloss || '');
        return flaggedCueHtml('en', gloss);
      }
      const lemmaHtml = formatMeaningGermanHtml(card.wordObj);
      return flaggedCueHtml('de', lemmaHtml);
    }

    function revealMeaningAnswer(
      correct,
      userAnswer = null,
      { reason = null, speakAnswer = true, arrive = 'type' } = {}
    ) {
      const card = meaningState?.card;
      if (!card) return;

      // Keep the cue card; clear the response UI and show the answer panel in the footer.
      document.getElementById('meaning-mc-actions')?.classList.add('hidden');
      document.getElementById('meaning-type-actions')?.classList.add('hidden');
      document.getElementById('meaning-article-hint')?.classList.add('hidden');
      const mcEl = document.getElementById('meaning-mc-actions');
      if (mcEl) mcEl.innerHTML = '';

      const panel = document.getElementById('meaning-answer-panel');
      if (panel) {
        panel.classList.remove('hidden');
        panel.classList.add('has-answer-revealed');
        panel.title = 'Long-press for dictionary';
      }

      const cardEl = document.getElementById('meaning-card');
      if (cardEl) {
        cardEl.dataset.answerRevealed = '1';
        cardEl.classList.add('has-answer-revealed');
        cardEl.title = 'Long-press for dictionary';
      }
      // Cue shrank — remeasure marquee after the size transition.
      scheduleWordScroll(cardEl || document.getElementById('meaning-prompt'));
      const revealSkill = skillForMeaningCard(card);
      meaningScoreReveal = {
        wordId: card.wordObj.id,
        skill: revealSkill,
        score: getSkillScore(card.wordObj.id, revealSkill),
        phase: 'score',
        arrow: true,
        up: !!correct,
      };
      showMeaningScoreGlyph(card.wordObj);

      // Wrong: one-line “Your answer: … ✗”. Correct: no strip — answer key, note, and ✓.
      const strip = document.getElementById('meaning-user-strip');
      const textEl = document.getElementById('meaning-user-text');
      const reasonEl = document.getElementById('meaning-user-reason');
      const markEl = document.getElementById('meaning-user-mark');
      const answerKey = document.getElementById('meaning-answer-key');
      const given = String(userAnswer ?? '').trim() || '—';
      if (correct) {
        if (strip) {
          strip.classList.remove('is-shown', 'is-visible', 'is-arrive-mc', 'is-arrive-type');
        }
        answerKey?.classList.add('is-ok');
      } else {
        answerKey?.classList.remove('is-ok');
        if (textEl) {
          textEl.textContent = given;
          textEl.classList.add('wm-word-scroll');
        }
        if (reasonEl) {
          if (reason) {
            reasonEl.textContent = reason;
            reasonEl.classList.remove('hidden');
          } else {
            reasonEl.textContent = '';
            reasonEl.classList.add('hidden');
          }
        }
        if (markEl) markEl.textContent = '✗';
        if (strip) {
          strip.classList.remove('is-visible', 'is-arrive-mc', 'is-arrive-type');
          strip.classList.add('is-shown');
          strip.classList.add(arrive === 'mc' ? 'is-arrive-mc' : 'is-arrive-type');
          requestAnimationFrame(() => {
            requestAnimationFrame(() => strip.classList.add('is-visible'));
          });
        }
        scheduleWordScroll(textEl || strip);
      }

      // Answer key: flag / plural SVG + form, citation under karaoke.
      const answerLine = document.getElementById('meaning-answer-line');
      if (answerLine) {
        answerLine.innerHTML = meaningAnswerKeyHtml(card);
        const cueText = answerLine.querySelector('.prompt-lang-text');
        if (cueText) cueText.classList.add('wm-word-scroll');
        scheduleWordScroll(answerLine);
      }
      const citeEl = document.getElementById('meaning-citation');
      if (citeEl) {
        if (card.citation) {
          citeEl.textContent = card.citation;
          citeEl.classList.remove('hidden');
        } else {
          citeEl.textContent = '';
          citeEl.classList.add('hidden');
        }
      }

      // German answers: speak into answer karaoke — leave cue karaoke alone.
      // plural-gloss answers are EN (cue already spoke the plural).
      // speakAnswer:false (Allow/Typo re-stamp) keeps any already-playing answer karaoke.
      const speakPlural = card.mode === 'plural';
      const speakGermanAnswer =
        speakAnswer &&
        card.wordObj &&
        card.mode !== 'plural-gloss' &&
        (card.direction === 'en-de' || speakPlural);
      if (speakGermanAnswer) {
        const spoken = card.wordObj;
        requestAnimationFrame(() => {
          setTimeout(() => {
            if (!meaningState || meaningState.card?.wordObj !== spoken) return;
            speakMeaningAnswer(spoken, { pluralAnswer: speakPlural });
          }, 0);
        });
      } else if (speakAnswer) {
        clearDictKaraoke('meaning-answer-karaoke');
      }
    }

    /** After a correct answer with no rate/override prompt — wait for Next. */
    function showMeaningNextQuestion() {
      document.getElementById('meaning-mc-actions')?.classList.add('hidden');
      document.getElementById('meaning-type-actions')?.classList.add('hidden');
      document.getElementById('meaning-rate-actions')?.classList.add('hidden');
      document.getElementById('meaning-override-actions')?.classList.add('hidden');
      document.getElementById('meaning-alias-confirm')?.classList.add('hidden');
      document.getElementById('meaning-gotit-actions')?.classList.remove('hidden');
      if (meaningState?.card) {
        meaningState.card.awaitingNext = true;
        meaningState.card.awaitingRate = false;
        meaningState.card.awaitingOverride = false;
        meaningState.card.awaitingAliasConfirm = false;
      }
      meaningState.locked = false;
      kbChoiceIndex = 0;
      syncKbChoiceFocus(document.getElementById('meaning-gotit-actions'));
    }

    function showBootstrapFollowup(correct) {
      document.getElementById('meaning-rate-actions')?.classList.add('hidden');
      document.getElementById('meaning-gotit-actions')?.classList.add('hidden');
      document.getElementById('meaning-override-actions')?.classList.add('hidden');
      if (correct) {
        document.getElementById('meaning-rate-actions')?.classList.remove('hidden');
        if (meaningState?.card) {
          meaningState.card.awaitingRate = true;
          meaningState.card.awaitingNext = false;
        }
        // Default: Familiar (Guessed=0, Familiar=1, Knew=2)
        kbChoiceIndex = 1;
        syncKbChoiceFocus(document.getElementById('meaning-rate-actions'));
      } else {
        // Miss: Allow / Typo / Miss before scoring.
        showMeaningOverrideFollowup();
        return;
      }
      meaningState.locked = false;
    }

    /** After any miss (except Don’t know), offer Allow / Typo / Miss. */
    function showMeaningOverrideFollowup() {
      document.getElementById('meaning-type-actions')?.classList.add('hidden');
      document.getElementById('meaning-rate-actions')?.classList.add('hidden');
      document.getElementById('meaning-gotit-actions')?.classList.add('hidden');
      document.getElementById('meaning-alias-confirm')?.classList.add('hidden');
      document.getElementById('meaning-override-actions')?.classList.remove('hidden');
      if (meaningState?.card) {
        meaningState.card.awaitingOverride = true;
        meaningState.card.awaitingRate = false;
        meaningState.card.awaitingAliasConfirm = false;
      }
      meaningState.locked = false;
      // Default keyboard focus on Miss (matches prior Enter shortcut).
      const overrideEl = document.getElementById('meaning-override-actions');
      const buttons = visibleChoiceButtons(overrideEl);
      kbChoiceIndex = Math.max(0, buttons.length - 1);
      syncKbChoiceFocus(overrideEl);
    }

    function handleMeaningMc(optionIndex) {
      if (!meaningState || meaningState.locked) return;
      const card = meaningState.card;
      if (!card || !card.options) return;
      if (card.format !== 'mc' && card.format !== 'bootstrap') return;
      if (card.awaitingRate || card.awaitingOverride) return;
      const opt = card.options[optionIndex];
      if (!opt) return;
      meaningState.locked = true;
      initAudio();

      const correct = !!opt.correct;
      clearMeaningMcChoices();
      const picked = opt.label || '';
      revealMeaningAnswer(correct, picked, { arrive: 'mc' });

      if (card.format === 'bootstrap') {
        queueMeaningResultSound(correct ? 'correct' : 'wrong');
        if (!correct) card.pendingTyped = picked;
        showBootstrapFollowup(correct);
        return;
      }

      if (correct) {
        applyMeaningScoreDelta(card.wordObj, true);
        showMeaningNextQuestion();
        return;
      }

      queueMeaningResultSound('wrong');
      card.pendingTyped = picked;
      showMeaningOverrideFollowup();
    }

    /** Score as a miss (no Allow/Typo). Optionally wait for Next instead of auto-advance. */
    function commitMeaningAsMiss(card, { waitForNext = false } = {}) {
      if (!card?.wordObj) return;
      card.awaitingOverride = false;
      document.getElementById('meaning-override-actions')?.classList.add('hidden');
      if (card.format === 'bootstrap') {
        markMeaningBootstrapped(card.wordObj.id);
        setMeaningScoreAbsolute(card.wordObj, 0, { correct: false, play: null });
        if (waitForNext) showMeaningNextQuestion();
        else advanceMeaningCard(900);
        return;
      }
      applyMeaningScoreDelta(card.wordObj, false, { silent: true });
      if (waitForNext) showMeaningNextQuestion();
      else advanceMeaningCard(900);
    }

    /** Pass this answer: optionally remember as alias, then score correct. */
    function commitMeaningAllow(card, { saveAlias, reason = null } = {}) {
      if (!card?.wordObj) return;
      card.awaitingOverride = false;
      document.getElementById('meaning-override-actions')?.classList.add('hidden');
      if (saveAlias && card.pendingTyped) {
        rememberMeaningAlias(card.wordObj.id, card.pendingTyped);
      }

      const label = reason || (saveAlias ? 'Allow' : 'Typo');
      if (card.format === 'bootstrap') {
        markMeaningBootstrapped(card.wordObj.id);
        revealMeaningAnswer(true, card.pendingTyped || null, {
          reason: label,
          speakAnswer: false,
        });
        showBootstrapFollowup(true);
        return;
      }

      applyMeaningScoreDelta(card.wordObj, true, { silent: true });
      revealMeaningAnswer(true, card.pendingTyped || null, {
        reason: label,
        speakAnswer: false,
      });
      playMeaningPostZoomSuccess(card.wordObj);
      showMeaningNextQuestion();
    }

    function handleMeaningDontKnow() {
      if (!meaningState || meaningState.locked) return;
      const card = meaningState.card;
      if (!card || !card.options) return;
      if (card.format !== 'mc' && card.format !== 'bootstrap') return;
      if (card.awaitingRate || card.awaitingOverride) return;
      meaningState.locked = true;
      initAudio();

      clearMeaningMcChoices();
      revealMeaningAnswer(false, 'Don’t know', { arrive: 'mc' });
      card.pendingTyped = '';
      // Don’t know = immediate miss (no override), then Next like a correct.
      commitMeaningAsMiss(card, { waitForNext: true });
    }

    function handleMeaningRate(rating) {
      if (!meaningState || meaningState.locked) return;
      const card = meaningState.card;
      if (!card || card.format !== 'bootstrap' || !card.awaitingRate) return;
      meaningState.locked = true;
      initAudio();

      // Correct bootstrap only — map self-assess onto ladder rungs.
      let next = 0;
      if (rating === 'familiar' || rating === 'unsure') next = 3;
      else if (rating === 'knew') next = 6;
      else next = 0; // guessed

      markMeaningBootstrapped(card.wordObj.id);
      // No SFX on self-rate — quiet calibration.
      setMeaningScoreAbsolute(card.wordObj, next, { correct: true, play: null });
      const cardEl = document.getElementById('meaning-card');
      if (cardEl) cardEl.dataset.answerRevealed = '1';
      if (meaningScoreReveal) meaningScoreReveal.up = next > 0;
      showMeaningScoreGlyph(card.wordObj);
      advanceMeaningCard(1200);
    }

    function handleMeaningNextQuestion() {
      if (!meaningState || meaningState.locked) return;
      const card = meaningState.card;
      if (!card?.awaitingNext) return;
      meaningState.locked = true;
      card.awaitingNext = false;
      document.getElementById('meaning-gotit-actions')?.classList.add('hidden');
      initAudio();
      advanceMeaningCard(120);
    }

    /** @deprecated — Next question uses handleMeaningNextQuestion */
    function handleMeaningGotIt() {
      handleMeaningNextQuestion();
    }

    function handleMeaningTypeCheck() {
      if (!meaningState || meaningState.locked) return;
      const card = meaningState.card;
      if (!card || card.format !== 'type') return;
      if (card.awaitingOverride) return;
      const input = document.getElementById('meaning-type-input');
      const raw = (input?.value || '').trim();
      meaningState.locked = true;
      initAudio();
      if (input) input.disabled = true;

      // Blank field = don’t know → immediate miss (no override), then Next.
      if (!raw) {
        document.getElementById('meaning-article-hint')?.classList.add('hidden');
        clearMeaningMcChoices();
        revealMeaningAnswer(false);
        card.pendingTyped = '';
        commitMeaningAsMiss(card, { waitForNext: true });
        return;
      }

      if (card.mode === 'plural') {
        const judged = scoreTypedPluralAnswer(raw, card.wordObj);
        if (judged.correct) {
          document.getElementById('meaning-article-hint')?.classList.add('hidden');
          revealMeaningAnswer(true, raw);
          applyMeaningScoreDelta(card.wordObj, true);
          showMeaningNextQuestion();
          return;
        }
        // Soft retries: English gloss → article → umlaut (separate flags).
        if (judged.usedEnglishGloss && !card.englishGlossNudgeUsed) {
          card.englishGlossNudgeUsed = true;
          nudgeMeaningTypedRetry('Reminder: use the plural form!');
          return;
        }
        if (judged.missingArticle && !card.articleNudgeUsed) {
          card.articleNudgeUsed = true;
          nudgeMeaningTypedRetry('Reminder: add the article!');
          return;
        }
        if (judged.missingUmlaut && !card.umlautNudgeUsed) {
          card.umlautNudgeUsed = true;
          nudgeMeaningTypedRetry('Check the umlaut!', {
            selectRange: judged.umlautSelect || null,
          });
          return;
        }
      } else if (card.direction === 'en-de') {
        const judged = scoreTypedGermanAnswer(raw, card.wordObj);
        // Also allow remembered user aliases (may include article forms).
        const aliasOk = answersMatchAcceptSet(
          raw,
          meaningAcceptSetFor(card.wordObj, 'en-de')
        );
        if (judged.correct || aliasOk) {
          document.getElementById('meaning-article-hint')?.classList.add('hidden');
          revealMeaningAnswer(true, raw);
          applyMeaningScoreDelta(card.wordObj, true);
          showMeaningNextQuestion();
          return;
        }
        if (judged.missingArticle && !card.articleNudgeUsed) {
          card.articleNudgeUsed = true;
          nudgeMeaningTypedRetry('Reminder: add the article!');
          return;
        }
        const sisterHit = matchSisterGermanAnswer(raw, card.wordObj);
        if (sisterHit && !card.collisionNudgeUsed) {
          card.collisionNudgeUsed = true;
          nudgeMeaningTypedRetry(
            `Close — “${sisterHit.typedLemma}” is a related word. Try the other one.`
          );
          return;
        }
      } else {
        const accept = meaningAcceptSetFor(card.wordObj, card.direction, {
          enPlural: card.mode === 'plural-gloss',
        });
        if (answersMatchAcceptSet(raw, accept)) {
          revealMeaningAnswer(true, raw);
          applyMeaningScoreDelta(card.wordObj, true);
          showMeaningNextQuestion();
          return;
        }
        const senseHit = matchSecondarySenseEnglish(raw, card.wordObj);
        if (senseHit && !card.collisionNudgeUsed) {
          card.collisionNudgeUsed = true;
          nudgeMeaningTypedRetry(
            senseHit.kind === 'homograph'
              ? 'That’s another reading of this word — try the other meaning.'
              : 'That’s another meaning of this word — try the primary one.'
          );
          return;
        }
      }

      document.getElementById('meaning-article-hint')?.classList.add('hidden');
      card.pendingTyped = raw;
      revealMeaningAnswer(false, raw);
      queueMeaningResultSound('wrong');
      showMeaningOverrideFollowup();
    }

    function showMeaningAliasConfirm() {
      const card = meaningState?.card;
      if (!card) return;
      if (card.mode === 'plural' || card.allowAliases === false) {
        meaningState.locked = true;
        commitMeaningAllow(card, { saveAlias: false, reason: 'Allow' });
        return;
      }
      const preview = String(card.pendingTyped || '').trim() || 'this answer';
      const promptEl = document.getElementById('meaning-alias-confirm-prompt');
      if (promptEl) {
        promptEl.textContent = `Always accept “${preview}”?`;
      }
      document.getElementById('meaning-override-actions')?.classList.add('hidden');
      document.getElementById('meaning-rate-actions')?.classList.add('hidden');
      document.getElementById('meaning-gotit-actions')?.classList.add('hidden');
      document.getElementById('meaning-alias-confirm')?.classList.remove('hidden');
      card.awaitingAliasConfirm = true;
      meaningState.locked = false;
      kbChoiceIndex = 1; // default focus Allow
      syncKbChoiceFocus(document.getElementById('meaning-alias-confirm'));
    }

    function hideMeaningAliasConfirm({ restoreOverride = true } = {}) {
      document.getElementById('meaning-alias-confirm')?.classList.add('hidden');
      if (meaningState?.card) meaningState.card.awaitingAliasConfirm = false;
      if (restoreOverride && meaningState?.card?.awaitingOverride) {
        document.getElementById('meaning-override-actions')?.classList.remove('hidden');
        const overrideEl = document.getElementById('meaning-override-actions');
        const buttons = visibleChoiceButtons(overrideEl);
        kbChoiceIndex = Math.max(0, buttons.length - 1);
        syncKbChoiceFocus(overrideEl);
      }
    }

    function handleMeaningAllow() {
      if (!meaningState || meaningState.locked) return;
      const card = meaningState.card;
      if (!card || !card.awaitingOverride) return;
      if (card.awaitingAliasConfirm) return;
      initAudio();
      // Plural-form cards must not pollute singular EN→DE aliases.
      if (card.mode === 'plural' || card.allowAliases === false) {
        meaningState.locked = true;
        commitMeaningAllow(card, { saveAlias: false, reason: 'Allow' });
        return;
      }
      showMeaningAliasConfirm();
    }

    function handleMeaningAliasConfirmYes() {
      if (!meaningState || meaningState.locked) return;
      const card = meaningState.card;
      if (!card?.awaitingOverride || !card.awaitingAliasConfirm) return;
      meaningState.locked = true;
      initAudio();
      hideMeaningAliasConfirm({ restoreOverride: false });
      commitMeaningAllow(card, { saveAlias: true, reason: 'Allow' });
    }

    function handleMeaningAliasConfirmCancel() {
      if (!meaningState) return;
      const card = meaningState.card;
      if (!card?.awaitingAliasConfirm) return;
      initAudio();
      hideMeaningAliasConfirm({ restoreOverride: true });
    }

    function handleMeaningTypo() {
      if (!meaningState || meaningState.locked) return;
      const card = meaningState.card;
      if (!card || !card.awaitingOverride) return;
      meaningState.locked = true;
      initAudio();
      // Pass now only — do not remember for future cards.
      commitMeaningAllow(card, { saveAlias: false, reason: 'Typo' });
    }

    function handleMeaningOverrideMiss() {
      if (!meaningState || meaningState.locked) return;
      const card = meaningState.card;
      if (!card || !card.awaitingOverride) return;
      meaningState.locked = true;
      initAudio();
      commitMeaningAsMiss(card);
    }

    function handleMeaningSkip() {
      if (!meaningState || meaningState.locked) return;
      // Don't skip mid self-rate / override / alias confirm / next — finish the card.
      if (
        meaningState.card?.awaitingRate ||
        meaningState.card?.awaitingOverride ||
        meaningState.card?.awaitingAliasConfirm ||
        meaningState.card?.awaitingNext
      ) {
        return;
      }
      meaningState.locked = true;
      advanceMeaningCard(200);
    }

    // =========================================================================
    // 5. SCREEN MANAGEMENT, BOARD RENDERING & TOUCH SWIPE PHYSICS
    // =========================================================================
    const elIntroScreen = document.getElementById('intro-screen');
    const elGameScreen = document.getElementById('game-screen');

    const elColLeft = document.getElementById('col-left');
    const elColRight = document.getElementById('col-right');
    const elColLeftHeader = document.getElementById('col-left-header');
    const elColRightHeader = document.getElementById('col-right-header');
    const elColLeftItems = document.getElementById('col-left-items');
    const elColRightItems = document.getElementById('col-right-items');
    const elUnsortedSection = document.getElementById('unsorted-section');
    const elUnsortedQueue = document.getElementById('unsorted-queue');
    const elPrimaryBtn = document.getElementById('btn-primary-action');
    const elPrimaryLabel = document.getElementById('btn-primary-label');

    // Translation popover elements
    const elTransPopover = document.getElementById('translation-popover');
    const elTransCard = document.getElementById('translation-card');
    const elTransSensePager = document.getElementById('trans-sense-pager');
    const elTransSenseDots = document.getElementById('trans-sense-dots');
    let transHideTimer = null;
    /** @type {{ wordObj: object, revealAnswer: boolean, full: boolean, pages: object[], index: number, flags?: object, pluralSurface?: boolean } | null} */
    let dictSenseState = null;
    let dictSenseSwipeCleanup = null;
    let dictSenseSuppressClickUntil = 0;
    let transOpenedAt = 0;
    let transSpeechDone = true;
    let anchorIntroRunId = 0;
    let revealSequenceRunId = 0;
    let highlightedSide = null; // null | 'left' | 'right'
    let highlightedWordId = null; // word id currently highlighted during Answer Mode TTS
    let highlightedRootEl = null; // DOM node currently inverted for TTS readout
    let dictSelectUnlockCleanup = null;
    let dictSelectLocked = false;

    function clearWindowSelection() {
      try {
        const sel = window.getSelection?.();
        if (sel && sel.rangeCount) sel.removeAllRanges();
      } catch {
        /* ignore */
      }
    }

    function cleanupDictSelectArm() {
      if (dictSelectUnlockCleanup) {
        dictSelectUnlockCleanup();
        dictSelectUnlockCleanup = null;
      }
      dictSelectLocked = false;
    }

    /**
     * Long-press opens the card under a still-held finger; iOS then selects
     * the newly selectable text. Keep selection off until that opening
     * gesture ends (or a short safety timeout), then re-enable for a new press.
     */
    function deferDictTextSelectUntilIdle() {
      cleanupDictSelectArm();
      dictSelectLocked = true;
      elTransCard.classList.remove('wm-selectable');
      clearWindowSelection();

      let unlocked = false;

      const onSelChange = () => {
        if (dictSelectLocked) clearWindowSelection();
      };

      const unlock = () => {
        if (unlocked) return;
        unlocked = true;
        cleanupDictSelectArm();
        // Next frame: clear any residual selection from the open gesture, then
        // allow a fresh press to select/copy.
        requestAnimationFrame(() => {
          clearWindowSelection();
          if (!elTransPopover.classList.contains('hidden')) {
            elTransCard.classList.add('wm-selectable');
          }
        });
      };

      document.addEventListener('selectionchange', onSelChange);
      window.addEventListener('pointerup', unlock, true);
      window.addEventListener('pointercancel', unlock, true);
      window.addEventListener('touchend', unlock, true);
      // Always recover even if iOS drops the pointerup (leaked/missing events).
      const safety = setTimeout(unlock, 450);

      dictSelectUnlockCleanup = () => {
        document.removeEventListener('selectionchange', onSelChange);
        window.removeEventListener('pointerup', unlock, true);
        window.removeEventListener('pointercancel', unlock, true);
        window.removeEventListener('touchend', unlock, true);
        clearTimeout(safety);
        dictSelectLocked = false;
      };
    }

    const BUILDS_EXAMPLE_LIMIT = 3;

    /** Remeasure marquee when a `.wm-word-scroll` node changes size. */
    const wordScrollObservers = new WeakMap();

    function ensureWordScrollObserver(el) {
      if (typeof ResizeObserver !== 'function') return;
      if (wordScrollObservers.has(el)) return;
      const ro = new ResizeObserver(() => {
        measureWordScrollEl(el);
      });
      ro.observe(el);
      wordScrollObservers.set(el, ro);
    }

    /** Measure one scroll node; animate only when content overflows. */
    function measureWordScrollEl(el) {
      if (!el || !el.isConnected) return;
      let inner = el.querySelector(':scope > .wm-word-scroll-inner');
      if (!inner) {
        inner = document.createElement('span');
        inner.className = 'wm-word-scroll-inner';
        while (el.firstChild) inner.appendChild(el.firstChild);
        el.appendChild(inner);
      }
      el.classList.remove('is-overflowing');
      el.style.removeProperty('--wm-marquee-x');
      el.style.removeProperty('--wm-marquee-duration');
      // Force layout after class clear / wrap.
      void inner.offsetWidth;
      // Skip until the flex box has a real width (avoids false negatives mid-layout).
      if (el.clientWidth < 8) return;
      const overflow = inner.scrollWidth - el.clientWidth;
      if (overflow > 6) {
        el.classList.add('is-overflowing');
        el.style.setProperty('--wm-marquee-x', `${-overflow}px`);
        el.style.setProperty('--wm-marquee-duration', `${Math.max(3.5, overflow / 18)}s`);
      }
      ensureWordScrollObserver(el);
    }

    /** Auto-marquee overflowing `.wm-word-scroll` nodes (no scrollbar). */
    function refreshWordScroll(scope = document) {
      const roots = scope.querySelectorAll
        ? scope.querySelectorAll('.wm-word-scroll')
        : [];
      const list = roots.length
        ? [...roots]
        : (scope?.classList?.contains('wm-word-scroll') ? [scope] : []);
      list.forEach((el) => measureWordScrollEl(el));
    }

    /**
     * Remeasure after layout settles (double rAF). Prefer this after DOM swaps;
     * ResizeObserver catches later width changes.
     */
    function scheduleWordScroll(scope = document) {
      requestAnimationFrame(() => {
        refreshWordScroll(scope);
        requestAnimationFrame(() => refreshWordScroll(scope));
      });
    }

    function formatBuildsHint(wordObj) {
      const builds = wordObj && wordObj.buildsCompounds;
      if (!builds || !builds.length) return '';
      const shown = builds.slice(0, BUILDS_EXAMPLE_LIMIT);
      const more = builds.length > BUILDS_EXAMPLE_LIMIT ? '…' : '';
      return `Builds: ${shown.join(', ')}${more}`;
    }

    function formatCompoundHint(wordObj, revealAnswer = false) {
      if (!wordObj) return '';
      if (wordObj.compound) {
        if (!revealAnswer) return '';
        return `${wordObj.compound.prefix} + ${wordObj.compound.rootTrait} ${wordObj.compound.rootWord}`;
      }
      return formatBuildsHint(wordObj);
    }

    /** Learning-tier (or round Learning slot) — may see dictionary clues during play. */
    function isLearningWord(wordObj) {
      if (!wordObj) return false;
      if (wordObj.displayTier === 'learning') return true;
      return getTier(appState.scores[wordObj.id] ?? 0) === 'learning';
    }

    /**
     * Full dictionary card: Learning words anytime, or any word after Check.
     * Sorting non-learning: lemma + definition only.
     */
    function isFullDictionary(wordObj, revealAnswer = false) {
      return !!revealAnswer || isLearningWord(wordObj);
    }

    /** Single clean gloss — grammar lives on the citation / note lines. */
    function dictionaryDefinition(wordObj) {
      return (wordObj && wordObj.meaning) || '';
    }

    let transDismissCallback = null;

    /** Replay handlers for Meaning / dictionary karaoke rows. */
    const karaokeReplayByRoot = Object.create(null);

    function karaokeRowEl(rootId) {
      return document.getElementById(`${rootId}-row`);
    }

    function karaokeReplayBtn(rootId) {
      return document.querySelector(`[data-karaoke-replay="${CSS.escape(rootId)}"]`);
    }

    function setKaraokeReplay(rootId, replayFn) {
      karaokeReplayByRoot[rootId] =
        typeof replayFn === 'function' ? replayFn : null;
    }

    function setKaraokePlaying(rootId, playing) {
      karaokeReplayBtn(rootId)?.classList.toggle('playing', !!playing);
    }

    function karaokePhoneticEl(rootId) {
      return document.getElementById(`${rootId}-phonetic`);
    }

    /** Min time phonetic stays visible during/after TTS (ms). */
    const KARAOKE_PHONETIC_MIN_MS = 1500;

    /** @type {Record<string, {
     *   beats: Array<{ text: string, stress: boolean, article?: boolean, phonetic?: string }>,
     *   nodes: HTMLElement[],
     *   phoneticOpts: object,
     *   shownAt: number,
     *   mode: 'swap'|'line'|null,
     * }>} */
    const karaokeSessionByRoot = Object.create(null);

    function clearDictKaraoke(rootId = 'trans-karaoke') {
      clearKaraokeTimers(dictKaraokeTimers);
      delete karaokeSessionByRoot[rootId];
      const row = document.getElementById(rootId);
      if (row) {
        row.querySelectorAll('.wm-syl.is-active').forEach((el) => {
          el.classList.remove('is-active');
        });
        row.classList.remove('is-phonetic-swap');
        row.replaceChildren();
      }
      const phon = karaokePhoneticEl(rootId);
      if (phon) phon.textContent = '';
      const stack = karaokeRowEl(rootId)?.querySelector('.wm-karaoke-stack');
      stack?.classList.remove('is-phonetic-line');
      setKaraokePlaying(rootId, false);
      karaokeRowEl(rootId)?.classList.add('hidden');
      setKaraokeReplay(rootId, null);
    }

    /**
     * Mount orthographic karaoke chips (steady state). Phonetic appears only during TTS.
     * @returns {HTMLElement[]}
     */
    function mountDictKaraoke(syllables, rootId = 'trans-karaoke') {
      const row = document.getElementById(rootId);
      const wrap = karaokeRowEl(rootId);
      const phonEl = karaokePhoneticEl(rootId);
      const stack = wrap?.querySelector('.wm-karaoke-stack');
      if (!row) return [];
      row.replaceChildren();
      row.classList.remove('is-phonetic-swap');
      stack?.classList.remove('is-phonetic-line');
      if (phonEl) phonEl.textContent = '';
      if (!syllables?.length) {
        wrap?.classList.add('hidden');
        delete karaokeSessionByRoot[rootId];
        return [];
      }
      syllables.forEach((s, i) => {
        if (i > 0) {
          const sep = document.createElement('span');
          sep.className = 'wm-syl-sep';
          sep.textContent = '·';
          sep.setAttribute('aria-hidden', 'true');
          row.appendChild(sep);
        }
        const chip = document.createElement('span');
        chip.className = 'wm-syl' + (s.stress ? ' has-stress' : '');
        if (s.article) chip.classList.add('wm-syl-article');
        chip.textContent = s.text;
        chip.setAttribute('translate', 'no');
        row.appendChild(chip);
      });
      wrap?.classList.remove('hidden');
      return [...row.querySelectorAll('.wm-syl')];
    }

    /** True when an authored flat/array override can label chips 1:1 with body beats. */
    function phoneticOverrideMatchesBeats(beats, phoneticOpts) {
      const body = beats.filter((b) => !b.article);
      const lemmaKey = body.map((b) => b.text).join('').toLowerCase();
      const raw =
        phoneticOpts?.phonetic ??
        phoneticOpts?.phoneticOverrides?.[lemmaKey];
      if (raw == null || raw === '') return true; // rules path is always 1:1
      if (Array.isArray(raw)) return raw.length === body.length;
      if (typeof raw === 'string') {
        return raw.trim().split('-').length === body.length;
      }
      return true;
    }

    function setKaraokeChipLabels(nodes, beats, usePhonetic) {
      nodes.forEach((node, i) => {
        const beat = beats[i];
        if (!node || !beat) return;
        node.textContent = usePhonetic
          ? beat.phonetic || beat.text
          : beat.text;
        node.classList.toggle('has-stress', !!beat.stress);
      });
    }

    function enterKaraokePhoneticMode(rootId) {
      const session = karaokeSessionByRoot[rootId];
      if (!session?.nodes?.length) return;
      const { beats, nodes, phoneticOpts } = session;
      const row = document.getElementById(rootId);
      const phonEl = karaokePhoneticEl(rootId);
      const stack = karaokeRowEl(rootId)?.querySelector('.wm-karaoke-stack');
      const annotated = annotateBeatsWithPhonetics(beats, phoneticOpts);
      session.annotated = annotated;
      session.shownAt = performance.now();

      if (phoneticOverrideMatchesBeats(beats, phoneticOpts)) {
        setKaraokeChipLabels(nodes, annotated, true);
        row?.classList.add('is-phonetic-swap');
        stack?.classList.remove('is-phonetic-line');
        if (phonEl) phonEl.textContent = '';
        session.mode = 'swap';
      } else {
        // Keep ortho chips for timed highlight; show freeform hint underneath.
        setKaraokeChipLabels(nodes, beats, false);
        row?.classList.remove('is-phonetic-swap');
        if (phonEl) {
          phonEl.textContent = phoneticHintForBeats(beats, phoneticOpts) || '';
        }
        stack?.classList.add('is-phonetic-line');
        session.mode = 'line';
      }
    }

    function restoreKaraokeOrtho(rootId) {
      const session = karaokeSessionByRoot[rootId];
      const row = document.getElementById(rootId);
      const phonEl = karaokePhoneticEl(rootId);
      const stack = karaokeRowEl(rootId)?.querySelector('.wm-karaoke-stack');
      if (session?.nodes?.length && session.beats) {
        setKaraokeChipLabels(session.nodes, session.beats, false);
        session.nodes.forEach((n) => n.classList?.remove('is-active'));
      }
      row?.classList.remove('is-phonetic-swap');
      stack?.classList.remove('is-phonetic-line');
      if (phonEl) phonEl.textContent = '';
      if (session) {
        session.mode = null;
        session.shownAt = 0;
      }
    }

    /** After TTS: keep phonetic until min hold, then return to syllable chips. */
    function scheduleKaraokeOrthoRestore(rootId, gen, onDone) {
      const session = karaokeSessionByRoot[rootId];
      const elapsed = session?.shownAt
        ? performance.now() - session.shownAt
        : KARAOKE_PHONETIC_MIN_MS;
      const wait = Math.max(0, KARAOKE_PHONETIC_MIN_MS - elapsed);
      dictKaraokeTimers.push(
        setTimeout(() => {
          if (gen !== piperSpeakGen) return;
          restoreKaraokeOrtho(rootId);
          setKaraokePlaying(rootId, false);
          if (onDone) onDone();
        }, wait)
      );
    }

    function replayDictKaraoke(rootId) {
      const fn = karaokeReplayByRoot[rootId];
      if (typeof fn !== 'function') return false;
      try {
        initAudio();
        void unlockPiperAudio();
      } catch (_) { /* ignore */ }
      stopSpeech();
      clearKaraokeTimers(dictKaraokeTimers);
      fn();
      return true;
    }

    /** Keyboard P — replay current German TTS when a cue is available. */
    function replayAvailableTts() {
      if (!appState.speechEnabled) return false;
      // Dictionary popup takes priority when open.
      if (isOverlayOpen(elTransPopover) && karaokeReplayByRoot['trans-karaoke']) {
        return replayDictKaraoke('trans-karaoke');
      }
      if (karaokeReplayByRoot['meaning-answer-karaoke']) {
        return replayDictKaraoke('meaning-answer-karaoke');
      }
      if (karaokeReplayByRoot['meaning-karaoke']) {
        return replayDictKaraoke('meaning-karaoke');
      }
      // Meaning DE cue (replay handler may have been cleared mid-card).
      if (activeScreen === 'meaning' && meaningState?.card?.direction === 'de-en') {
        const w = meaningState.card.wordObj || meaningState.queue?.[meaningState.index];
        if (w) {
          speakMeaningCue(w);
          return true;
        }
      }
      // Sprint has TTS but no karaoke replay registry.
      if (activeScreen === 'sprint' && sprintState?.queue?.[sprintState.index]) {
        try {
          initAudio();
          void unlockPiperAudio();
        } catch (_) { /* ignore */ }
        stopSpeech();
        speakGermanWord(sprintState.queue[sprintState.index], false);
        return true;
      }
      return false;
    }

    /**
     * Speak with timed karaoke: syllables at rest; phonetic during TTS (+ min hold).
     * 1:1 phonetics → swap chip labels; mismatched flat overrides → hint line.
     */
    function speakGermanWithKaraoke(
      phrase,
      wordObj,
      gen,
      onDone,
      karaokeRootId = 'trans-karaoke',
      { ignoreSingularMeta = false } = {},
    ) {
      // Plural (and other non-lemma) phrases must not inherit singular compound /
      // phonetic metadata or chips/hints can disagree with the spoken form.
      const syllables = karaokeSyllablesForPhrase(phrase, {
        compound: ignoreSingularMeta ? null : wordObj?.compound || null,
      });
      const phoneticOpts = {
        phonetic: ignoreSingularMeta ? null : wordObj?.phonetic ?? null,
        phoneticOverrides: PHONETIC_OVERRIDES,
      };
      const nodes = mountDictKaraoke(syllables, karaokeRootId);
      karaokeSessionByRoot[karaokeRootId] = {
        beats: syllables,
        nodes,
        phoneticOpts,
        shownAt: 0,
        mode: null,
      };
      if (!nodes.length) {
        speakGermanUtterance(phrase, gen, () => {
          if (gen === piperSpeakGen) setKaraokePlaying(karaokeRootId, false);
          if (onDone) onDone();
        }, {
          onStart: () => {
            if (gen === piperSpeakGen) setKaraokePlaying(karaokeRootId, true);
          },
        });
        return;
      }

      playKaraokeFlow(phrase, syllables, nodes, {
        timers: dictKaraokeTimers,
        getMsPerChar: () => ttsMsPerChar,
        setMsPerChar: (v) => {
          ttsMsPerChar = v;
        },
        speak: (text, speakOpts) => {
          speakGermanUtterance(text, gen, null, {
            ...speakOpts,
            onStart: (info) => {
              if (gen === piperSpeakGen) {
                // Waveform only while audio is actually playing (not during Piper warmup).
                setKaraokePlaying(karaokeRootId, true);
                enterKaraokePhoneticMode(karaokeRootId);
              }
              speakOpts?.onStart?.(info);
            },
            onEnd: () => {
              if (gen === piperSpeakGen) setKaraokePlaying(karaokeRootId, false);
              speakOpts?.onEnd?.();
            },
          });
        },
        onEnd: () => {
          if (gen !== piperSpeakGen) return;
          scheduleKaraokeOrthoRestore(karaokeRootId, gen, onDone);
        },
        onError: () => {
          if (gen !== piperSpeakGen) return;
          restoreKaraokeOrtho(karaokeRootId);
          setKaraokePlaying(karaokeRootId, false);
          if (onDone) onDone();
        },
      });
    }

    /** Meaning cue card: German TTS + karaoke when speech is on (question only). */
    function speakMeaningCue(wordObj, { pluralAnswer = false } = {}) {
      clearDictKaraoke('meaning-karaoke');
      if (!appState.speechEnabled || !wordObj) return;

      setKaraokeReplay('meaning-karaoke', () =>
        speakMeaningCue(wordObj, { pluralAnswer }),
      );

      const gen = ++piperSpeakGen;
      try {
        void unlockPiperAudio();
        initAudio();
      } catch (_) { /* ignore */ }

      const phrase =
        pluralAnswer && String(wordObj.pluralForm || '').trim()
          ? formatNominativePlural(wordObj.pluralForm)
          : formatSpokenPhrase(wordObj, true);
      speakGermanWithKaraoke(phrase, wordObj, gen, null, 'meaning-karaoke', {
        ignoreSingularMeta: !!pluralAnswer,
      });
    }

    /** Meaning answer key: separate karaoke root so the cue row stays put. */
    function speakMeaningAnswer(wordObj, { pluralAnswer = false } = {}) {
      clearDictKaraoke('meaning-answer-karaoke');
      // Settle cue karaoke back to orthography; do not clear/mount-over it.
      try {
        restoreKaraokeOrtho('meaning-karaoke');
        setKaraokePlaying('meaning-karaoke', false);
      } catch (_) { /* ignore */ }
      if (!appState.speechEnabled || !wordObj) return;

      setKaraokeReplay('meaning-answer-karaoke', () =>
        speakMeaningAnswer(wordObj, { pluralAnswer }),
      );

      const gen = ++piperSpeakGen;
      try {
        void unlockPiperAudio();
        initAudio();
      } catch (_) { /* ignore */ }

      const phrase =
        pluralAnswer && String(wordObj.pluralForm || '').trim()
          ? formatNominativePlural(wordObj.pluralForm)
          : formatSpokenPhrase(wordObj, true);
      speakGermanWithKaraoke(phrase, wordObj, gen, null, 'meaning-answer-karaoke', {
        ignoreSingularMeta: !!pluralAnswer,
      });
    }

    /** Article + gender-colored lemma for Meaning DE cues (HTML). */
    function formatMeaningGermanHtml(wordObj) {
      if (!wordObj) return '';
      if (wordObj.domain === 'nouns' && ['der', 'die', 'das'].includes(wordObj.trait)) {
        return formatGenderArticleHtml(wordObj);
      }
      const art = nounArticle(wordObj);
      if (art) {
        return `<span class="wm-gender-article-text">${art}</span>\u00a0${genderColoredNounHtml(wordObj, escapeBankHtml(wordObj.word), art)}`;
      }
      return genderColoredNounHtml(wordObj, escapeBankHtml(wordObj.word)) || escapeBankHtml(wordObj.word);
    }

    function nudgeMeaningArticleReminder() {
      nudgeMeaningTypedRetry('Reminder: add the article!');
    }

    /** Soft typed-path nudge: no score change; unlock input to retry once. */
    function nudgeMeaningTypedRetry(message, { selectRange = null } = {}) {
      try {
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
          navigator.vibrate([28, 36, 28]);
        }
      } catch (_) { /* ignore */ }
      const hint = document.getElementById('meaning-article-hint');
      if (hint) {
        hint.textContent = message || 'Try again.';
        hint.classList.remove('hidden');
      }
      playSound('sort');
      const input = document.getElementById('meaning-type-input');
      if (input) {
        input.disabled = false;
        requestAnimationFrame(() => {
          input.focus();
          try {
            if (
              selectRange &&
              Number.isFinite(selectRange.start) &&
              Number.isFinite(selectRange.end)
            ) {
              input.setSelectionRange(selectRange.start, selectRange.end);
            } else if (message && /article/i.test(message)) {
              input.setSelectionRange(0, 0);
            } else {
              const len = input.value.length;
              input.setSelectionRange(0, len);
            }
          } catch (_) { /* ignore */ }
        });
      }
      if (meaningState) meaningState.locked = false;
    }

    function dictEntryForWord(wordObj) {
      if (!wordObj) return null;
      const lemma = wordObj.word || wordObj.lemma;
      if (!lemma) return null;
      if (wordObj.dictId && DICTIONARY.byId?.has(wordObj.dictId)) {
        return DICTIONARY.byId.get(wordObj.dictId);
      }
      if (wordObj.lexiconId && DICTIONARY.byId?.has(wordObj.lexiconId)) {
        return DICTIONARY.byId.get(wordObj.lexiconId);
      }
      return DICTIONARY.byLemma.get(lemma) || null;
    }

    function detachDictSenseSwipe() {
      if (typeof dictSenseSwipeCleanup === 'function') {
        dictSenseSwipeCleanup();
      }
      dictSenseSwipeCleanup = null;
    }

    function renderDictSenseDots() {
      if (!elTransSenseDots || !dictSenseState) return;
      const { pages, index } = dictSenseState;
      elTransSenseDots.replaceChildren();
      if (pages.length <= 1) {
        elTransSenseDots.hidden = true;
        elTransSensePager?.classList.remove('is-multi');
        return;
      }
      elTransSenseDots.hidden = false;
      elTransSensePager?.classList.add('is-multi');
      pages.forEach((page, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'wm-dict-sense-dot';
        btn.setAttribute('aria-label', `Meaning ${i + 1} of ${pages.length}: ${page.gloss}`);
        if (i === index) btn.setAttribute('aria-current', 'true');
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          setDictSensePage(i);
        });
        elTransSenseDots.appendChild(btn);
      });
    }

    function dictionaryImageKey(wordObj) {
      return String(wordObj?.lexiconLemma || wordObj?.word || '')
        .trim()
        .toLowerCase()
        .replace(/ä/g, 'ae')
        .replace(/ö/g, 'oe')
        .replace(/ü/g, 'ue')
        .replace(/ß/g, 'ss')
        .replace(/[^a-z0-9]+/g, '');
    }

    /**
     * Image filenames follow dictionary ids, not sense order.
     * See images/dictionary/README.md.
     */
    function dictionaryImageCandidates(wordObj, reading) {
      const entry = dictEntryForWord(wordObj);
      const lexiconId = String(entry?.lexiconId || entry?.id || wordObj?.lexiconId || '').trim();
      const lemmaKey = dictionaryImageKey(wordObj);
      const displayKey = dictionaryImageKey({ word: wordObj?.word || '' });
      const out = [];
      const add = (name) => {
        if (name && !out.includes(name)) out.push(name);
      };

      if (reading?.kind === 'homograph') {
        const homographId = String(reading.id || '').replace(/^homograph:/, '');
        add(homographId);
        return out;
      }

      const senseId = String(reading?.id || '').replace(/^sense:/, '');
      if (lexiconId && senseId) add(`${lexiconId}.${senseId}`);

      // Lemma / entry fallback is only for the primary reading, so a second
      // sense does not inherit the first sense's picture.
      const primary = !reading || reading.primary !== false;
      if (primary) {
        if (lexiconId) add(lexiconId);
        // Gendered forms share a lemma, so a feminine card uses its own filename.
        if (displayKey && displayKey !== lemmaKey) add(displayKey);
        else if (lemmaKey) add(lemmaKey);
      }
      return out;
    }

    let dictImageLoadGen = 0;

    function fillDictionaryImage(wordObj, reading) {
      const img = document.getElementById('trans-dict-image');
      if (!img) return;
      const names = dictionaryImageCandidates(wordObj, reading);
      const match = names.find((name) => DICTIONARY_IMAGES.has(name));
      const gen = ++dictImageLoadGen;
      const hide = () => {
        img.onload = null;
        img.onerror = null;
        img.classList.add('hidden');
        img.classList.remove('is-loading');
        img.removeAttribute('src');
        img.alt = '';
      };
      if (!match) {
        hide();
        return;
      }
      const nextSrc = `images/dictionary/${match}.webp`;
      const alt = String(reading?.gloss || wordObj?.word || match);
      img.alt = alt;
      // Reserve the 168×168 slot immediately so the card doesn't resize when it loads.
      img.classList.remove('hidden');
      if (img.getAttribute('src') === nextSrc && img.complete && img.naturalWidth) {
        img.onload = null;
        img.onerror = null;
        img.classList.remove('is-loading');
        return;
      }
      img.classList.add('is-loading');
      img.onload = () => {
        if (gen !== dictImageLoadGen) return;
        img.classList.remove('is-loading');
      };
      img.onerror = () => {
        if (gen !== dictImageLoadGen) return;
        hide();
      };
      img.src = nextSrc;
      if (img.complete && img.naturalWidth) img.classList.remove('is-loading');
    }

    function applyDictSensePage() {
      if (!dictSenseState) return;
      const { wordObj, revealAnswer, full, pages, index } = dictSenseState;
      const reading = pages[index] || null;
      const card = buildDictionaryCard(wordObj, { full, revealAnswer, reading });
      const st = TRAIT_STYLES[reading?.article || wordObj.trait];
      const pillEl = document.getElementById('trans-pill');
      const headerLineEl = document.getElementById('trans-header-line');
      const defEl = document.getElementById('trans-definition');
      const noteEl = document.getElementById('trans-note');
      const compEl = document.getElementById('trans-compound');
      const pluralEl = document.getElementById('trans-plural');
      const bulletsEl = document.getElementById('trans-dict-bullets');
      const exampleEl = document.getElementById('trans-example');
      const exampleEnEl = document.getElementById('trans-example-en');
      const hrExample = document.getElementById('trans-hr-example');
      const hrBuilds = document.getElementById('trans-hr-builds');

      const definitionText = card.gloss || dictionaryDefinition(wordObj);
      const pluralSurface = canShowPluralDictionarySurface(wordObj, {
        revealAnswer,
        flags: card.flags,
      });
      if (dictSenseState) {
        dictSenseState.flags = card.flags;
        dictSenseState.pluralSurface = pluralSurface;
      }
      if (headerLineEl) {
        if (pluralSurface) {
          // Variant under quiz: "die Zeitungen" (not classical singular citation).
          const plural = String(wordObj.pluralForm || '').trim();
          headerLineEl.innerHTML = `<span class="wm-gender-article-text">die</span>\u00a0${genderColoredNounHtml(wordObj, escapeBankHtml(plural))}`;
        } else {
          headerLineEl.textContent = card.citation;
        }
      }
      if (defEl) defEl.textContent = definitionText;

      if (bulletsEl) {
        if (card.bullets?.length) {
          bulletsEl.replaceChildren();
          for (const b of card.bullets) {
            const li = document.createElement('li');
            li.textContent = `• ${b}`;
            bulletsEl.appendChild(li);
          }
          bulletsEl.classList.remove('hidden');
        } else {
          bulletsEl.replaceChildren();
          bulletsEl.classList.add('hidden');
        }
      }

      if (pluralEl) {
        // Header already is "die <plural>" — skip redundant Plural line.
        if (!pluralSurface && card.showPluralLine && card.pluralForm) {
          pluralEl.textContent = `Plural: die ${card.pluralForm}`;
          pluralEl.classList.remove('hidden');
        } else {
          pluralEl.classList.add('hidden');
        }
      }

      if (card.showTraitPill && st) {
        const trait = reading?.article || wordObj.trait;
        pillEl.textContent = trait;
        pillEl.className = `wm-anchor-pill ${st.badgeBg}`;
        pillEl.classList.remove('hidden');
      } else {
        pillEl.classList.add('hidden');
      }

      // Grammar note stays on the drill entry (answer mode only).
      if (revealAnswer && wordObj.note && (!reading || reading.kind === 'sense')) {
        noteEl.textContent = wordObj.note;
        noteEl.classList.remove('hidden');
      } else {
        noteEl.classList.add('hidden');
      }

      fillDictionaryImage(wordObj, reading);

      let example = null;
      if (revealAnswer) {
        const pageEx = reading?.examples?.[0];
        if (pageEx) {
          example = { de: pageEx.de, en: pageEx.en };
        } else if (!reading || reading.primary) {
          // Secondary / homograph pages without their own examples: hide.
          example = getExampleSentence(wordObj, DICTIONARY);
        }
      }
      const showExample = !!(example && exampleEl && exampleEnEl);
      if (showExample) {
        exampleEl.textContent = example.de;
        exampleEl.classList.remove('hidden', 'is-tts-active');
        exampleEnEl.textContent = example.en;
        exampleEnEl.classList.remove('hidden', 'is-tts-active');
      } else if (exampleEl && exampleEnEl) {
        exampleEl.classList.add('hidden');
        exampleEl.classList.remove('is-tts-active');
        exampleEnEl.classList.add('hidden');
        exampleEnEl.classList.remove('is-tts-active');
      }
      hrExample?.classList.toggle('hidden', !showExample);

      let compoundHint = '';
      if (revealAnswer) {
        compoundHint = formatCompoundHint(wordObj, true) || '';
      } else if (full && !wordObj.compound) {
        compoundHint = formatBuildsHint(wordObj) || '';
      }
      if (compoundHint) {
        compEl.textContent = compoundHint;
        compEl.classList.remove('hidden');
      } else {
        compEl.classList.add('hidden');
      }
      hrBuilds?.classList.toggle('hidden', !compoundHint);

      syncDictUserPackButton(wordObj);

      renderDictSenseDots();
      if (elTransSensePager && pages.length > 1) {
        elTransSensePager.setAttribute(
          'aria-label',
          `Word meanings, ${index + 1} of ${pages.length}`,
        );
      }
      if (dictSenseState) prepareDictionaryKaraoke(wordObj, !!revealAnswer);
      return definitionText;
    }

    function setDictPackMenuOpen(open) {
      const btn = document.getElementById('trans-user-pack-btn');
      const menu = document.getElementById('trans-pack-menu');
      if (!menu) return;
      if (open) menu.removeAttribute('hidden');
      else menu.setAttribute('hidden', '');
      btn?.setAttribute('aria-expanded', String(!!open));
    }

    function syncDictUserPackButton(wordObj) {
      const wrap = document.getElementById('trans-pack-wrap');
      const btn = document.getElementById('trans-user-pack-btn');
      const packItem = document.getElementById('trans-pack-menu-pack');
      const retireItem = document.querySelector('#trans-pack-menu [data-dict-action="retire"]');
      if (!wrap || !btn) return;
      setDictPackMenuOpen(false);
      if (!wordObj?.id || !VOCAB_BY_ID.has(wordObj.id)) {
        wrap.classList.add('hidden');
        btn.onclick = null;
        btn.innerHTML = '';
        return;
      }
      const on = isInUserPack(wordObj.id);
      const inPlay =
        !!sessionStats &&
        (activeScreen === 'game' || activeScreen === 'meaning' || activeScreen === 'sprint');
      wrap.classList.remove('hidden');
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-label', 'Word options');
      btn.title = 'Word options';
      btn.innerHTML = ICON_GEAR_SVG;
      if (packItem) {
        packItem.textContent = on ? 'Remove from My Pack' : 'Add to My Pack';
        packItem.dataset.packOn = on ? '1' : '0';
      }
      const menuSep = document.querySelector('#trans-pack-menu .wm-menu-sep');
      if (retireItem) {
        const retired = isRetiredFromSession(wordObj.id);
        retireItem.hidden = !inPlay;
        retireItem.disabled = retired;
        retireItem.textContent = retired ? 'Retired this session' : 'Retire from this session';
      }
      if (menuSep) menuSep.hidden = !inPlay;
      btn.onclick = (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const menu = document.getElementById('trans-pack-menu');
        const open = menu?.hasAttribute('hidden');
        setDictPackMenuOpen(!!open);
      };
      if (wrap.dataset.bound !== '1') {
        wrap.dataset.bound = '1';
        wrap.addEventListener('click', (ev) => ev.stopPropagation());
      }
      const menu = document.getElementById('trans-pack-menu');
      if (menu && menu.dataset.bound !== '1') {
        menu.dataset.bound = '1';
        menu.addEventListener('click', (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          const actionBtn = ev.target?.closest?.('[data-dict-action]');
          if (!actionBtn || actionBtn.disabled) return;
          const action = actionBtn.dataset.dictAction;
          const current = dictSenseState?.wordObj;
          if (!current?.id) return;
          if (action === 'retire') {
            retireWordFromSession(current.id);
            setDictPackMenuOpen(false);
            syncDictUserPackButton(current);
            return;
          }
          if (action === 'pack') {
            if (isInUserPack(current.id)) {
              removeFromUserPack(current.id);
            } else {
              addToUserPack(current.id);
              try {
                if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
                  navigator.vibrate(18);
                }
              } catch (_) { /* ignore */ }
            }
            setDictPackMenuOpen(false);
            syncDictUserPackButton(current);
            updateHeaderAndLegend();
            if (bankViewMode === 'pack' && String(bankPackFilter) === USER_PACK_ID) {
              renderWordBank();
            }
          }
        });
      }
    }

    function setDictSensePage(nextIndex) {
      if (!dictSenseState) return;
      const { pages } = dictSenseState;
      if (!pages.length) return;
      const wrapped = ((nextIndex % pages.length) + pages.length) % pages.length;
      if (wrapped === dictSenseState.index) {
        applyDictSensePage();
        return;
      }
      dictSenseState.index = wrapped;
      applyDictSensePage();
    }

    function attachDictSenseSwipe() {
      detachDictSenseSwipe();
      const root = elTransSensePager;
      if (!root || !dictSenseState || dictSenseState.pages.length <= 1) return;

      let startX = 0;
      let startY = 0;
      let tracking = false;
      let axis = null; // 'x' | 'y' | null
      let swiped = false;

      const onPointerDown = (ev) => {
        if (ev.pointerType === 'mouse' && ev.button !== 0) return;
        // Don't capture when tapping dots/controls — capture steals the click.
        if (ev.target?.closest?.('button')) return;
        tracking = true;
        swiped = false;
        axis = null;
        startX = ev.clientX;
        startY = ev.clientY;
        try {
          root.setPointerCapture?.(ev.pointerId);
        } catch (_) { /* ignore */ }
      };

      const onPointerMove = (ev) => {
        if (!tracking) return;
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        if (!axis) {
          if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
          axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
        }
        if (axis === 'x') {
          ev.preventDefault();
        }
      };

      const onPointerUp = (ev) => {
        if (!tracking) return;
        tracking = false;
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        try {
          root.releasePointerCapture?.(ev.pointerId);
        } catch (_) { /* ignore */ }
        if (axis === 'x' && Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) {
          swiped = true;
          dictSenseSuppressClickUntil = Date.now() + 350;
          if (dx < 0) setDictSensePage(dictSenseState.index + 1);
          else setDictSensePage(dictSenseState.index - 1);
        }
        axis = null;
      };

      const onPointerCancel = () => {
        tracking = false;
        axis = null;
      };

      const onKeyDown = (ev) => {
        if (ev.key === 'ArrowLeft') {
          ev.preventDefault();
          setDictSensePage(dictSenseState.index - 1);
        } else if (ev.key === 'ArrowRight') {
          ev.preventDefault();
          setDictSensePage(dictSenseState.index + 1);
        }
      };

      const onClickCapture = (ev) => {
        if (swiped || Date.now() < dictSenseSuppressClickUntil) {
          ev.stopPropagation();
          ev.preventDefault();
          swiped = false;
        }
      };

      root.addEventListener('pointerdown', onPointerDown);
      root.addEventListener('pointermove', onPointerMove, { passive: false });
      root.addEventListener('pointerup', onPointerUp);
      root.addEventListener('pointercancel', onPointerCancel);
      root.addEventListener('keydown', onKeyDown);
      root.addEventListener('click', onClickCapture, true);

      dictSenseSwipeCleanup = () => {
        root.removeEventListener('pointerdown', onPointerDown);
        root.removeEventListener('pointermove', onPointerMove);
        root.removeEventListener('pointerup', onPointerUp);
        root.removeEventListener('pointercancel', onPointerCancel);
        root.removeEventListener('keydown', onKeyDown);
        root.removeEventListener('click', onClickCapture, true);
      };
    }

    function showTranslationPopup(wordObj, revealAnswer = false, options = {}) {
      if (!wordObj) return;
      const {
        minReadMs = 3200,
        pauseAfterMs = 250,
        readDefinitionAloud = false,
        onComplete = null,
        cancelAnchorIntro = true,
        /** Stay open until the user taps the overlay (default). */
        holdUntilDismiss = true
      } = options;

      if (cancelAnchorIntro) {
        anchorIntroRunId++;
      }

      initAudio();
      clearDictKaraoke();
      detachDictSenseSwipe();
      if (transHideTimer) {
        clearTimeout(transHideTimer);
        transHideTimer = null;
      }
      transDismissCallback = onComplete;

      const full = isFullDictionary(wordObj, revealAnswer);
      // Trait TTS cue — answer mode only (would spoil the sort).
      const showTrait = !!revealAnswer;
      const dictEntry = dictEntryForWord(wordObj);
      const pages = buildDictionaryReadings(dictEntry);
      const fallbackGloss = dictionaryDefinition(wordObj);
      const resolvedPages =
        pages.length > 0
          ? pages
          : Object.freeze([
              Object.freeze({
                id: 'sense:fallback',
                kind: 'sense',
                gloss: fallbackGloss,
                examples: Object.freeze([]),
                article: ['der', 'die', 'das'].includes(wordObj.trait)
                  ? wordObj.trait
                  : null,
                pluralForm: wordObj.pluralForm || null,
                pluralEnding: wordObj.pluralEnding || null,
                hasUmlaut: !!wordObj.hasUmlaut,
                browseOnly: false,
                primary: true,
              }),
            ]);
      const primaryIndex = Math.max(
        0,
        resolvedPages.findIndex((p) => p.primary),
      );
      dictSenseState = {
        wordObj,
        revealAnswer,
        full,
        pages: resolvedPages,
        index: primaryIndex >= 0 ? primaryIndex : 0,
        flags: null,
        pluralSurface: false,
      };

      const definitionText = applyDictSensePage();
      fillDictionaryScoreBreakdown(wordObj);
      attachDictSenseSwipe();
      prepareDictionaryKaraoke(wordObj, showTrait);

      // Don't let the opening long-press also select dictionary text (iOS).
      deferDictTextSelectUntilIdle();

      elTransPopover.classList.remove('hidden');
      requestAnimationFrame(() => {
        elTransCard.classList.remove('scale-95', 'opacity-0');
        elTransCard.classList.add('scale-100', 'opacity-100');
        scheduleWordScroll(elTransCard);
      });

      transOpenedAt = Date.now();
      transSpeechDone = false;
      const popupRunId = anchorIntroRunId;

      const scheduleFadeOutAfterMinRead = () => {
        if (holdUntilDismiss) return;
        if (popupRunId !== anchorIntroRunId) return;
        const elapsed = Date.now() - transOpenedAt;
        const remaining = Math.max(pauseAfterMs, minReadMs - elapsed);
        transHideTimer = setTimeout(() => {
          if (popupRunId !== anchorIntroRunId) return;
          hideTranslationPopup();
        }, remaining);
      };

      // Dictionary opens silent; the user taps karaoke or an example to hear it.
      void definitionText;
      void readDefinitionAloud;
      void popupRunId;
      transSpeechDone = true;
      scheduleFadeOutAfterMinRead();
    }

    function dictionaryKaraokePhrase(wordObj, includeArticle) {
      const speakPlural =
        !!includeArticle &&
        dictSenseState?.wordObj === wordObj &&
        !!dictSenseState.pluralSurface;
      if (speakPlural) {
        return { phrase: dictionarySurfacePhrase(wordObj), ignoreSingularMeta: true };
      }
      if (includeArticle && isCategoryLabelDomain(wordObj.domain)) {
        return { phrase: formatSpokenPhrase(wordObj, true), ignoreSingularMeta: false };
      }
      return {
        phrase: formatSpokenPhrase(wordObj, includeArticle),
        ignoreSingularMeta: false,
      };
    }

    /** Show resting dictionary karaoke without speaking. */
    function prepareDictionaryKaraoke(wordObj, includeArticle) {
      if (!wordObj) return;
      setKaraokeReplay('trans-karaoke', () =>
        speakDictionaryCard(wordObj, includeArticle, null)
      );
      const { phrase, ignoreSingularMeta } = dictionaryKaraokePhrase(wordObj, includeArticle);
      if (!phrase) return;
      const syllables = karaokeSyllablesForPhrase(phrase, {
        compound: ignoreSingularMeta ? null : wordObj?.compound || null,
      });
      const nodes = mountDictKaraoke(syllables, 'trans-karaoke');
      karaokeSessionByRoot['trans-karaoke'] = {
        beats: syllables,
        nodes,
        phoneticOpts: {
          phonetic: ignoreSingularMeta ? null : wordObj?.phonetic ?? null,
          phoneticOverrides: PHONETIC_OVERRIDES,
        },
        shownAt: 0,
        mode: null,
      };
    }

    function speakDictExample() {
      const el = document.getElementById('trans-example');
      const text = String(el?.textContent || '').trim();
      if (!el || !text || el.classList.contains('hidden')) return;
      if (!appState.speechEnabled) return;
      stopSpeech();
      markDictTtsActive(el);
      const gen = ++piperSpeakGen;
      const done = () => {
        if (gen !== piperSpeakGen) return;
        el.classList.remove('is-tts-active');
      };
      try {
        void unlockPiperAudio();
        initAudio();
      } catch (_) { /* ignore */ }
      speakGermanUtterance(text, gen, done, {
        onStart: () => {
          if (gen === piperSpeakGen) markDictTtsActive(el);
        },
      });
    }

    /** Dictionary popup TTS — lemma karaoke (Schnapp timing) after optional trait label. */
    function speakDictionaryCard(wordObj, includeArticle, onDone = null) {
      if (!appState.speechEnabled || !wordObj) {
        if (onDone) onDone();
        return;
      }

      // User replay restarts the German karaoke path (no auto-dismiss side effects).
      setKaraokeReplay('trans-karaoke', () =>
        speakDictionaryCard(wordObj, includeArticle, null)
      );

      const gen = ++piperSpeakGen;
      clearKaraokeTimers(dictKaraokeTimers);

      try {
        void unlockPiperAudio();
        initAudio();
      } catch (_) { /* ignore */ }

      const headerEl = document.getElementById('trans-header-line');
      markDictTtsActive(headerEl);
      const finish = () => {
        if (gen !== piperSpeakGen) return;
        headerEl?.classList.remove('is-tts-active');
        if (onDone) onDone();
      };

      // Plurals dictionary: karaoke the same surface as the header ("die Zeitungen").
      // Require includeArticle so a bare-lemma call can't leak the plural while the popup is open.
      const speakPlural =
        !!includeArticle &&
        dictSenseState?.wordObj === wordObj &&
        !!dictSenseState.pluralSurface;

      if (speakPlural) {
        speakGermanWithKaraoke(dictionarySurfacePhrase(wordObj), wordObj, gen, finish);
        return;
      }

      if (includeArticle && isCategoryLabelDomain(wordObj.domain)) {
        const label = categorySpokenLabel(wordObj);
        const word = formatSpokenPhrase(wordObj, true);
        if (!label) {
          speakGermanWithKaraoke(word, wordObj, gen, finish);
          return;
        }
        speakGermanUtterance(label, gen, () => {
          if (gen !== piperSpeakGen) return;
          setTimeout(() => {
            if (gen !== piperSpeakGen) return;
            speakGermanWithKaraoke(word, wordObj, gen, finish);
          }, 420);
        });
        return;
      }

      const phrase = formatSpokenPhrase(wordObj, includeArticle);
      speakGermanWithKaraoke(phrase, wordObj, gen, finish);
    }

    function setColumnHighlight(side) {
      highlightedSide = side;
      if (!currentRound) return;

      const applyColClass = (colEl, colSide, trait) => {
        const st = TRAIT_STYLES[trait];
        const active = highlightedSide === colSide ? ' col-intro-highlight' : '';
        // Always keep a soft trait wash so columns aren't flat gray.
        colEl.className = `wm-col rounded-2xl border-2 flex flex-col overflow-hidden transition-all duration-200 ${st.colTint}${active}`;
      };

      applyColClass(elColLeft, 'left', currentRound.leftTrait);
      applyColClass(elColRight, 'right', currentRound.rightTrait);

      if (!isChecked) {
        highlightRevealWord(side, side === 'left' ? currentRound.leftAnchor?.id : currentRound.rightAnchor?.id);
      }
    }

    function announceColumnAnchor(side, onComplete = null, runId = null) {
      if (!currentRound) return;
      const anchorWord = side === 'left' ? currentRound.leftAnchor : currentRound.rightAnchor;
      if (!anchorWord) {
        if (onComplete) onComplete();
        return;
      }

      // Header already shows trait + gloss; counting this as taught for future Learning sortables.
      markIntroduced(anchorWord.id);
      saveState();

      const activeRunId = runId !== null ? runId : ++anchorIntroRunId;
      initAudio();
      hideTranslationPopup();
      if (isChecked) {
        setColumnHighlight(null);
        highlightRevealWord(side, anchorWord.id);
      } else {
        setColumnHighlight(side);
      }

      speakGermanWord(anchorWord, true, () => {
        if (activeRunId !== anchorIntroRunId) return;
        setTimeout(() => {
          if (activeRunId !== anchorIntroRunId) return;
          setColumnHighlight(null);
          if (isChecked) clearRevealHighlights();
          if (onComplete) onComplete();
        }, 320);
      });
    }

    function playNewRoundAnchorIntro() {
      const runId = ++anchorIntroRunId;
      const sides = [];
      if (currentRound?.leftAnchor) sides.push('left');
      if (currentRound?.rightAnchor) sides.push('right');
      if (sides.length === 0) return;

      const showStep = (idx) => {
        if (runId !== anchorIntroRunId || activeScreen !== 'game' || isChecked) {
          setColumnHighlight(null);
          return;
        }
        if (idx >= sides.length) {
          setColumnHighlight(null);
          return;
        }

        announceColumnAnchor(sides[idx], () => {
          if (runId !== anchorIntroRunId || activeScreen !== 'game' || isChecked) return;
          setTimeout(() => showStep(idx + 1), 220);
        }, runId);
      };

      showStep(0);
    }

    function hideTranslationPopup() {
      if (transHideTimer) {
        clearTimeout(transHideTimer);
        transHideTimer = null;
      }
      setDictPackMenuOpen(false);
      detachDictSenseSwipe();
      dictSenseState = null;
      clearDictKaraoke();
      cleanupDictSelectArm();
      clearWindowSelection();
      const cb = transDismissCallback;
      transDismissCallback = null;
      elTransCard.classList.remove('scale-100', 'opacity-100');
      elTransCard.classList.add('scale-95', 'opacity-0');
      setTimeout(() => {
        elTransPopover.classList.add('hidden');
        // Ready for next open; selection re-armed only after that gesture settles.
        elTransCard.classList.add('wm-selectable');
        if (cb) cb();
      }, 180);
    }

    /** True when the user has highlighted text (don't treat release as a dismiss tap). */
    function hasTextSelection() {
      const sel = window.getSelection?.();
      if (!sel || sel.isCollapsed) return false;
      return String(sel.toString() || '').trim().length > 0;
    }

    function bindDictExampleSpeak(el) {
      if (!el) return;
      const play = (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        if (hasTextSelection()) return;
        speakDictExample();
      };
      el.addEventListener('click', play);
      el.addEventListener('keydown', (ev) => {
        if (ev.key !== 'Enter' && ev.key !== ' ') return;
        play(ev);
      });
    }
    bindDictExampleSpeak(document.getElementById('trans-example'));

    elTransPopover?.addEventListener('click', (ev) => {
      // Selecting/copying dictionary text ends with a click — keep the card open.
      if (hasTextSelection()) return;
      // Sense swipe ends with a synthetic click — keep the card open.
      if (Date.now() < dictSenseSuppressClickUntil) return;
      const menu = document.getElementById('trans-pack-menu');
      if (menu && !menu.hasAttribute('hidden')) {
        // First tap closes the gear menu; don't dismiss the dictionary yet.
        if (!ev.target?.closest?.('#trans-pack-wrap')) {
          setDictPackMenuOpen(false);
          return;
        }
      }
      anchorIntroRunId++;
      revealSequenceRunId++;
      clearRevealHighlights();
      stopSpeech();
      hideTranslationPopup();
    });

    const LONG_PRESS_MS = 480;

    /**
     * Short vs long press (pointer events).
     * Long-press cancels short; movement cancels the pending long-press.
     */
    function bindShortLongPress(el, { onShort = null, onLong = null } = {}) {
      if (!el) return;
      let timer = null;
      let longFired = false;
      let startX = 0;
      let startY = 0;
      let activePointer = null;

      const clearTimer = () => {
        if (timer) {
          clearTimeout(timer);
          timer = null;
        }
      };

      el.addEventListener('contextmenu', (e) => e.preventDefault());

      el.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        activePointer = e.pointerId;
        longFired = false;
        startX = e.clientX;
        startY = e.clientY;
        clearTimer();
        if (onLong) {
          timer = setTimeout(() => {
            timer = null;
            longFired = true;
            onLong(e);
          }, LONG_PRESS_MS);
        }
      });

      el.addEventListener('pointermove', (e) => {
        if (activePointer !== e.pointerId || !timer) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (dx * dx + dy * dy > 36) clearTimer();
      });

      const endPress = (e) => {
        if (activePointer !== e.pointerId) return;
        const releasedEarly = !!timer;
        const wasLong = longFired;
        clearTimer();
        activePointer = null;
        longFired = false;
        // Long-press already handled — don't let a bubbled short hit the column.
        if (wasLong) {
          e.stopPropagation();
          return;
        }
        if (onShort && (releasedEarly || !onLong)) {
          onShort(e);
        }
      };

      el.addEventListener('pointerup', endPress);
      el.addEventListener('pointercancel', (e) => {
        if (activePointer !== e.pointerId) return;
        clearTimer();
        activePointer = null;
        longFired = false;
      });
    }

    function handleColumnShortPress(side) {
      if (!currentRound) return;
      if (isChecked) {
        revealSequenceRunId++;
        clearRevealHighlights();
        announceColumnAnchor(side);
        return;
      }
      const pending = currentUnsortedWord();
      if (pending) assignWord(pending.id, side);
    }

    /**
     * Tap anywhere on a column (except an already-sorted chip) to place the
     * current unsorted word. Chips stopPropagation and unassign themselves.
     * Use click (not pointer short-press) so empty scroll areas + headers work.
     */
    function bindColumnSurfacePress(colEl, side) {
      if (!colEl || colEl.dataset.pressBound === '1') return;
      colEl.dataset.pressBound = '1';
      colEl.style.touchAction = 'manipulation';
      colEl.style.cursor = 'pointer';
      colEl.addEventListener('click', (e) => {
        if (e.target.closest('[data-col-item-id]')) return;
        // Long-press on learning card sets this so we don't also place.
        if (colEl.dataset.suppressPlace === '1') {
          delete colEl.dataset.suppressPlace;
          return;
        }
        handleColumnShortPress(side);
      });
    }

    // Tap anywhere on a column (not a sorted chip) sorts the pending word into it.
    bindColumnSurfacePress(elColLeft, 'left');
    bindColumnSurfacePress(elColRight, 'right');

    /** Apply className without background transitions bleeding between words. */
    function snapClassName(el, className) {
      if (!el) return;
      el.style.transition = 'none';
      el.className = className;
      void el.offsetWidth;
      el.style.transition = '';
    }

    function restoreHighlightRoot(el) {
      if (!el) return;
      const normal = (el.dataset.normalClass || '')
        .replace(/\bword-announce-highlight\b/g, '')
        .replace(/\bwm-reveal-quiet\b/g, '')
        .replace(/\bwm-inv-\S+/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      if (normal) {
        snapClassName(el, normal);
      } else {
        el.style.transition = 'none';
        [...el.classList].forEach((c) => {
          if (c.startsWith('wm-inv-') || c === 'word-announce-highlight' || c === 'wm-reveal-quiet') {
            el.classList.remove(c);
          }
        });
        void el.offsetWidth;
        el.style.transition = '';
      }
      const badgeEl = el.querySelector('[data-anchor-badge]');
      if (badgeEl && badgeEl.dataset.normalClass) {
        snapClassName(badgeEl, badgeEl.dataset.normalClass);
      }
      const wordEl = el.querySelector('[data-anchor-word]');
      if (wordEl && wordEl.dataset.normalClass) {
        snapClassName(wordEl, wordEl.dataset.normalClass);
      }
      const defEl = el.querySelector('[data-anchor-def]');
      if (defEl && defEl.dataset.normalClass) {
        snapClassName(defEl, defEl.dataset.normalClass);
        defEl.style.color = 'var(--muted)';
      }
      scheduleWordScroll(el);
    }

    function stripAllInvertedRevealPaint() {
      document.querySelectorAll('[class*="wm-inv-"]').forEach((el) => {
        if (el.dataset.normalClass) {
          restoreHighlightRoot(el);
          return;
        }
        el.style.transition = 'none';
        [...el.classList].forEach((c) => {
          if (c.startsWith('wm-inv-') || c === 'word-announce-highlight') {
            el.classList.remove(c);
          }
        });
        void el.offsetWidth;
        el.style.transition = '';
      });
    }

    function clearRevealQuiets() {
      document.querySelectorAll('.wm-reveal-quiet').forEach((el) => {
        el.classList.remove('wm-reveal-quiet');
      });
    }

    function clearRevealHighlights() {
      highlightedWordId = null;
      const roots = new Set();
      if (highlightedRootEl) roots.add(highlightedRootEl);
      document.querySelectorAll('.word-announce-highlight').forEach((el) => roots.add(el));
      roots.forEach((el) => restoreHighlightRoot(el));
      highlightedRootEl = null;
      stripAllInvertedRevealPaint();
      clearRevealQuiets();
    }

    function quietOtherRevealCards(activeEl) {
      clearRevealQuiets();
      if (!isChecked) return;
      const cards = [
        ...document.querySelectorAll('[data-anchor-card]'),
        ...document.querySelectorAll('[data-col-item-id]')
      ];
      cards.forEach((el) => {
        if (el !== activeEl) el.classList.add('wm-reveal-quiet');
      });
    }

    /** Swap fill/text colors in place — keep border width, padding, radius intact. */
    function paintInvertedHighlight(el, invBgToken) {
      if (!el) return;
      el.style.transition = 'none';
      const inv = String(invBgToken || '')
        .split(/\s+/)
        .find((c) => c.startsWith('wm-inv-'));
      [...el.classList].forEach((c) => {
        if (
          c === 'wm-surface' ||
          c.startsWith('wm-card-') ||
          c.startsWith('wm-miss-') ||
          c.startsWith('wm-inv-') ||
          c === 'word-announce-highlight' ||
          c === 'wm-reveal-quiet'
        ) {
          el.classList.remove(c);
        }
      });
      if (inv) el.classList.add(inv);
      el.classList.add('word-announce-highlight');
      void el.offsetWidth;
      el.style.transition = '';
    }

    function highlightRevealWord(side, wordId) {
      clearRevealHighlights();
      highlightedWordId = wordId;
      if (!side || !wordId) return;

      const anchorObj = side === 'left' ? currentRound?.leftAnchor : currentRound?.rightAnchor;
      if (anchorObj && anchorObj.id === wordId) {
        const st = TRAIT_STYLES[anchorObj.trait];
        const headerEl = side === 'left' ? elColLeftHeader : elColRightHeader;
        const anchorCard = headerEl.querySelector('[data-anchor-card]');
        if (anchorCard) {
          if (!anchorCard.dataset.normalClass) {
            anchorCard.dataset.normalClass = anchorCard.className
              .replace(/\bword-announce-highlight\b/g, '')
              .replace(/\bwm-reveal-quiet\b/g, '')
              .replace(/\bwm-inv-\S+/g, '')
              .replace(/\s+/g, ' ')
              .trim();
          }
          highlightedRootEl = anchorCard;
          paintInvertedHighlight(anchorCard, st.cardInvertedBg);
          const badgeEl = anchorCard.querySelector('[data-anchor-badge]');
          if (badgeEl) {
            if (!badgeEl.dataset.normalClass) {
              badgeEl.dataset.normalClass = badgeEl.className;
            }
            snapClassName(badgeEl, `wm-anchor-pill ${st.badgeInvertedBg}`);
          }
          const wordEl = anchorCard.querySelector('[data-anchor-word]');
          if (wordEl) {
            if (!wordEl.dataset.normalClass) wordEl.dataset.normalClass = wordEl.className;
            wordEl.classList.add('text-white');
          }
          const defEl = anchorCard.querySelector('[data-anchor-def]');
          if (defEl) {
            defEl.style.color = 'rgba(255,255,255,0.92)';
          }
          quietOtherRevealCards(anchorCard);
          scheduleWordScroll(anchorCard);
        }
        return;
      }

      const colContainer = side === 'left' ? elColLeftItems : elColRightItems;
      const itemEl = colContainer.querySelector(`[data-col-item-id="${CSS.escape(wordId)}"]`);
      const itemObj = currentRound?.items.find(i => i.id === wordId);
      if (itemEl && itemObj) {
        const st = TRAIT_STYLES[itemObj.trait];
        if (!itemEl.dataset.normalClass) {
          itemEl.dataset.normalClass = itemEl.className
            .replace(/\bword-announce-highlight\b/g, '')
            .replace(/\bwm-reveal-quiet\b/g, '')
            .replace(/\bwm-inv-\S+/g, '')
            .replace(/\banimate-slide-to-(left|right)\b/g, '')
            .replace(/\s+/g, ' ')
            .trim();
        }
        highlightedRootEl = itemEl;
        paintInvertedHighlight(itemEl, st.cardInvertedBg);
        quietOtherRevealCards(itemEl);
        scheduleWordScroll(itemEl);
        itemEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }


    function playRevealColumnSequence() {
      const runId = ++revealSequenceRunId;
      if (!currentRound) return;

      const steps = [];
      if (currentRound.leftAnchor) {
        steps.push({ side: 'left', wordObj: currentRound.leftAnchor });
      }
      currentRound.items
        .filter(item => item.assignedSide === 'left')
        .forEach(item => steps.push({ side: 'left', wordObj: item }));

      if (currentRound.rightAnchor) {
        steps.push({ side: 'right', wordObj: currentRound.rightAnchor });
      }
      currentRound.items
        .filter(item => item.assignedSide === 'right')
        .forEach(item => steps.push({ side: 'right', wordObj: item }));

      if (steps.length === 0) return;

      let stepGate = 0;

      const speakStepNow = (idx) => {
        if (runId !== revealSequenceRunId || activeScreen !== 'game' || !isChecked) {
          setColumnHighlight(null);
          clearRevealHighlights();
          return;
        }
        if (idx >= steps.length) {
          setColumnHighlight(null);
          clearRevealHighlights();
          return;
        }

        const myGate = ++stepGate;
        const { side, wordObj } = steps[idx];
        // Answer mode: highlight only the spoken word — not the whole column.
        setColumnHighlight(null);
        highlightRevealWord(side, wordObj.id);

        let advanced = false;
        const advance = () => {
          if (advanced) return;
          advanced = true;
          if (runId !== revealSequenceRunId || myGate !== stepGate) return;
          if (activeScreen !== 'game' || !isChecked) return;
          const nextStep = steps[idx + 1];
          const pauseMs = nextStep && nextStep.side !== side ? 520 : 320;
          setTimeout(() => {
            if (runId !== revealSequenceRunId || myGate !== stepGate) return;
            speakStepNow(idx + 1);
          }, pauseMs);
        };

        // Case / plurals: category label only for anchors + Learning words; later words bare.
        // Noun gender: keep article on every answer-mode readout.
        const speakCategory =
          isCategoryLabelDomain(wordObj.domain)
            ? (wordObj === currentRound.leftAnchor
              || wordObj === currentRound.rightAnchor
              || isLearningWord(wordObj))
            : true;
        speakGermanWord(wordObj, speakCategory, advance);
      };

      speakStepNow(0);
    }

    function setScreenVisible(el, on) {
      if (!el) return;
      el.classList.toggle('is-active', !!on);
      el.classList.toggle('hidden', !on); // keep for any legacy selectors
    }

    function isPlayingScreen(screenName = activeScreen) {
      return screenName === 'sprint' || screenName === 'meaning' || screenName === 'game';
    }

    function showScreen(screenName) {
      activeScreen = screenName;
      anchorIntroRunId++;
      revealSequenceRunId++;
      setColumnHighlight(null);
      clearRevealHighlights();
      stopSpeech();
      hideTranslationPopup();
      // Drop soft-keyboard scroll lock when leaving / switching screens.
      document.getElementById('meaning-type-input')?.blur();
      document.documentElement.classList.remove('wm-kb-open');
      setScreenVisible(elIntroScreen, false);
      setScreenVisible(elSprintScreen, false);
      setScreenVisible(elMeaningScreen, false);
      setScreenVisible(elGameScreen, false);

      if (screenName === 'intro') {
        renderAppShell();
        updateHeaderAndLegend();
      } else if (screenName === 'sprint') {
        document.body.classList.add('is-playing');
        setScreenVisible(elSprintScreen, true);
      } else if (screenName === 'meaning') {
        document.body.classList.add('is-playing');
        setScreenVisible(elMeaningScreen, true);
      } else if (screenName === 'game') {
        document.body.classList.add('is-playing');
        setScreenVisible(elGameScreen, true);
        startNewRound();
      }
      renderSyncStatus();
    }

    function startNewRound() {
      isChecked = false;
      nextRoundTransitioning = false;
      assignmentStack = [];
      resetAnswerModeLayout();
      anchorIntroRunId++;
      revealSequenceRunId++;
      setColumnHighlight(null);
      clearRevealHighlights();
      stopSpeech();
      hideTranslationPopup();
      currentRound = generateRound();
      if (!currentRound) {
        console.warn('[wort2] generateRound returned no round');
        // Stay on the game screen with a graceful choice instead of dumping to setup.
        if (elPrimaryBtn) {
          elPrimaryBtn.classList.add('hidden');
          elPrimaryBtn.disabled = true;
        }
        showPoolExhaustedPanel({ canReview: !dealRelaxed });
        updateHeaderAndLegend();
        return;
      }
      hidePoolExhaustedPanel();
      renderBoard();
      // Column headers reveal trait + gloss immediately — teach before any sortable use.
      if (currentRound?.leftAnchor) markIntroduced(currentRound.leftAnchor.id);
      if (currentRound?.rightAnchor) markIntroduced(currentRound.rightAnchor.id);
      saveState();
      updateHeaderAndLegend();
      // Defer TTS until the game screen has painted (Safari freezes on sync unlock).
      requestAnimationFrame(() => {
        setTimeout(() => {
          if (activeScreen !== 'game' || isChecked) return;
          playNewRoundAnchorIntro();
        }, 0);
      });
    }

    /** Match left/right learning footers to the taller of the two. */
    function equalizeColumnAnchorFooters() {
      const left = elColLeftHeader;
      const right = elColRightHeader;
      if (!left || !right) return;

      left.style.minHeight = '';
      right.style.minHeight = '';
      const leftDef = left.querySelector('[data-anchor-def]');
      const rightDef = right.querySelector('[data-anchor-def]');
      if (leftDef) leftDef.style.minHeight = '';
      if (rightDef) rightDef.style.minHeight = '';

      // Force layout, then pad defs and footers to the max of either side.
      void left.offsetHeight;
      const defH = Math.max(leftDef?.offsetHeight || 0, rightDef?.offsetHeight || 0);
      if (leftDef && rightDef && defH > 0) {
        leftDef.style.minHeight = `${defH}px`;
        rightDef.style.minHeight = `${defH}px`;
      }

      const footerH = Math.max(left.offsetHeight, right.offsetHeight);
      if (footerH > 0) {
        left.style.minHeight = `${footerH}px`;
        right.style.minHeight = `${footerH}px`;
      }
    }

    function finalizeColumnHeaders() {
      // Double rAF: marquee wrap mutates DOM; equalize after that layout settles.
      scheduleWordScroll(elColLeftHeader);
      scheduleWordScroll(elColRightHeader);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => equalizeColumnAnchorFooters());
      });
    }

    function renderBoard() {
      renderColumnHeader(elColLeftHeader, currentRound.leftTrait, currentRound.leftAnchor, 'left');
      renderColumnHeader(elColRightHeader, currentRound.rightTrait, currentRound.rightAnchor, 'right');
      finalizeColumnHeaders();

      setColumnHighlight(null);

      renderColumnItems(elColLeftItems, 'left');
      renderColumnItems(elColRightItems, 'right');
      renderUnsortedQueue();
      updatePrimaryButtonState();
    }

    function currentUnsortedWord() {
      if (!currentRound || isChecked) return null;
      return currentRound.items.find(item => item.assignedSide === null) || null;
    }

    function renderColumnHeader(containerEl, trait, anchorWord, side) {
      const st = TRAIT_STYLES[trait];
      const placing = !!currentUnsortedWord();
      const edgeClass = answerLayoutActive ? 'border-b rounded-t-2xl' : 'border-t rounded-b-2xl';
      containerEl.className = `p-2.5 ${edgeClass} shrink-0 cursor-pointer select-none transition-colors flex flex-col ${st.headerBg}`;
      containerEl.setAttribute('role', 'button');
      containerEl.setAttribute(
        'aria-label',
        placing ? `Place word in ${st.subLabel} column` : `${st.subLabel} column anchor`
      );

      const defText = anchorWord ? dictionaryDefinition(anchorWord) : '';
      const normalCardClass = 'wm-surface wm-anchor-card rounded-xl px-2.5 py-2.5 active:scale-[0.98]';
      const normalBadgeClass = `wm-anchor-pill ${st.badgeBg}`;
      const normalWordClass = 'wm-display wm-anchor-word wm-word-scroll';
      const normalDefClass = 'wm-anchor-def';
      const normalLabelClass = `text-[11px] font-bold tracking-tight ${st.titleText} mt-1.5`;
      const pluralsDomain = appState.domain === 'plurals';
      // Plurals: ending is color-coded on the word (no trait pill). Other domains keep the pill.
      const badgeHtml = pluralsDomain
        ? ''
        : `<span data-anchor-badge="true" data-normal-class="${normalBadgeClass}" class="${normalBadgeClass}">${trait}</span>`;
      const anchorWordHtml = formatDisplayWordHtml(anchorWord, {
        showEnding: pluralsDomain,
        // Reveal umlaut mutations once answers are shown (and on post-Check anchors).
        highlightUmlaut: pluralsDomain && isChecked,
      });

      // Bigger learning card: pill alone, then word, then gloss
      containerEl.style.minHeight = '';
      containerEl.innerHTML = `
        ${anchorWord ? `
          <div data-anchor-card="true" data-normal-class="${normalCardClass}" class="${normalCardClass}">
            ${badgeHtml}
            <span data-anchor-word="true" data-normal-class="${normalWordClass}" class="${normalWordClass}">${anchorWordHtml}</span>
            <p data-anchor-def="true" data-normal-class="${normalDefClass}" class="${normalDefClass}" style="color:var(--muted)">${defText}</p>
          </div>
        ` : ''}
        <span class="${normalLabelClass}">${st.subLabel}</span>
      `;

      // Short-press on the learning card / header places the pending word (column click).
      // Long-press → dictionary (and suppress the following click so we don't also place).
      containerEl.onclick = null;
      const anchorCard = containerEl.querySelector('[data-anchor-card]');
      if (anchorCard && anchorWord) {
        anchorCard.style.touchAction = 'manipulation';
        const colEl = side === 'left' ? elColLeft : elColRight;
        bindShortLongPress(anchorCard, {
          onLong: (e) => {
            e.stopPropagation();
            if (colEl) {
              colEl.dataset.suppressPlace = '1';
              setTimeout(() => {
                if (colEl.dataset.suppressPlace === '1') delete colEl.dataset.suppressPlace;
              }, 600);
            }
            revealSequenceRunId++;
            clearRevealHighlights();
            showTranslationPopup(anchorWord, true);
          }
        });
      }
    }

    function suppressColumnPlaceFromChip(chipEl) {
      const colEl = chipEl?.closest?.('.wm-col');
      if (!colEl) return;
      // Chip removal on pointerup lets the following click hit the column and
      // re-place the word — block that one place.
      colEl.dataset.suppressPlace = '1';
      setTimeout(() => {
        if (colEl.dataset.suppressPlace === '1') delete colEl.dataset.suppressPlace;
      }, 450);
    }

    function bindColumnItemClick(el, itemObj) {
      el.style.touchAction = 'manipulation';
      el.style.userSelect = 'none';
      el.style.webkitUserSelect = 'none';
      el.style.position = 'relative';
      el.style.zIndex = '3';

      // Keep column-level sort from seeing presses on chips (bubble steal).
      el.addEventListener('pointerdown', (e) => e.stopPropagation());
      el.addEventListener('pointerup', (e) => e.stopPropagation());
      el.addEventListener('pointercancel', (e) => e.stopPropagation());

      let suppressClick = false;
      bindShortLongPress(el, {
        onShort: (e) => {
          e.stopPropagation();
          suppressClick = true;
          if (isChecked) {
            revealSequenceRunId++;
            setColumnHighlight(null);
            clearRevealHighlights();
            showTranslationPopup(itemObj, true);
            return;
          }
          suppressColumnPlaceFromChip(el);
          unassignWord(itemObj.id);
        },
        onLong: (e) => {
          e.stopPropagation();
          suppressClick = true;
          suppressColumnPlaceFromChip(el);
          revealSequenceRunId++;
          setColumnHighlight(null);
          clearRevealHighlights();
          showTranslationPopup(itemObj, !!isChecked);
        }
      });

      // Click fallback — recovers unassign if pointer short-press was canceled mid-gesture.
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        if (suppressClick) {
          suppressClick = false;
          return;
        }
        if (isChecked) {
          revealSequenceRunId++;
          setColumnHighlight(null);
          clearRevealHighlights();
          showTranslationPopup(itemObj, true);
          return;
        }
        suppressColumnPlaceFromChip(el);
        unassignWord(itemObj.id);
      });
    }

    /** Append one placed chip without rebuilding sibling chips (avoids blink). */
    function appendPlacedColumnItem(containerEl, item, side, { animate = false } = {}) {
      const el = document.createElement('div');
      el.dataset.colItemId = item.id;
      el.dataset.colSide = side;
      el.className = `word-row-spring cursor-pointer wm-surface rounded-xl px-2.5 py-1.5 flex items-center justify-between gap-1.5 min-w-0${animate ? ' slot-enter' : ''}`;
      el.title = '';
      el.innerHTML = `<span class="text-sm font-bold wm-word-scroll flex-1">${formatSortingWordHtml(item, { columnTrait: columnTraitForSide(side) })}</span>`;
      bindColumnItemClick(el, item);
      containerEl.appendChild(el);
      scheduleWordScroll(el);
      return el;
    }

    function renderColumnItems(containerEl, side, { enterId = null } = {}) {
      const assigned = currentRound.items.filter(item => item.assignedSide === side);

      if (assigned.length === 0) {
        containerEl.innerHTML = '';
        return;
      }

      containerEl.innerHTML = assigned.map(item => {
        if (!isChecked) {
          const enterClass = enterId && item.id === enterId ? ' slot-enter' : '';
          const colTrait = columnTraitForSide(side);
          return `
            <div data-col-item-id="${item.id}" data-col-side="${side}" class="word-row-spring cursor-pointer wm-surface rounded-xl px-2.5 py-1.5 flex items-center justify-between gap-1.5 min-w-0${enterClass}">
              <span class="text-sm font-bold wm-word-scroll flex-1">${formatSortingWordHtml(item, { columnTrait: colTrait })}</span>
            </div>
          `;
        } else {
          const trueStyle = TRAIT_STYLES[item.trait];
          const wasWrong = !!item.movedFromSide;
          const borderThickness = item.isCorrect ? 'border' : 'border-2';

          const animClass = wasWrong
            ? (side === 'right' ? 'animate-slide-to-right' : 'animate-slide-to-left')
            : '';

          const toneClass = wasWrong ? trueStyle.cardMissBg : trueStyle.cardRevealBg;
          const normalRevealClass = `cursor-pointer ${borderThickness} rounded-xl px-2.5 py-1.5 flex items-center gap-1.5 min-w-0 ${toneClass}`;
          const missMark = wasWrong
            ? '<span class="wm-miss-mark" aria-label="Incorrect"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 3l6 6M9 3L3 9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span>'
            : '';

          return `
            <div data-col-item-id="${item.id}" data-col-side="${side}" data-was-wrong="${wasWrong ? '1' : '0'}" data-normal-class="${normalRevealClass}" class="${normalRevealClass} ${animClass}">
              <span class="text-sm font-extrabold wm-word-scroll flex-1">${formatDisplayWordHtml(item, { showEnding: true, showArticle: true, highlightUmlaut: true })}</span>${missMark}
            </div>
          `;
        }
      }).join('');

      containerEl.querySelectorAll('[data-col-item-id]').forEach(el => {
        const itemId = el.dataset.colItemId;
        const itemObj = currentRound.items.find(i => i.id === itemId);
        bindColumnItemClick(el, itemObj);
      });
      scheduleWordScroll(containerEl);
    }

    function renderUnsortedQueue() {
      const unsorted = currentRound.items.filter(item => item.assignedSide === null);

      if (isChecked) {
        elUnsortedSection.classList.add('hidden');
        elUnsortedQueue.innerHTML = '';
        refreshColumnHeaderChrome();
        return;
      }

      elUnsortedSection.classList.remove('hidden');

      if (unsorted.length === 0) {
        elUnsortedSection.classList.add('hidden');
        elUnsortedQueue.innerHTML = '';
        refreshColumnHeaderChrome();
        return;
      }

      document.getElementById('unsorted-label').textContent = `Remaining: ${unsorted.length}`;
      const currentItem = unsorted[0];

      // Sort card: bare lemma only — article / plural ending appear after placing.
      elUnsortedQueue.innerHTML = `
        <div data-word-id="${currentItem.id}" class="wm-word-card rounded-2xl px-3 py-3 text-center select-none" style="touch-action:manipulation;-webkit-user-select:none;user-select:none">
          <p class="text-xl font-semibold wm-word-scroll">${formatDisplayWord(currentItem)}</p>
        </div>
      `;

      const cardEl = elUnsortedQueue.querySelector('[data-word-id]');
      if (cardEl) {
        bindShortLongPress(cardEl, {
          onLong: () => {
            showTranslationPopup(currentItem, false);
          }
        });
      }
      scheduleWordScroll(elUnsortedQueue);

      refreshColumnHeaderChrome();
    }

    /** Update place-vs-tap aria only — avoid rebuilding learning footers (blinks). */
    function refreshColumnHeaderChrome() {
      if (!currentRound) return;
      const placing = !!currentUnsortedWord();
      const pairs = [
        [elColLeftHeader, currentRound.leftTrait],
        [elColRightHeader, currentRound.rightTrait]
      ];
      pairs.forEach(([el, trait]) => {
        if (!el || !trait) return;
        const st = TRAIT_STYLES[trait];
        el.setAttribute(
          'aria-label',
          placing ? `Place word in ${st.subLabel} column` : `${st.subLabel} column anchor`
        );
      });
    }

    /** Most-recently placed word ids (for Backspace undo). Cleared each round. */
    let assignmentStack = [];

    function assignWord(wordId, side) {
      if (isChecked) return;
      const item = currentRound.items.find(w => w.id === wordId);
      if (!item) return;

      anchorIntroRunId++;
      setColumnHighlight(null);
      hideTranslationPopup();

      item.assignedSide = side;
      assignmentStack = assignmentStack.filter((id) => id !== wordId);
      assignmentStack.push(wordId);
      playSound('sort');

      const containerEl = side === 'left' ? elColLeftItems : elColRightItems;
      appendPlacedColumnItem(containerEl, item, side, { animate: true });
      renderUnsortedQueue();
      updatePrimaryButtonState();
      syncReadyLayout();
    }

    function unassignWord(wordId) {
      if (isChecked) return;
      const item = currentRound.items.find(w => w.id === wordId);
      if (!item) return;

      item.assignedSide = null;
      assignmentStack = assignmentStack.filter((id) => id !== wordId);
      playSound('sort');

      const el = document.querySelector(`[data-col-item-id="${CSS.escape(wordId)}"]`);
      if (el) el.remove();
      renderUnsortedQueue();
      updatePrimaryButtonState();
      syncReadyLayout();
    }

    /** Undo the last placed sort — returns chip to the remaining bucket. */
    function undoLastAssignment() {
      if (isChecked || !currentRound) return false;
      while (assignmentStack.length > 0) {
        const wordId = assignmentStack[assignmentStack.length - 1];
        const item = currentRound.items.find((w) => w.id === wordId);
        if (item && item.assignedSide !== null) {
          unassignWord(wordId);
          return true;
        }
        assignmentStack.pop();
      }
      return false;
    }

    function updatePrimaryButtonState() {
      const remaining = currentRound.items.filter(w => w.assignedSide === null).length;

      if (isChecked) {
        elPrimaryBtn.classList.remove('hidden');
        elPrimaryBtn.disabled = false;
        elPrimaryBtn.className = 'w-full py-3.5 px-4 wm-btn-primary active:scale-[0.99] text-sm transition flex items-center justify-center whitespace-nowrap';
        elPrimaryLabel.className = 'inline-flex items-center justify-center gap-1.5 whitespace-nowrap';
        elPrimaryLabel.innerHTML = '<span>Next Round</span><svg class="w-4 h-4 shrink-0 inline-block" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>';
        return;
      }

      if (remaining > 0) {
        elPrimaryBtn.classList.add('hidden');
        elPrimaryBtn.disabled = true;
      } else {
        elPrimaryBtn.classList.remove('hidden');
        elPrimaryBtn.disabled = false;
        elPrimaryBtn.className = 'w-full py-3.5 px-4 wm-btn-ok active:scale-[0.99] text-sm transition flex items-center justify-center gap-1.5 whitespace-nowrap';
        elPrimaryLabel.className = 'whitespace-nowrap';
        elPrimaryLabel.textContent = 'Check Answers';
      }
    }

    // =========================================================================
    // 6. CHECK ANSWERS, ANCHOR PROMOTION, AUTO-MOVE & SYMMETRIC SCORING
    // =========================================================================

    function columnLayoutParts() {
      return [
        { col: elColLeft, items: elColLeftItems, header: elColLeftHeader },
        { col: elColRight, items: elColRightItems, header: elColRightHeader }
      ];
    }

    /** FLIP learning anchors from column footers up to the top (still visible). */
    function enterAnswerModeLayout() {
      if (answerLayoutActive) return;
      answerLayoutActive = true;
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const parts = columnLayoutParts();

      // Only FLIP the header — transforming the items container desyncs chip hit-targets.
      const snapshots = parts.map(({ header }) => ({
        header,
        headerTop: header.getBoundingClientRect().top
      }));

      parts.forEach(({ col, items, header }) => {
        col.insertBefore(header, items);
        header.classList.remove('border-t', 'rounded-b-2xl');
        header.classList.add('border-b', 'rounded-t-2xl');
        items.style.transform = '';
        items.style.transition = '';
      });

      if (reduceMotion) {
        requestAnimationFrame(() => equalizeColumnAnchorFooters());
        return;
      }

      snapshots.forEach(({ header, headerTop }) => {
        const headerDy = headerTop - header.getBoundingClientRect().top;
        header.style.transition = 'none';
        header.style.transform = `translateY(${headerDy}px)`;
      });

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          snapshots.forEach(({ header }) => {
            header.style.transition = 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)';
            header.style.transform = '';
          });
          setTimeout(() => {
            snapshots.forEach(({ header }) => {
              header.style.transition = '';
              header.style.transform = '';
            });
            equalizeColumnAnchorFooters();
          }, 520);
        });
      });
    }

    /** Instant restore (new round / exit animation cleanup). */
    function resetAnswerModeLayout() {
      columnLayoutParts().forEach(({ col, items, header }) => {
        if (header.parentElement === col) col.appendChild(header);
        header.classList.remove('border-b', 'rounded-t-2xl');
        header.classList.add('border-t', 'rounded-b-2xl');
        header.style.transform = '';
        header.style.transition = '';
        items.style.transform = '';
        items.style.transition = '';
      });
      answerLayoutActive = false;
    }

    /** FLIP learning anchors back down when a word returns to the pile. */
    function exitReadyModeLayout() {
      if (!answerLayoutActive || isChecked) return;
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const parts = columnLayoutParts();

      const snapshots = parts.map(({ header }) => ({
        header,
        headerTop: header.getBoundingClientRect().top
      }));

      parts.forEach(({ col, items, header }) => {
        col.appendChild(header);
        header.classList.remove('border-b', 'rounded-t-2xl');
        header.classList.add('border-t', 'rounded-b-2xl');
        items.style.transform = '';
        items.style.transition = '';
      });
      answerLayoutActive = false;

      if (reduceMotion) {
        requestAnimationFrame(() => equalizeColumnAnchorFooters());
        return;
      }

      snapshots.forEach(({ header, headerTop }) => {
        const headerDy = headerTop - header.getBoundingClientRect().top;
        header.style.transition = 'none';
        header.style.transform = `translateY(${headerDy}px)`;
      });

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          snapshots.forEach(({ header }) => {
            header.style.transition = 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)';
            header.style.transform = '';
          });
          setTimeout(() => {
            snapshots.forEach(({ header }) => {
              header.style.transition = '';
              header.style.transform = '';
            });
            equalizeColumnAnchorFooters();
          }, 520);
        });
      });
    }

    /** Slide learning words up when Check Answers appears; down if a chip returns. */
    function syncReadyLayout() {
      if (isChecked) return;
      if (!currentRound) return;
      const allPlaced = !currentUnsortedWord();
      if (allPlaced) enterAnswerModeLayout();
      else exitReadyModeLayout();
    }

    function beginNextRoundTransition() {
      if (nextRoundTransitioning) return;
      nextRoundTransitioning = true;
      revealSequenceRunId++;
      stopSpeech();
      setColumnHighlight(null);
      clearRevealHighlights();
      hideTranslationPopup();
      if (elPrimaryBtn) elPrimaryBtn.disabled = true;

      const grid = document.getElementById('columns-grid');
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        nextRoundTransitioning = false;
        if (grid) {
          grid.classList.remove('wm-board-exit-up');
          grid.removeEventListener('animationend', onEnd);
        }
        resetAnswerModeLayout();
        // Thin introduced Learning set → seed unintroduced words via mini Sprint.
        if (startAutoMiniSprint()) return;
        startNewRound();
        if (grid) {
          grid.classList.remove('wm-board-enter');
          void grid.offsetWidth;
          grid.classList.add('wm-board-enter');
          const clearEnter = (ev) => {
            if (ev && ev.target !== grid) return;
            grid.classList.remove('wm-board-enter');
            grid.removeEventListener('animationend', clearEnter);
          };
          grid.addEventListener('animationend', clearEnter);
          setTimeout(() => clearEnter({ target: grid }), 500);
        }
      };

      const onEnd = (ev) => {
        if (ev.target !== grid) return;
        finish();
      };

      if (!grid || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        finish();
        return;
      }

      grid.classList.add('wm-board-exit-up');
      grid.addEventListener('animationend', onEnd);
      setTimeout(finish, 480);
    }

    function handlePrimaryButtonClick() {
      initAudio();

      if (isChecked) {
        beginNextRoundTransition();
        return;
      }

      const remaining = currentRound.items.filter(w => w.assignedSide === null).length;
      if (remaining > 0) return;

      isChecked = true;
      let correctCount = 0;
      let leftCorrectCount = 0;
      let rightCorrectCount = 0;

      const sess = ensureSessionStats();

      const nowTs = Date.now();
      const roundN = (appState.roundsPlayed ?? 0) + 1;
      appState.roundsPlayed = roundN;

      currentRound.items.forEach(item => {
        const expectedSide = item.trait === currentRound.leftTrait ? 'left' : 'right';
        item.isCorrect = item.assignedSide === expectedSide;

        const prevScore = appState.scores[item.id] ?? 0;
        noteSessionPracticed(item.id);
        appState.lastSeenAt[item.id] = nowTs;
        if (item.isCorrect) {
          correctCount++;
          if (expectedSide === 'left') leftCorrectCount++;
          else rightCorrectCount++;
          item.movedFromSide = null;
          const next = Math.min(MAX_SCORE, prevScore + 1);
          appState.scores[item.id] = next;
          noteSessionSkillDelta('sort', item.id, prevScore, next);
          sess.sortsCorrect += 1;
          if (prevScore < 3 && next >= 3) sess.graduatedIds.add(item.id);
        } else {
          item.movedFromSide = item.assignedSide;
          item.assignedSide = expectedSide;
          const next = Math.max(0, prevScore - 1);
          appState.scores[item.id] = next;
          noteSessionSkillDelta('sort', item.id, prevScore, next);
          sess.sortsWrong += 1;
          if (prevScore >= 3 && next < 3) sess.demotedIds.add(item.id);
          appState.lastMissAt[item.id] = nowTs;
          appState.lastMissRound[item.id] = roundN;
          if (!sess.mistakes.some(m => m.id === item.id)) {
            sess.mistakes.push({
              id: item.id,
              word: item.word,
              trait: item.trait,
              genderArticle: item.genderArticle || null
            });
          }
        }
      });

      // Promote column anchors (+1 toward Learned) whenever you successfully match words to them
      if (currentRound.leftAnchor && leftCorrectCount > 0) {
        noteSessionPracticed(currentRound.leftAnchor.id);
        const aPrev = appState.scores[currentRound.leftAnchor.id] ?? 0;
        if (aPrev < 3) {
          const next = Math.min(3, aPrev + 1);
          appState.scores[currentRound.leftAnchor.id] = next;
          noteSessionSkillDelta('sort', currentRound.leftAnchor.id, aPrev, next);
          if (aPrev < 3 && next >= 3) sess.graduatedIds.add(currentRound.leftAnchor.id);
        }
      }
      if (currentRound.rightAnchor && rightCorrectCount > 0) {
        noteSessionPracticed(currentRound.rightAnchor.id);
        const aPrev = appState.scores[currentRound.rightAnchor.id] ?? 0;
        if (aPrev < 3) {
          const next = Math.min(3, aPrev + 1);
          appState.scores[currentRound.rightAnchor.id] = next;
          noteSessionSkillDelta('sort', currentRound.rightAnchor.id, aPrev, next);
          if (aPrev < 3 && next >= 3) sess.graduatedIds.add(currentRound.rightAnchor.id);
        }
      }

      const allRight = correctCount === currentRound.items.length;
      sess.rounds += 1;
      if (allRight) sess.perfectRounds += 1;

      if (allRight) {
        appState.streak += 1;
        appState.bestStreak = Math.max(appState.bestStreak, appState.streak);
        playSound('correct');
      } else {
        appState.streak = 0;
        playSound('wrong');
      }
      sess.peakStreak = Math.max(sess.peakStreak, appState.streak);

      autoAdvanceGraduatedPacks(appState.domain);

      // Focus mode: queue the most recent miss (and related) into the next round.
      if (appState.sortMode === 'focus' && !allRight) {
        const wrongItems = currentRound.items.filter((item) => item.isCorrect === false);
        if (wrongItems.length > 0) {
          const focusTarget = wrongItems[wrongItems.length - 1];
          const relatedIds = pickRelatedPracticeIds(focusTarget);
          wrongItems.forEach((item) => {
            if (item.id !== focusTarget.id && !relatedIds.includes(item.id)) {
              relatedIds.push(item.id);
            }
          });
          practiceFocus = {
            focusId: focusTarget.id,
            relatedIds: relatedIds.slice(0, 3)
          };
        }
      }

      saveState();
      for (const item of currentRound.items) {
        syncNoteCurrentScore(item.id, 'sort');
      }
      if (currentRound.leftAnchor) syncNoteCurrentScore(currentRound.leftAnchor.id, 'sort');
      if (currentRound.rightAnchor) syncNoteCurrentScore(currentRound.rightAnchor.id, 'sort');

      renderColumnItems(elColLeftItems, 'left');
      renderColumnItems(elColRightItems, 'right');
      renderUnsortedQueue();
      updatePrimaryButtonState();
      updateHeaderAndLegend();

      playRevealColumnSequence();
    }

    // =========================================================================
    // 7. HEADER, INTRO UI & WORD BANK MODAL
    // =========================================================================
    function renderPracticeHome() {
      const meaningBadge = document.getElementById('badge-meaning');
      const sortBadge = document.getElementById('badge-sort');
      const tiers = document.getElementById('home-tiers');
      const meaningActive = activeLearningCount('meaning');
      const sortPractice = ['gender', 'case', 'plurals'].includes(setupPractice) ? setupPractice : 'gender';
      const sortActive = activeLearningCount(sortPractice);
      if (meaningBadge) meaningBadge.textContent = `Active ${meaningActive} / ${LEARNING_WORKING_SET_CAP}`;
      if (sortBadge) sortBadge.textContent = `Active ${sortActive} / ${LEARNING_WORKING_SET_CAP}`;
      const pool = setupProgressPool(setupPractice === 'meaning' ? 'meaning' : sortPractice);
      const progress = countSetupProgress(pool, setupPractice === 'meaning' ? 'meaning' : sortPractice);
      if (tiers) {
        tiers.textContent = `${progress.mastered} Mastered · ${progress.learned} Learned · ${progress.learning} Learning`;
      }
    }

    function progressLaneScore(lane, wordId) {
      if (lane === 'type') return appState.meaningTypeScores?.[meaningCanonId(wordId)] ?? 0;
      if (lane === 'read') return appState.meaningScores?.[meaningCanonId(wordId)] ?? 0;
      return appState.scores?.[wordId] ?? 0;
    }

    function renderProgressTab() {
      const lead = document.getElementById('progress-lead');
      const flowers = document.getElementById('progress-pack-flowers');
      const stats = document.getElementById('progress-stats');
      const canvas = document.getElementById('progress-skyline-canvas');
      document.querySelectorAll('#progress-lanes [data-lane]').forEach((btn) => {
        btn.classList.toggle('is-on', btn.dataset.lane === progressLane);
      });
      const laneLabel =
        progressLane === 'read' ? 'Meaning · Read' : progressLane === 'type' ? 'Meaning · Type' : 'Sort';
      if (lead) {
        lead.textContent = `How far each pack has climbed on ${laneLabel}: reserve, learning, learned, mastered. The line is the 75% Learned+ unlock.`;
      }
      const packs = setupPackCatalog();
      const getScore = (id) => progressLaneScore(progressLane, id);
      if (canvas) {
        canvas.innerHTML =
          '<div class="wm-skyline-grad-line"><span class="wm-skyline-grad-label">75% Unlock</span></div>' +
          '<div class="wm-skyline-master-line"><span class="wm-skyline-master-label">80% Mastered</span></div>';
        packs.forEach((pack) => {
          const words = pack.words || [];
          let mastered = 0;
          let learned = 0;
          let learning = 0;
          let reserve = 0;
          for (const w of words) {
            const s = getScore(w.id) ?? 0;
            if (s >= 6) mastered += 1;
            else if (s >= 3) learned += 1;
            else if (s >= 1) learning += 1;
            else reserve += 1;
          }
          const denom = Math.max(1, words.length);
          const col = document.createElement('div');
          col.className = 'wm-pack-col';
          col.title = pack.title;
          col.innerHTML = `
            <div class="wm-skyline-bar-track" title="${escapeBankHtml(pack.title)}: ${mastered}M · ${learned}L · ${learning}act · ${reserve}res">
              <div class="wm-skyline-bar-seg wm-skyline-bar-mastered" style="height:${(mastered / denom) * 100}%"></div>
              <div class="wm-skyline-bar-seg wm-skyline-bar-learned" style="height:${(learned / denom) * 100}%"></div>
              <div class="wm-skyline-bar-seg wm-skyline-bar-learning" style="height:${(learning / denom) * 100}%"></div>
              <div class="wm-skyline-bar-seg wm-skyline-bar-reserve" style="height:${(reserve / denom) * 100}%"></div>
            </div>
            <span class="wm-skyline-pack-label">${escapeBankHtml(
              pack.key === 'user'
                ? 'My'
                : `${pack.domain === 'case' ? 'C' : pack.domain === 'plurals' ? 'P' : 'N'}${pack.id}`,
            )}</span>
          `;
          canvas.appendChild(col);
        });
      }
      if (flowers) {
        flowers.innerHTML = packs
          .map((pack) => {
            const words = setupUniqueWords(pack.words || []);
            const glyph = words.length ? scoreGlyphHtml(averageDisplayScore(words), 36, { interactive: false }) : '';
            return `<div class="pack-flower-row"><span>${escapeBankHtml(pack.title)}</span>${glyph}</div>`;
          })
          .join('');
      }
      if (stats) {
        const selected = setupSelectedKeys();
        const words = setupUniqueWords(selected.size ? setupSelectedWords() : setupAllPackWords());
        let mastered = 0;
        let learned = 0;
        let learning = 0;
        for (const w of words) {
          const tier = getTier(getScore(w.id));
          if (tier === 'mastered') mastered += 1;
          else if (tier === 'learned') learned += 1;
          else learning += 1;
        }
        stats.innerHTML = `
          <div class="progress-stat-box"><span class="progress-stat-k">Mastered</span><span class="progress-stat-v">${mastered}</span></div>
          <div class="progress-stat-box"><span class="progress-stat-k">Learned</span><span class="progress-stat-v">${learned}</span></div>
          <div class="progress-stat-box"><span class="progress-stat-k">Learning</span><span class="progress-stat-v">${learning}</span></div>
        `;
      }
      const sessionBtn = document.getElementById('btn-progress-session');
      if (sessionBtn) sessionBtn.disabled = !(lastSessionReport && lastSessionReport.rounds > 0);
    }

    function renderAppShell() {
      const playing = isPlayingScreen();
      document.body.classList.toggle('is-playing', playing);
      const viewPractice = document.getElementById('view-practice');
      const viewProgress = document.getElementById('view-progress');
      const viewWords = document.getElementById('view-words');
      viewPractice?.classList.toggle('is-on', !playing && appTab === 'practice');
      viewProgress?.classList.toggle('is-on', !playing && appTab === 'progress');
      viewWords?.classList.toggle('is-on', !playing && appTab === 'words');
      document.querySelectorAll('.app-nav-pill').forEach((btn) => {
        const on = btn.dataset.tab === appTab;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-selected', String(on));
      });
      const home = document.getElementById('page-home');
      const showHome = appTab === 'practice' && practicePage === 'home';
      home?.classList.toggle('is-on', showHome);
      if (elIntroScreen) {
        elIntroScreen.classList.toggle('is-setup-hidden', showHome || appTab !== 'practice' || playing);
        setScreenVisible(elIntroScreen, !showHome && appTab === 'practice' && !playing);
      }
      const title = document.getElementById('setup-page-title');
      if (title) title.textContent = setupPractice === 'meaning' ? 'Meaning' : 'Sort';
      if (!playing && appTab === 'practice' && practicePage === 'home') renderPracticeHome();
      if (!playing && appTab === 'progress') renderProgressTab();
      if (!playing && appTab === 'words') renderWordsTab();
    }

    function openPracticeSetup(mode) {
      appTab = 'practice';
      practicePage = 'setup';
      if (mode === 'meaning') {
        setupPractice = 'meaning';
      } else if (!['gender', 'case', 'plurals'].includes(setupPractice)) {
        setupPractice = 'gender';
      }
      appState.setupPractice = setupPractice;
      setSetupConfigOpen(false);
      saveState();
      showScreen('intro');
    }

    function renderSetupTree() {
      ensureSetupPackKeys();
      const selected = setupSelectedKeys();
      const packs = setupPackCatalog();
      const packGrid = document.getElementById('pack-grid');
      const packSummary = document.getElementById('pack-selection-summary');
      const statsEl = document.getElementById('pack-stats');
      const toggle = document.getElementById('packs-toggle');
      if (packSummary) {
        const selectedCount = smartDeckActive() ? selectedSmartIds().length : selected.size;
        packSummary.textContent = `${selectedCount} selected`;
      }
      const clearSelection = document.getElementById('btn-clear-pack-selection');
      if (clearSelection) clearSelection.disabled = selected.size === 0 && !smartDeckActive();
      if (toggle) toggle.setAttribute('aria-expanded', String(setupPacksOpen));
      syncMenuClearScores();
      const unique = setupUniqueWords(setupSelectedWords());
      const progressWords = setupProgressPool(setupPractice);
      const packProgress = countSetupProgress(progressWords);
      const progressName = setupProgressLabel();
      if (statsEl) {
        const packWord = selected.size === 1 ? 'pack' : 'packs';
        const summary = smartDeckActive()
          ? `${selectedSmartIds().length} selected · ${progressWords.length} words · ${progressName}: ${packProgress.learned + packProgress.mastered} learned · ${packProgress.mastered} mastered`
          : selected.size
            ? `${selected.size} ${packWord} · ${progressWords.length} words · ${progressName}: ${packProgress.learned + packProgress.mastered} learned · ${packProgress.mastered} mastered`
            : 'No packs selected';
        const aggregate = smartDeckActive() || selected.size
          ? scoreGlyphHtml(averageDisplayScore(setupUniqueWords(setupScopeWords())), 42)
          : '<span class="setup-pack-stats-glyph" aria-hidden="true"></span>';
        statsEl.innerHTML = `<span>${summary}</span>${aggregate}`;
        statsEl.title = `${progressName} progress for the selected packs. Learned includes Mastered.`;
      }
      if (!packGrid) return;
      const scroll = packGrid.scrollTop;
      packGrid.className = 'setup-tree thin-scroll';
      packGrid.classList.toggle('hidden', !setupPacksOpen);
      const dynamicOpen = setupOpenGroups.has('Dynamic Packs');
      const dynamicOn = selectedSmartIds().length;
      const dynamicGroup = `<div class="setup-tree-group" role="treeitem" aria-expanded="${dynamicOpen}">
          <button type="button" class="setup-tree-toggle" data-group="Dynamic Packs">
            <span class="caret">${dynamicOpen ? '▾' : '▸'}</span>
            <span>Dynamic Packs</span>
            <small>${dynamicOn ? `${dynamicOn}/` : ''}3</small>
          </button>
          ${dynamicOpen ? `<div class="setup-tree-children" role="group">${smartDeckRowsHtml()}</div>` : ''}
        </div>`;
      packGrid.innerHTML = dynamicGroup + SETUP_GROUPS.map(([group, label]) => {
        const list = packs.filter((p) => p.group === group);
        const active = smartDeckActive() ? 0 : list.filter((p) => selected.has(p.key)).length;
        const open = setupOpenGroups.has(group);
        return `<div class="setup-tree-group" role="treeitem" aria-expanded="${open}">
          <button type="button" class="setup-tree-toggle" data-group="${escapeBankHtml(group)}">
            <span class="caret">${open ? '▾' : '▸'}</span>
            <span>${escapeBankHtml(label)}</span>
            <small>${active ? `${active}/` : ''}${list.length}</small>
          </button>
          ${
            open
              ? `<div class="setup-tree-children" role="group">${list
                  .map((pack) => {
                    const on = !smartDeckActive() && selected.has(pack.key);
                    const hint =
                      pack.key === 'user'
                        ? 'Tap to toggle · long-press to browse selected words'
                        : 'Tap to toggle · long-press for selected words';
                    return `<button type="button" class="setup-tree-pack${on ? ' is-on' : ''}" role="treeitem" aria-selected="${on}" data-pack="${escapeBankHtml(pack.key)}" title="${hint}">
                      <span class="setup-tree-check" aria-hidden="true">${on ? '✓' : ''}</span>
                      <span>${escapeBankHtml(setupPackLabel(pack))}</span>
                      <small>${pack.words.length}</small>
                    </button>`;
                  })
                  .join('')}</div>`
              : ''
          }
        </div>`;
      }).join('');
      packGrid.scrollTop = scroll;
    }

    function setupCanPractice() {
      return smartDeckActive() || setupSelectedKeys().size > 0;
    }

    function renderSetupPractice() {
      const hero = document.getElementById('setup-practice');
      if (!hero) return;
      const selected = setupSelectedKeys();
      const eligible = setupEligibleWords(setupPractice);
      const note = setupMissingNote(setupPractice);
      let meta = note ? escapeBankHtml(note) : '';
      if (!note && setupPractice === 'gender') {
        const mix = { der: 0, die: 0, das: 0 };
        for (const w of eligible) mix[w.trait] += 1;
        meta = `<span class="mix">der ${mix.der} · die ${mix.die} · das ${mix.das}</span>`;
      }
      if (!note && setupPractice === 'case') {
        const mix = { Akk: 0, Dat: 0, Zwei: 0 };
        for (const w of eligible) if (mix[w.trait] != null) mix[w.trait] += 1;
        meta = `<span class="mix">Akk ${mix.Akk} · Dat ${mix.Dat}${mix.Zwei ? ` · Both ${mix.Zwei}` : ''}</span>`;
      }
      const gamesOff = !setupCanPractice();
      if (setupPractice === 'meaning' && meaningFocus() === 'type' && !typeFocusUnlocked(eligible)) {
        appState.meaningFocus = 'mix';
      }
      const activeLearning = activeLearningCount(setupPractice);
      const typeReady = setupPractice === 'meaning' && typeFocusUnlocked(eligible);
      const focus = meaningFocus();
      const focusRail =
        setupPractice === 'meaning'
          ? `<div class="setup-rail" role="tablist" aria-label="Meaning direction">
              ${[
                ['mix', 'Mix'],
                ['read', 'Read'],
                ['type', 'Type'],
              ]
                .map(([id, title]) => {
                  const locked = id === 'type' && !typeReady;
                  return `<button type="button" role="tab" class="${focus === id ? 'is-on' : ''}" data-meaning-focus="${id}" aria-selected="${focus === id}" ${gamesOff || locked ? 'disabled' : ''}>${title}</button>`;
                })
                .join('')}
            </div>
            <p class="setup-active-cap">${
              typeReady
                ? 'Type means producing the German word.'
                : 'Reach Read 3+ on a few words to unlock Type.'
            }</p>`
          : '';
      const activeCapLine = setupCanPractice()
        ? `<p class="setup-active-cap">Active Learning: ${activeLearning} / ${LEARNING_WORKING_SET_CAP}</p>`
        : '';
      const packWord = selected.size === 1 ? 'pack' : 'packs';
      const mode = SORT_MODES.has(appState.sortMode) ? appState.sortMode : 'srs';
      const scopeLabel = smartDeckActive()
        ? `${selectedSmartIds().length} selected · ${eligible.length} words`
        : `${selected.size} ${packWord} · ${eligible.length} words`;
      hero.className = `setup-practice ${setupPractice}`;
      const configSummary = document.getElementById('setup-config-summary');
      if (configSummary) {
        const practiceName = SETUP_PRACTICES.find((p) => p.id === setupPractice)?.title || 'Game';
        configSummary.textContent = practiceName;
      }
      hero.innerHTML = `
        <p class="setup-practice-summary">${scopeLabel}</p>
        ${activeCapLine}
        <div class="setup-rail" role="tablist" aria-label="Practice">
          ${SETUP_PRACTICES.map((p) => {
            const empty = !!setupMissingNote(p.id);
            return `<button type="button" role="tab" class="${setupPractice === p.id ? 'is-on' : ''} ${empty ? 'is-empty' : ''}" data-practice="${p.id}" aria-selected="${setupPractice === p.id}" ${gamesOff ? 'disabled' : ''}>${escapeBankHtml(p.title)}</button>`;
          }).join('')}
        </div>
        ${focusRail}
        <div class="setup-rail order" role="tablist" aria-label="Order">
          ${SETUP_ORDERS.map(
            (item) =>
              `<button type="button" role="tab" class="${mode === item.id ? 'is-on' : ''}" data-order="${item.id}" data-sort-mode="${item.id}" aria-selected="${mode === item.id}" ${gamesOff ? 'disabled' : ''}>${SETUP_ORDER_ICONS[item.id] || ''}<span>${escapeBankHtml(item.title)}</span></button>`,
          ).join('')}
        </div>
        <p class="setup-order-hint">${escapeBankHtml(SORT_MODE_CAPTIONS[mode] || '')}</p>
        <div class="setup-practice-meta">${meta}</div>
      `;
      const startBtn = document.getElementById('setup-start-btn');
      if (startBtn) startBtn.disabled = !!note;
      const sprintBtn = document.getElementById('setup-sprint-btn');
      if (sprintBtn) {
        sprintBtn.classList.toggle('hidden', setupPractice !== 'gender');
        sprintBtn.disabled = !!setupMissingNote('gender');
      }
    }

    function prepareSetupPractice(practice) {
      ensureSetupPackKeys();
      if (practice === 'gender') appState.domain = 'nouns';
      else if (practice === 'case') appState.domain = 'case';
      else if (practice === 'plurals') appState.domain = 'plurals';
      else {
        const words = setupEligibleWords('meaning');
        appState.domain = words.some((w) => w.domain === 'nouns')
          ? 'nouns'
          : words[0]?.domain || 'nouns';
      }
      saveState();
    }

    function updateHeaderAndLegend() {
      ensureSetupPackKeys();
      renderSetupTree();
      renderSetupPractice();
      renderPracticeHome();
      renderProgressTab();
      if (appTab === 'words') renderWordsTab();
      const domain = appState.domain;
      const packSet = getSelectedPackSet(domain);

      syncSortModeUI();

      const activePool = setupProgressPool(setupPractice);
      const lockedCompoundsCount = activePool.filter((w) => !isCompoundUnlocked(w)).length;

      const progress = countSetupProgress(activePool);
      const mCount = progress.mastered;
      const lCount = progress.learned;
      const nCount = progress.learning;
      const progressName = setupProgressLabel();

      const streakText = sessionStats && sessionStats.rounds > 0
        ? `Streak ${appState.streak} · Peak ${sessionStats.peakStreak} · Best ${appState.bestStreak}`
        : `Streak ${appState.streak} · Best ${appState.bestStreak}`;
      const comboBadge = document.getElementById('combo-badge');
      if (comboBadge) comboBadge.textContent = streakText;
      const tierPill = document.getElementById('tier-summary-pill');
      if (tierPill) {
        tierPill.textContent = `${progressName} ${mCount}/${lCount}/${nCount}`;
        tierPill.title = `${progressName}: ${mCount} Mastered / ${lCount} Learned / ${nCount} Learning`;
      }
      const introBreakdown = document.getElementById('intro-pool-breakdown');
      if (introBreakdown) {
        introBreakdown.textContent = lockedCompoundsCount > 0
          ? `${progressName}: ${mCount}M · ${lCount}L · ${nCount} New (${lockedCompoundsCount} compounds gated)`
          : `${progressName}: ${mCount} Mastered · ${lCount} Learned · ${nCount} New`;
      }

      const needsSprint = needsBootstrapSprint(domain);
      const startLabel = document.getElementById('btn-start-label');
      if (startLabel) {
        startLabel.textContent = needsSprint ? 'Sprint → Sort' : 'Start Game';
      }

      PACK_DOMAINS.forEach(dom => {
        const btn = document.getElementById(`domain-${dom}`);
        if (!btn) return;
        btn.className = `domain-btn py-2.5 px-2 rounded-xl border text-center transition${
          appState.domain === dom ? ' is-on' : ''
        }`;
      });

      const sndBtn = document.getElementById('toggle-sound');
      if (sndBtn) {
        sndBtn.setAttribute('aria-checked', String(!!appState.soundEnabled));
        const soundIcon = document.getElementById('sound-icon');
        if (soundIcon) soundIcon.textContent = appState.soundEnabled ? '🔊' : '🔇';
      }

      const spkBtn = document.getElementById('toggle-speech');
      if (spkBtn) {
        spkBtn.setAttribute('aria-checked', String(!!appState.speechEnabled));
        const speechIcon = document.getElementById('speech-icon');
        if (speechIcon) speechIcon.textContent = appState.speechEnabled ? '🗣️' : '🔇';
      }
    }

    // =========================================================================
    // PACK SKYLINE + SPOTLIGHT (Overlay A)
    // =========================================================================
    const SKYLINE_COL_STEP = 42; // 32px bar + 10px gap
    const elSkylineModal = document.getElementById('pack-skyline-modal');

    function skylineLane() {
      return activeScreen === 'meaning' ? 'meaning' : 'sort';
    }

    function skylineGetScore(lane) {
      return lane === 'meaning'
        ? (id) => meaningLaneScore(id)
        : (id) => appState.scores[id] ?? 0;
    }

    function skylineHasRecentMiss(lane, wordId) {
      if (lane === 'meaning') {
        return !!(
          appState.meaningLastMissAt?.[wordId] ||
          typeof appState.meaningLastMissRound?.[wordId] === 'number'
        );
      }
      return !!(
        appState.lastMissAt?.[wordId] ||
        typeof appState.lastMissRound?.[wordId] === 'number'
      );
    }

    function skylineDealWeightForWord(word, lane) {
      const domain = appState.domain;
      const getScore = skylineGetScore(lane);
      const selectedPackIds = numericSelectedPackIds(domain);
      if (lane === 'meaning') {
        return meaningDealWeight(word, {
          sortMode: appState.sortMode,
          getScore,
          getLevelStats: (levelId) => getMeaningLevelStats(domain, levelId),
          roundsPlayed: appState.roundsPlayed ?? 0,
          lastMissRound: appState.meaningLastMissRound,
          lastMissAt: appState.meaningLastMissAt,
          lastSeenAt: appState.meaningLastSeenAt,
          selectedPackIds,
          isPackMostlyMastered: (packId) => isMeaningPackMostlyMastered(domain, packId),
        });
      }
      const isPackMostlyMastered = (packId) =>
        isPackMostlyMasteredForLane(domain, packId, getScore);
      return sortDealWeight(word, {
        sortMode: appState.sortMode,
        getScore,
        getLevelStats: (levelId) => getLevelStats(domain, levelId),
        isIntroduced,
        roundsPlayed: appState.roundsPlayed ?? 0,
        lastMissRound: appState.lastMissRound,
        lastMissAt: appState.lastMissAt,
        lastSeenAt: appState.lastSeenAt,
        selectedPackIds,
        isPackMostlyMastered,
      });
    }

    /** Per-pack tier stacks + live deal-pool weight for the active lane. */
    function buildSkylineModel(lane = skylineLane()) {
      const domain = appState.domain;
      const selectedIds = normalizeSelectedPackList(appState.selectedPacks?.[domain] || []);
      const getScore = skylineGetScore(lane);
      const dealPool =
        lane === 'meaning' ? getMeaningDealPool(domain) : getSortDealPool(domain);
      const dealByPack = new Map();
      const userDeal = [];
      for (const w of dealPool) {
        for (const packId of wordPackIds(w)) {
          if (!dealByPack.has(packId)) dealByPack.set(packId, []);
          dealByPack.get(packId).push(w);
        }
        if (isInUserPack(w.id)) userDeal.push(w);
      }

      const packs = selectedIds.map((packId) => {
        const words = lane === 'meaning' ? meaningLanePackWords(domain, packId) : packWordsForStats(domain, packId);
        let mastered = 0;
        let learned = 0;
        let learning = 0;
        let reserve = 0;
        let hasMiss = false;
        for (const w of words) {
          const s = getScore(w.id) ?? 0;
          if (s >= 6) mastered += 1;
          else if (s >= 3) learned += 1;
          else if (s >= 1) learning += 1;
          else reserve += 1;
          if (skylineHasRecentMiss(lane, w.id)) hasMiss = true;
        }
        const dealWords =
          packId === USER_PACK_ID ? userDeal : dealByPack.get(packId) || [];
        const dealWeight = dealWords.reduce(
          (sum, w) => sum + Math.max(0, skylineDealWeightForWord(w, lane)),
          0
        );
        const total = words.length;
        const mostlyMastered =
          total > 0 && mastered / total >= PACK_MOSTLY_MASTERED_RATIO;
        return {
          id: packId,
          total,
          mastered,
          learned,
          learning,
          reserve,
          hasMiss,
          dealWeight,
          mostlyMastered,
          learnedPlusRatio: total > 0 ? (mastered + learned) / total : 1,
        };
      });

      const numericSelected = selectedIds.filter((id) => typeof id === 'number');
      const packRankBiases = packs.map((p) => {
        if (appState.sortMode !== 'sequential') return 1;
        if (p.id === USER_PACK_ID) return 1;
        const rank = sequentialPackRank(p.id, {
          selectedPackIds: numericSelected,
          isPackMostlyMastered: (id) =>
            packs.find((row) => row.id === id)?.mostlyMastered === true,
        });
        return sequentialPackBias(rank);
      });

      const weights = packs.map((p) => p.dealWeight);
      const forceIndices =
        appState.sortMode === 'focus'
          ? packs.map((p, i) => (p.hasMiss ? i : -1)).filter((i) => i >= 0)
          : [];
      const spotlightIndices = selectSpotlightPackIndices(weights, {
        coverage: SPOTLIGHT_WEIGHT_COVERAGE,
        forceIndices,
      });
      const spotlightRuns = groupContiguousRuns(spotlightIndices);
      const frontier =
        packs.find((p) => p.learnedPlusRatio < GRADUATION_RATIO) ||
        packs[packs.length - 1] ||
        null;

      return {
        lane,
        mode: appState.sortMode,
        packs,
        packRankBiases,
        weights,
        spotlightIndices,
        spotlightRuns,
        frontier,
      };
    }

    function skylineModeDescription(mode) {
      if (mode === 'low' || mode === 'focus') return 'Lower scores first';
      if (mode === 'oldest' || mode === 'unfinished') return 'Oldest scores first';
      return 'SRS order';
    }

    function skylineRunLabel(mode, runHasMiss, runIndex) {
      if (mode === 'focus') return runHasMiss ? 'Miss Focus' : 'Baseline';
      if (mode === 'unfinished') return 'Unfinished';
      return runIndex === 0 ? 'Sequential Focus' : 'Active Window';
    }

    function renderPackSkyline() {
      const model = buildSkylineModel();
      const descEl = document.getElementById('skyline-overlay-desc');
      if (descEl) {
        const laneLabel = model.lane === 'meaning' ? 'Meaning' : 'Sort';
        const practiceId = model.lane === 'meaning' ? 'meaning' : setupPractice === 'plurals' ? 'plurals' : setupPractice === 'case' ? 'case' : 'gender';
        descEl.textContent = `${laneLabel} · ${skylineModeDescription(model.mode)} · Active Learning: ${activeLearningCount(practiceId)} / ${LEARNING_WORKING_SET_CAP}`;
      }

      const canvas = document.getElementById('skyline-canvas');
      if (!canvas) return;
      canvas.innerHTML =
        '<div class="wm-skyline-grad-line"><span class="wm-skyline-grad-label">75% Unlock</span></div>' +
        '<div class="wm-skyline-master-line"><span class="wm-skyline-master-label">80% Mastered</span></div>';

      model.packs.forEach((p, idx) => {
        const col = document.createElement('div');
        const isFrontier = model.frontier && p.id === model.frontier.id;
        col.className = 'wm-pack-col' + (isFrontier ? ' is-frontier' : '');
        col.dataset.packId = String(p.id);

        let topIndicator = '';
        if (model.mode === 'focus' && p.hasMiss) {
          topIndicator = '<span class="wm-skyline-miss-dot" title="Recent miss"></span>';
        } else if (model.mode === 'sequential' && model.packRankBiases[idx] > 1.25) {
          topIndicator = `<span class="wm-skyline-bias-chip">${model.packRankBiases[idx].toFixed(2)}×</span>`;
        }

        const denom = Math.max(1, p.total);
        col.innerHTML = `
          ${topIndicator}
          <div class="wm-skyline-bar-track" title="P${p.id}: ${p.mastered}M · ${p.learned}L · ${p.learning}act · ${p.reserve}res">
            <div class="wm-skyline-bar-seg wm-skyline-bar-mastered" style="height:${(p.mastered / denom) * 100}%"></div>
            <div class="wm-skyline-bar-seg wm-skyline-bar-learned" style="height:${(p.learned / denom) * 100}%"></div>
            <div class="wm-skyline-bar-seg wm-skyline-bar-learning" style="height:${(p.learning / denom) * 100}%"></div>
            <div class="wm-skyline-bar-seg wm-skyline-bar-reserve" style="height:${(p.reserve / denom) * 100}%"></div>
          </div>
          <span class="wm-skyline-pack-label">P${p.id}</span>
        `;
        canvas.appendChild(col);
      });

      let firstBandEl = null;
      model.spotlightRuns.forEach((run, rIdx) => {
        const leftPx = run.start * SKYLINE_COL_STEP - 4;
        const widthPx = (run.end - run.start + 1) * SKYLINE_COL_STEP - 2;
        const runHasMiss =
          model.mode === 'focus' &&
          model.packs.slice(run.start, run.end + 1).some((p) => p.hasMiss);
        const band = document.createElement('div');
        band.className = 'wm-spotlight-band' + (runHasMiss ? ' is-miss' : '');
        band.style.left = `${leftPx}px`;
        band.style.width = `${widthPx}px`;
        band.innerHTML = `<span class="wm-spotlight-tag">${skylineRunLabel(
          model.mode,
          runHasMiss,
          rIdx
        )}</span>`;
        canvas.prepend(band);
        if (!firstBandEl) firstBandEl = band;
      });

      return firstBandEl;
    }

    function openPackSkyline() {
      if (!elSkylineModal) return;
      const firstBand = renderPackSkyline();
      elSkylineModal.classList.remove('hidden');
      if (firstBand) {
        requestAnimationFrame(() => {
          firstBand.scrollIntoView({
            inline: 'center',
            behavior: 'smooth',
            block: 'nearest',
          });
        });
      }
    }

    function closePackSkyline() {
      if (!elSkylineModal) return;
      elSkylineModal.classList.add('hidden');
    }

    function setWortBrandMenuOpen(open) {
      const btn = document.getElementById('wort-brand-menu-btn');
      const panel = document.getElementById('wort-brand-menu-panel');
      if (!btn || !panel) return;
      panel.hidden = !open;
      btn.setAttribute('aria-expanded', String(!!open));
      const backdrop = document.getElementById('brand-menu-backdrop');
      if (backdrop) {
        backdrop.hidden = !open;
        backdrop.classList.toggle('hidden', !open);
      }
      if (!open) resetMenuClearScores();
    }

    function setSetupConfigOpen(open) {
      setupConfigOpen = !!open;
      const packs = document.getElementById('setup-packs-panel');
      const sheet = document.getElementById('setup-config-sheet');
      const footerConfig = document.getElementById('setup-footer-config');
      const footerStart = document.getElementById('setup-footer-start');
      packs?.classList.toggle('hidden', setupConfigOpen);
      sheet?.classList.toggle('hidden', !setupConfigOpen);
      sheet?.setAttribute('aria-hidden', setupConfigOpen ? 'false' : 'true');
      footerConfig?.classList.toggle('hidden', setupConfigOpen);
      footerStart?.classList.toggle('hidden', !setupConfigOpen);
    }

    function syncSortModeUI() {
      const mode = SORT_MODES.has(appState.sortMode) ? appState.sortMode : 'srs';
      appState.sortMode = mode;
      document.querySelectorAll('[data-sort-mode]').forEach((btn) => {
        const on = btn.dataset.sortMode === mode;
        btn.classList.toggle('is-on', on);
        btn.setAttribute('aria-checked', String(on));
      });
      const caption = document.getElementById('sort-mode-caption');
      if (caption) caption.textContent = SORT_MODE_CAPTIONS[mode] || '';
    }

    function applyWortTheme(pref) {
      try {
        localStorage.setItem('schnapp-theme', pref);
      } catch (_) {}
      const dark =
        pref === 'dark' ||
        (pref !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
      if (dark) document.documentElement.setAttribute('data-theme', 'dark');
      else document.documentElement.removeAttribute('data-theme');
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', dark ? '#12151a' : '#f4f6f8');
      document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
        const on = btn.dataset.themeChoice === pref;
        btn.setAttribute('aria-checked', String(on));
        btn.removeAttribute('aria-pressed');
        btn.style.background = '';
        btn.style.color = '';
      });
    }

    // Event bindings (optional — missing nodes must not fail module boot)
    elPrimaryBtn?.addEventListener('click', handlePrimaryButtonClick);

    document.getElementById('btn-start-game')?.addEventListener('click', () => {
      // Navigate first; then light audio prime while still in the tap gesture.
      resetSessionStats();
      try {
        if (needsBootstrapSprint(appState.domain)) {
          ensureSessionStats().mode = 'sprint';
          startBootstrapSprint();
        } else {
          ensureSessionStats().mode = 'sort';
          showScreen('game');
        }
      } catch (err) {
        console.warn('[wort2] start navigation failed', err);
      }
      try {
        initAudio(); // in-gesture unlock for Safari / iOS
      } catch (err) {
        console.warn('[wort2] start audio failed', err);
      }
      if (appState.speechEnabled) {
        setTimeout(() => warmPiperVoice(), 280);
      }
    });

    document.getElementById('btn-bootstrap-intro')?.addEventListener('click', () => {
      resetSessionStats();
      ensureSessionStats().mode = 'sprint';
      try {
        startBootstrapSprint();
      } catch (err) {
        console.warn('[wort2] sprint navigation failed', err);
      }
      try {
        initAudio();
      } catch (err) {
        console.warn('[wort2] sprint audio failed', err);
      }
      if (appState.speechEnabled) {
        setTimeout(() => warmPiperVoice(), 280);
      }
    });

    document.getElementById('btn-start-meaning')?.addEventListener('click', () => {
      try {
        startMeaningSession();
      } catch (err) {
        console.warn('[wort2] meaning navigation failed', err);
      }
    });

    document.getElementById('btn-meaning-exit')?.addEventListener('click', () => {
      meaningState = null;
      clearDictKaraoke('meaning-karaoke');
      clearDictKaraoke('meaning-answer-karaoke');
      leavePlayToIntro({ showReport: true });
    });

    document.querySelectorAll('.sync-play-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        void handlePlaySyncClick();
      });
    });

    document.getElementById('btn-meaning-check')?.addEventListener('click', () => {
      handleMeaningTypeCheck();
    });

    function isMeaningAnswerRevealed() {
      const cardEl = document.getElementById('meaning-card');
      if (cardEl?.dataset.answerRevealed === '1') return true;
      const panel = document.getElementById('meaning-answer-panel');
      return !!(panel && !panel.classList.contains('hidden'));
    }

    function openMeaningAnswerDictionary() {
      if (activeScreen !== 'meaning') return;
      const card = meaningState?.card;
      if (!card?.wordObj) return;
      if (!isMeaningAnswerRevealed()) return;
      showTranslationPopup(card.wordObj, true, {
        cancelAnchorIntro: false,
        holdUntilDismiss: true,
      });
    }

    // Meaning cue + answer panel: long-press → full dictionary popup.
    // Custom hold (not bindShortLongPress) so text-selection jitter doesn't cancel it.
    function bindMeaningAnswerLongPress(el) {
      if (!el) return;
      el.style.touchAction = 'manipulation';
      let holdTimer = null;
      let holdPointer = null;
      let holdX = 0;
      let holdY = 0;
      const clearHold = () => {
        if (holdTimer) {
          clearTimeout(holdTimer);
          holdTimer = null;
        }
        holdPointer = null;
      };
      el.addEventListener('contextmenu', (e) => {
        if (isMeaningAnswerRevealed()) e.preventDefault();
      });
      el.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        if (e.target?.closest?.('button, input, a, [data-karaoke-replay], .wm-karaoke-row')) return;
        if (!isMeaningAnswerRevealed()) return;
        holdPointer = e.pointerId;
        holdX = e.clientX;
        holdY = e.clientY;
        try {
          el.setPointerCapture?.(e.pointerId);
        } catch (_) { /* ignore */ }
        clearHold();
        holdPointer = e.pointerId;
        holdTimer = setTimeout(() => {
          holdTimer = null;
          openMeaningAnswerDictionary();
        }, 420);
      });
      el.addEventListener('pointermove', (e) => {
        if (holdPointer !== e.pointerId || !holdTimer) return;
        const dx = e.clientX - holdX;
        const dy = e.clientY - holdY;
        // More tolerant than generic long-press (selection jitter).
        if (dx * dx + dy * dy > 400) clearHold();
      });
      const endHold = (e) => {
        if (holdPointer !== e.pointerId) return;
        clearHold();
        try {
          el.releasePointerCapture?.(e.pointerId);
        } catch (_) { /* ignore */ }
      };
      el.addEventListener('pointerup', endHold);
      el.addEventListener('pointercancel', endHold);
    }
    bindMeaningAnswerLongPress(document.getElementById('meaning-card'));
    bindMeaningAnswerLongPress(document.getElementById('meaning-answer-panel'));

    // Soft keyboard: pin page scroll so the keyboard covers instead of shifting/scrolling.
    let kbViewportPinned = false;
    const pinScrollForKeyboard = () => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      document
        .querySelector('#meaning-screen.is-active > main')
        ?.scrollTo?.(0, 0);
    };
    const onKbViewportChange = () => {
      if (!kbViewportPinned) return;
      pinScrollForKeyboard();
    };
    const lockScrollForKeyboard = () => {
      document.documentElement.classList.add('wm-kb-open');
      kbViewportPinned = true;
      pinScrollForKeyboard();
      window.visualViewport?.addEventListener('resize', onKbViewportChange);
      window.visualViewport?.addEventListener('scroll', onKbViewportChange);
    };
    const unlockScrollForKeyboard = () => {
      document.documentElement.classList.remove('wm-kb-open');
      kbViewportPinned = false;
      window.visualViewport?.removeEventListener('resize', onKbViewportChange);
      window.visualViewport?.removeEventListener('scroll', onKbViewportChange);
    };
    const meaningTypeInput = document.getElementById('meaning-type-input');
    meaningTypeInput?.addEventListener('focus', lockScrollForKeyboard);
    meaningTypeInput?.addEventListener('blur', unlockScrollForKeyboard);

    document.getElementById('btn-meaning-gotit')?.addEventListener('click', () => {
      handleMeaningGotIt();
    });

    document.getElementById('btn-meaning-allow')?.addEventListener('click', () => {
      handleMeaningAllow();
    });

    document.getElementById('btn-meaning-alias-yes')?.addEventListener('click', () => {
      handleMeaningAliasConfirmYes();
    });

    document.getElementById('btn-meaning-alias-cancel')?.addEventListener('click', () => {
      handleMeaningAliasConfirmCancel();
    });

    document.getElementById('btn-meaning-typo')?.addEventListener('click', () => {
      handleMeaningTypo();
    });

    document.getElementById('btn-meaning-override-miss')?.addEventListener('click', () => {
      handleMeaningOverrideMiss();
    });

    document.querySelectorAll('[data-meaning-rate]').forEach((btn) => {
      btn.addEventListener('click', () => {
        handleMeaningRate(btn.dataset.meaningRate);
      });
    });

    document.getElementById('meaning-type-input')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleMeaningTypeCheck();
      }
    });

    document.querySelectorAll('[data-sort-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.dataset.sortMode;
        if (!SORT_MODES.has(next) || appState.sortMode === next) return;
        appState.sortMode = next;
        saveState();
        syncSortModeUI();
      });
    });

    document.getElementById('packs-toggle')?.addEventListener('click', () => {
      setupPacksOpen = !setupPacksOpen;
      renderSetupTree();
    });

    document.addEventListener('click', (ev) => {
      const glyph = ev.target.closest?.('[data-score-glyph]');
      if (!glyph) return;
      ev.preventDefault();
      ev.stopPropagation();
      setupScoreGlyph = setupScoreGlyph === 'petals' ? 'bars' : 'petals';
      renderSetupTree();
      if (elBankModal && !elBankModal.classList.contains('hidden')) renderWordBank();
      if (appTab === 'words') renderWordsTab();
      if (appTab === 'progress') renderProgressTab();
      renderSetupTree();
    });

    (() => {
      const tree = document.getElementById('pack-grid');
      if (!tree) return;
      let packPress = null;
      let suppressPackClick = false;
      tree.addEventListener('contextmenu', (ev) => {
        if (ev.target.closest('[data-pack], [data-smart]')) ev.preventDefault();
      });
      tree.addEventListener('pointerdown', (ev) => {
        const packBtn = ev.target.closest('[data-pack], [data-smart]');
        if (!packBtn) return;
        if (ev.pointerType === 'mouse' && ev.button !== 0) return;
        packPress = {
          key: packBtn.dataset.pack || null,
          smart: packBtn.dataset.smart || null,
          id: ev.pointerId,
          x: ev.clientX,
          y: ev.clientY,
          long: false,
          timer: setTimeout(() => {
            if (!packPress) return;
            packPress.long = true;
            packPress.timer = null;
          }, LONG_PRESS_MS),
        };
      });
      tree.addEventListener('pointermove', (ev) => {
        if (!packPress || packPress.id !== ev.pointerId || !packPress.timer) return;
        const dx = ev.clientX - packPress.x;
        const dy = ev.clientY - packPress.y;
        if (dx * dx + dy * dy > 36) {
          clearTimeout(packPress.timer);
          packPress.timer = null;
        }
      });
      const endPackPress = (ev) => {
        if (!packPress || packPress.id !== ev.pointerId) return;
        if (packPress.timer) clearTimeout(packPress.timer);
        if (packPress.long) {
          suppressPackClick = true;
          if (packPress.smart) openSetupSmartWords(packPress.smart);
          else openSetupPackWords(packPress.key);
          setTimeout(() => {
            suppressPackClick = false;
          }, 400);
        }
        packPress = null;
      };
      tree.addEventListener('pointerup', endPackPress);
      tree.addEventListener('pointercancel', (ev) => {
        if (!packPress || packPress.id !== ev.pointerId) return;
        if (packPress.timer) clearTimeout(packPress.timer);
        packPress = null;
      });
      tree.addEventListener('click', (ev) => {
        if (suppressPackClick) {
          suppressPackClick = false;
          ev.preventDefault();
          ev.stopPropagation();
          return;
        }
        const groupBtn = ev.target.closest('[data-group]');
        if (groupBtn) {
          const group = groupBtn.dataset.group;
          if (setupOpenGroups.has(group)) setupOpenGroups.delete(group);
          else setupOpenGroups.add(group);
          renderSetupTree();
          return;
        }
        const smartBtn = ev.target.closest('[data-smart]');
        if (smartBtn) {
          const id = smartBtn.dataset.smart;
          const next = new Set(selectedSmartIds());
          if (next.has(id)) next.delete(id);
          else next.add(id);
          setSelectedSmartIds([...next]);
          saveState();
          updateHeaderAndLegend();
          return;
        }
        const packBtn = ev.target.closest('[data-pack]');
        if (!packBtn) return;
        ensureSetupPackKeys();
        const key = packBtn.dataset.pack;
        const next = new Set(appState.setupPackKeys || []);
        if (smartDeckActive()) {
          setSelectedSmartIds([]);
          next.add(key);
        } else if (next.has(key)) next.delete(key);
        else next.add(key);
        appState.setupPackKeys = [...next];
        syncSelectedPacksFromSetup();
        saveState();
        updateHeaderAndLegend();
      });
    })();

    document.getElementById('setup-practice')?.addEventListener('click', (ev) => {
      const orderBtn = ev.target.closest('[data-order]');
      if (orderBtn) {
        if (!setupCanPractice() || orderBtn.disabled) return;
        const next = orderBtn.dataset.order;
        if (!SORT_MODES.has(next)) return;
        appState.sortMode = next;
        saveState();
        updateHeaderAndLegend();
        return;
      }
      const rail = ev.target.closest('[data-practice]');
      if (rail) {
        if (!setupCanPractice() || rail.disabled) return;
        setupPractice = rail.dataset.practice;
        appState.setupPractice = setupPractice;
        saveState();
        updateHeaderAndLegend();
        return;
      }
      const focusBtn = ev.target.closest('[data-meaning-focus]');
      if (focusBtn) {
        if (!setupCanPractice() || focusBtn.disabled) return;
        const next = focusBtn.dataset.meaningFocus;
        if (!['mix', 'read', 'type'].includes(next)) return;
        appState.meaningFocus = next;
        saveState();
        updateHeaderAndLegend();
        return;
      }
    });

    function startConfiguredGame() {
      if (setupMissingNote(setupPractice)) return;
      prepareSetupPractice(setupPractice);
      void guardPlayWithPeerSync(() => {
        if (setupPractice === 'meaning') {
          document.getElementById('btn-start-meaning')?.click();
        } else {
          document.getElementById('btn-start-game')?.click();
        }
      });
    }

    document.getElementById('btn-config-game')?.addEventListener('click', () => {
      setSetupConfigOpen(true);
    });
    document.getElementById('btn-config-back')?.addEventListener('click', () => {
      setSetupConfigOpen(false);
    });
    document.getElementById('setup-start-btn')?.addEventListener('click', () => {
      startConfiguredGame();
    });
    document.getElementById('setup-sprint-btn')?.addEventListener('click', () => {
      if (setupMissingNote('gender')) return;
      prepareSetupPractice('gender');
      void guardPlayWithPeerSync(() => {
        document.getElementById('btn-bootstrap-intro')?.click();
      });
    });

    function openSetupPackWords(key) {
      ensureSetupPackKeys();
      if (!setupSelectedKeys().size && key) {
        appState.setupPackKeys = [key];
        syncSelectedPacksFromSetup();
        saveState();
      }
      openWordBank({ selected: true });
    }

    function smartDeckTitle(smartId = appState.setupSmartId) {
      const mode = setupPractice === 'meaning' ? 'meaning' : 'sort';
      return SMART_DECKS[mode].find((deck) => deck.id === smartId)?.title || 'Smart words';
    }

    function smartDeckWordIds(smartId = appState.setupSmartId) {
      return new Set(
        applySmartDeckFilter(setupUniqueWords(setupAllPackWords()), {
          forMeaning: setupPractice === 'meaning',
          smartIds: [smartId],
        }).map((w) => w.id),
      );
    }

    function openSetupSmartWords(smartId) {
      if (!['hot', 'cold', 'wrong'].includes(smartId)) return;
      const next = new Set(selectedSmartIds());
      next.add(smartId);
      setSelectedSmartIds([...next]);
      saveState();
      updateHeaderAndLegend();
      openWordBank({ smart: smartId });
    }

    document.getElementById('btn-back-setup')?.addEventListener('click', () => {
      leavePlayToIntro({ showReport: true });
    });

    document.getElementById('btn-pool-back-setup')?.addEventListener('click', () => {
      leavePlayToIntro({ showReport: true });
    });

    document.getElementById('btn-pool-keep-reviewing')?.addEventListener('click', () => {
      dealRelaxed = true;
      hidePoolExhaustedPanel();
      startNewRound();
    });

    document.getElementById('btn-sprint-exit')?.addEventListener('click', () => {
      sprintState = null;
      leavePlayToIntro({ showReport: true });
    });

    document.getElementById('btn-close-session-report')?.addEventListener('click', () => {
      closeSessionReport();
    });
    document.getElementById('btn-dismiss-session-report')?.addEventListener('click', () => {
      closeSessionReport();
    });
    document.getElementById('btn-open-session-report')?.addEventListener('click', () => {
      if (lastSessionReport) openSessionReport(lastSessionReport);
    });
    document.getElementById('session-report-modal')?.addEventListener('click', (e) => {
      if (hasTextSelection()) return;
      if (e.target.id === 'session-report-modal') closeSessionReport();
    });

    document.getElementById('btn-sprint-skip-all')?.addEventListener('click', () => {
      initAudio();
      sprintState = null;
      showScreen('game');
    });

    document.getElementById('btn-sprint-dont-know')?.addEventListener('click', () => {
      handleSprintChoice(null);
    });

    PACK_DOMAINS.forEach(dom => {
      document.getElementById(`domain-${dom}`)?.addEventListener('click', () => {
        if (appState.domain === dom) return;
        appState.domain = dom;
        bankTraitFilter = 'all';
        bankPackFilter = 'all';
        bankOpenId = null;
        saveState();
        updateHeaderAndLegend();
        if (elBankModal && !elBankModal.classList.contains('hidden')) {
          syncBankPackOptions();
          syncBankTraitFilterButtons();
          renderWordBank();
        }
      });
    });

    document.getElementById('toggle-sound')?.addEventListener('click', () => {
      appState.soundEnabled = !appState.soundEnabled;
      if (appState.soundEnabled) playSound('sort');
      saveState();
      updateHeaderAndLegend();
    });

    document.getElementById('toggle-speech')?.addEventListener('click', () => {
      appState.speechEnabled = !appState.speechEnabled;
      if (appState.speechEnabled) {
        initAudio();
        warmPiperVoice();
      } else {
        stopSpeech();
      }
      saveState();
      updateHeaderAndLegend();
    });

    document.getElementById('wort-brand-menu-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const panel = document.getElementById('wort-brand-menu-panel');
      setWortBrandMenuOpen(!!panel?.hidden);
    });

    document.getElementById('wort-brand-menu-panel')?.addEventListener('click', (e) => {
      e.stopPropagation();
    });

    document.addEventListener('click', () => setWortBrandMenuOpen(false));

    // Word Bank Modal
    const elBankModal = document.getElementById('word-bank-modal');
    const elBankList = document.getElementById('word-bank-list');
    const elConfirmToast = document.getElementById('confirm-toast');
    const elConfirmToastMsg = document.getElementById('confirm-toast-msg');
    const elConfirmToastYes = document.getElementById('confirm-toast-yes');
    const elConfirmToastNo = document.getElementById('confirm-toast-no');
    let confirmToastOnYes = null;
    let confirmToastOnNo = null;

    function showConfirmToast({ message, yesLabel = 'OK', noLabel = 'Cancel', onYes, onNo } = {}) {
      if (!elConfirmToast) return;
      if (elConfirmToastMsg) elConfirmToastMsg.textContent = message || '';
      if (elConfirmToastYes) elConfirmToastYes.textContent = yesLabel;
      if (elConfirmToastNo) elConfirmToastNo.textContent = noLabel;
      confirmToastOnYes = typeof onYes === 'function' ? onYes : null;
      confirmToastOnNo = typeof onNo === 'function' ? onNo : null;
      elConfirmToast.classList.remove('hidden');
    }

    function hideConfirmToast() {
      if (elConfirmToast) elConfirmToast.classList.add('hidden');
      confirmToastOnYes = null;
      confirmToastOnNo = null;
    }

    function confirmRemoveFromUserPack(wordId, onRemoved) {
      if (!wordId || !isInUserPack(wordId)) return;
      const wordObj = VOCAB_BY_ID.get(wordId);
      const label = wordObj ? formatDisplayWord(wordObj) : 'this word';
      showConfirmToast({
        message: `Remove ${label} from My Pack?`,
        yesLabel: 'Remove',
        noLabel: 'Cancel',
        onYes: () => {
          if (!removeFromUserPack(wordId)) return;
          if (typeof onRemoved === 'function') onRemoved();
        },
      });
    }

    function isEditableKeyTarget(el) {
      if (!el || el === document.body) return false;
      const tag = el.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
      if (el.isContentEditable) return true;
      return false;
    }

    function isOverlayOpen(el) {
      return !!(el && !el.classList.contains('hidden'));
    }

    // Desktop Meaning MC: first keypress reveals 1–n hints; those digits answer immediately.
    document.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt' || e.key === 'Meta') return;
      if (isEditableKeyTarget(e.target)) return;
      noteDesktopKeyboardUsed();
      if (!/^[1-9]$/.test(e.key)) return;
      if (
        isOverlayOpen(elConfirmToast) ||
        isOverlayOpen(elTransPopover) ||
        isOverlayOpen(elBankModal) ||
        isOverlayOpen(document.getElementById('session-report-modal')) ||
        isOverlayOpen(document.getElementById('pack-skyline-modal'))
      ) {
        return;
      }
      const buttons = meaningMcAnswerButtons();
      const idx = Number(e.key) - 1;
      if (idx < 0 || idx >= buttons.length) return;
      e.preventDefault();
      buttons[idx].click();
    });

    /** Enter / Escape / arrows / Backspace / ? / P — game + Meaning/Sprint + TTS replay. */
    document.addEventListener('keydown', (e) => {
      const key = e.key;
      const handledKeys = new Set([
        'Enter',
        'Escape',
        'ArrowLeft',
        'ArrowRight',
        'ArrowUp',
        'ArrowDown',
        'Backspace',
        '?',
        'p',
        'P',
      ]);
      if (!handledKeys.has(key)) return;
      // Let focused fields keep their own keys (Meaning type, search, …).
      if (isEditableKeyTarget(e.target)) return;

      // P = (re)play TTS when a German cue is available.
      if (key === 'p' || key === 'P') {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        if (replayAvailableTts()) e.preventDefault();
        return;
      }

      if (isOverlayOpen(elConfirmToast)) {
        if (e.key !== 'Enter' && e.key !== 'Escape') return;
        e.preventDefault();
        if (e.key === 'Escape') {
          const fn = confirmToastOnNo;
          hideConfirmToast();
          if (fn) fn();
        } else {
          const fn = confirmToastOnYes;
          hideConfirmToast();
          if (fn) fn();
        }
        return;
      }

      if (isOverlayOpen(elTransPopover)) {
        if (e.key === 'Enter' || e.key === 'Escape') {
          if (hasTextSelection()) return;
          e.preventDefault();
          const packMenu = document.getElementById('trans-pack-menu');
          if (e.key === 'Escape' && packMenu && !packMenu.hasAttribute('hidden')) {
            setDictPackMenuOpen(false);
            return;
          }
          anchorIntroRunId++;
          revealSequenceRunId++;
          clearRevealHighlights();
          stopSpeech();
          hideTranslationPopup();
        }
        return;
      }

      if (isOverlayOpen(document.getElementById('session-report-modal'))) {
        if (e.key === 'Escape' || e.key === 'Enter') {
          e.preventDefault();
          closeSessionReport();
        }
        return;
      }

      if (isOverlayOpen(elBankModal)) {
        if (e.key === 'Escape') {
          e.preventDefault();
          closeWordBank();
        }
        return;
      }

      if (isOverlayOpen(document.getElementById('pack-skyline-modal'))) {
        if (e.key === 'Escape') {
          e.preventDefault();
          closePackSkyline();
        }
        return;
      }

      if (e.key === 'Escape') {
        setWortBrandMenuOpen(false);
      }

      // Meaning / Sprint: ↑↓ / ←→ move MC (or rate / override / trait) focus; Enter activates.
      if (activeScreen === 'meaning' || activeScreen === 'sprint') {
        if (
          e.key === 'ArrowUp' ||
          e.key === 'ArrowDown' ||
          e.key === 'ArrowLeft' ||
          e.key === 'ArrowRight'
        ) {
          const delta =
            e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1;
          if (moveKbChoiceFocus(delta)) {
            e.preventDefault();
          }
          return;
        }
        if (e.key === 'Enter' && activeChoiceContainer()) {
          e.preventDefault();
          activateKbChoiceFocus();
          return;
        }
      }

      // Sort game keyboard ops (only while the board is active, no overlays).
      if (activeScreen === 'game' && currentRound && !nextRoundTransitioning) {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          if (isChecked) return;
          const pending = currentUnsortedWord();
          if (!pending) return;
          e.preventDefault();
          assignWord(pending.id, e.key === 'ArrowLeft' ? 'left' : 'right');
          return;
        }
        if (e.key === 'Backspace') {
          if (isChecked) return;
          if (undoLastAssignment()) e.preventDefault();
          return;
        }
        if (e.key === '?') {
          if (isChecked) return;
          const pending = currentUnsortedWord();
          if (!pending) return;
          e.preventDefault();
          showTranslationPopup(pending, false);
          return;
        }
        // Enter = Check Answers / Next Round when the bar is visible.
        if (
          e.key === 'Enter' &&
          elPrimaryBtn &&
          !elPrimaryBtn.classList.contains('hidden')
        ) {
          e.preventDefault();
          elPrimaryBtn.click();
        }
      }
    });

    const elBankSearch = document.getElementById('bank-search');
    const elBankPackFilter = document.getElementById('bank-pack-filter');
    const elBankSort = document.getElementById('bank-sort');
    const elBankTraitFilters = document.getElementById('bank-trait-filters');
    const elBankCountLine = document.getElementById('bank-count-line');

    function formatMissAge(ts) {
      if (!ts) return '';
      const mins = Math.round((Date.now() - ts) / 60000);
      if (mins < 1) return 'just now';
      if (mins < 60) return `${mins}m ago`;
      const hrs = Math.round(mins / 60);
      if (hrs < 48) return `${hrs}h ago`;
      const days = Math.round(hrs / 24);
      return `${days}d ago`;
    }

    function escapeBankHtml(s) {
      return String(s ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function syncBankTraitFilterButtons() {
      if (!elBankTraitFilters) return;
      const traits = DOMAIN_CONFIG[appState.domain]?.traits || [];
      if (!traits.includes(bankTraitFilter) && bankTraitFilter !== 'all') {
        bankTraitFilter = 'all';
      }
      elBankTraitFilters.innerHTML = [
        `<button type="button" data-bank-trait="all" class="bank-filter-btn${bankTraitFilter === 'all' ? ' is-on' : ''} px-2.5 py-1 rounded-lg">Any trait</button>`,
        ...traits.map(t =>
          `<button type="button" data-bank-trait="${t}" class="bank-filter-btn${bankTraitFilter === t ? ' is-on' : ''} px-2.5 py-1 rounded-lg">${t}</button>`
        )
      ].join('');
      elBankTraitFilters.querySelectorAll('[data-bank-trait]').forEach(btn => {
        btn.addEventListener('click', () => {
          bankTraitFilter = btn.dataset.bankTrait;
          bankOpenId = null;
          bankRenderLimit = BANK_PAGE_SIZE;
          syncBankTraitFilterButtons();
          renderWordBank();
        });
      });
    }

    function syncBankPackOptions() {
      if (!elBankPackFilter) return;
      // Pack preview can belong to a different domain than the active practice.
      // Validate against that pack's domain so its id is not reset to "all".
      const optionDomain =
        bankViewMode === 'pack' && bankPackDomain && bankPackDomain !== 'all'
          ? bankPackDomain
          : appState.domain;
      const levels = LEVEL_DEFINITIONS[optionDomain] || [];
      const prev = bankPackFilter;
      elBankPackFilter.innerHTML =
        `<option value="all">All packs</option>` +
        `<option value="${USER_PACK_ID}">My Pack</option>` +
        levels.map(l => `<option value="${l.id}">${escapeBankHtml(l.title)}</option>`).join('');
      const stillValid =
        prev === 'all' ||
        prev === USER_PACK_ID ||
        levels.some((l) => String(l.id) === String(prev));
      bankPackFilter = stillValid ? prev : 'all';
      elBankPackFilter.value = String(bankPackFilter);
    }

    function syncBankModalTitle() {
      const titleEl = document.getElementById('bank-modal-title');
      if (!titleEl) return;
      if (bankViewMode === 'selected') {
        titleEl.textContent = 'Selected words';
        return;
      }
      if (bankViewMode === 'smart') {
        titleEl.textContent = smartDeckTitle(bankSmartId);
        return;
      }
      const levels = LEVEL_DEFINITIONS[bankPackDomain && bankPackDomain !== 'all' ? bankPackDomain : appState.domain] || [];
      if (bankViewMode === 'pack' && String(bankPackFilter) === USER_PACK_ID) {
        titleEl.textContent = 'My Pack';
        return;
      }
      const lvl = bankPackFilter !== 'all'
        ? levels.find((l) => String(l.id) === String(bankPackFilter))
        : null;
      if (bankViewMode === 'pack' && lvl) {
        titleEl.textContent = lvl.title;
      } else {
        titleEl.textContent = 'Word Bank';
      }
    }

    function syncBankChrome() {
      const grouped = bankViewMode === 'pack' || bankViewMode === 'selected' || bankViewMode === 'smart';
      document.getElementById('bank-filters-search')?.classList.toggle('hidden', bankViewMode === 'pack');
      document.getElementById('bank-filters-pack-sort')?.classList.add('hidden');
      document.getElementById('bank-filters-tier')?.classList.add('hidden');
      document.getElementById('bank-modal-footer')?.classList.toggle('hidden', grouped);
      document.getElementById('bank-pack-score-actions')?.classList.toggle('hidden', bankViewMode !== 'pack');
      const listSheet = bankViewMode === 'full' || bankViewMode === 'selected' || bankViewMode === 'smart';
      elBankModal.classList.toggle('is-list-sheet', listSheet);
    }

    function closeWordBank() {
      elBankModal.classList.add('hidden');
      bankOpenId = null;
      bankViewMode = 'full';
      bankPackDomain = null;
      bankQuery = '';
      syncBankChrome();
      syncBankModalTitle();
    }

    /**
     * @param {{ packId?: number|string }} [opts]
     */
    function openWordBank(opts = {}) {
      bankOpenId = null;
      bankRenderLimit = BANK_PAGE_SIZE;
      if (opts.smart) {
        bankViewMode = 'smart';
        bankSmartId = opts.smart;
        bankPackDomain = 'all';
        bankExpandedPackId = null;
        bankPackFilter = 'all';
        bankFilter = 'all';
        bankTraitFilter = 'all';
        bankQuery = '';
        bankSort = 'pack';
      } else if (opts.selected) {
        bankViewMode = 'selected';
        bankSmartId = null;
        bankPackDomain = 'all';
        bankExpandedPackId = null;
        bankPackFilter = 'all';
        bankFilter = 'all';
        bankTraitFilter = 'all';
        bankQuery = '';
        bankSort = 'pack';
      } else if (opts.packId != null && opts.packId !== '') {
        bankSmartId = null;
        bankViewMode = 'pack';
        bankExpandedPackId = null;
        bankPackFilter = String(opts.packId);
        bankFilter = 'all';
        bankTraitFilter = 'all';
        bankQuery = '';
        bankSort = 'score-asc';
      } else {
        bankViewMode = 'full';
        bankSmartId = null;
        bankPackDomain = null;
        bankExpandedPackId = null;
        bankPackFilter = 'all';
        bankFilter = 'all';
        bankTraitFilter = 'all';
        bankSort = 'pack';
      }
      syncBankPackOptions();
      syncBankTraitFilterButtons();
      syncBankModalTitle();
      syncBankChrome();
      if (elBankSearch) elBankSearch.value = bankQuery;
      if (elBankSort) elBankSort.value = bankSort;
      document.querySelectorAll('#bank-tier-filters [data-bank-filter]').forEach(b => {
        const on = b.dataset.bankFilter === bankFilter;
        b.className = `bank-filter-btn px-2.5 py-1 rounded-lg${on ? ' is-on' : ''}`;
      });
      renderWordBank();
      elBankModal.classList.remove('hidden');
      // Don't autofocus search on iOS — opens keyboard and can steal the first tap.
      if ((bankViewMode === 'full' || bankViewMode === 'selected' || bankViewMode === 'smart') && !isIOSAudioDevice()) {
        requestAnimationFrame(() => elBankSearch?.focus());
      }
    }

    document.getElementById('btn-open-bank-intro')?.addEventListener('click', () => openWordBank());
    document.getElementById('btn-open-bank-game')?.addEventListener('click', () => openWordBank());

    document.getElementById('combo-badge')?.addEventListener('click', () => {
      openPackSkyline();
    });
    document.getElementById('btn-open-skyline-meaning')?.addEventListener('click', () => {
      openPackSkyline();
    });
    document.getElementById('btn-close-skyline')?.addEventListener('click', closePackSkyline);
    elSkylineModal?.addEventListener('click', (e) => {
      if (e.target === elSkylineModal) closePackSkyline();
    });

    // Waveform icon stays decorative; the whole karaoke row is the replay hit target.
    document.querySelectorAll('[data-karaoke-replay]').forEach((btn) => {
      btn.innerHTML = ICON_SYM_VOICE_WAVE_SVG;
    });
    document.querySelectorAll('.wm-karaoke-row').forEach((row) => {
      row.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const rootId = row.querySelector('[data-karaoke-replay]')?.dataset?.karaokeReplay;
        if (rootId) replayDictKaraoke(rootId);
      });
    });

    document.getElementById('btn-close-bank')?.addEventListener('click', closeWordBank);

    elBankModal.addEventListener('click', (e) => {
      if (hasTextSelection()) return;
      if (e.target === elBankModal) closeWordBank();
    });

    document.querySelectorAll('#bank-tier-filters [data-bank-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        bankFilter = btn.dataset.bankFilter;
        bankOpenId = null;
        document.querySelectorAll('#bank-tier-filters [data-bank-filter]').forEach(b => {
          const on = b.dataset.bankFilter === bankFilter;
          b.className = `bank-filter-btn px-2.5 py-1 rounded-lg${on ? ' is-on' : ''}`;
        });
        bankRenderLimit = BANK_PAGE_SIZE;
        renderWordBank();
      });
    });

    let bankSearchTimer = null;
    elBankSearch?.addEventListener('input', () => {
      clearTimeout(bankSearchTimer);
      bankSearchTimer = setTimeout(() => {
        bankQuery = elBankSearch.value.trim();
        bankOpenId = null;
        bankRenderLimit = BANK_PAGE_SIZE;
        // Searching: auto-open the first matching deck.
        bankExpandedPackId = null;
        renderWordBank();
      }, 120);
    });

    elBankPackFilter?.addEventListener('change', () => {
      bankPackFilter = elBankPackFilter.value;
      bankOpenId = null;
      bankRenderLimit = BANK_PAGE_SIZE;
      syncBankModalTitle();
      renderWordBank();
    });

    elBankSort?.addEventListener('change', () => {
      bankSort = elBankSort.value;
      bankRenderLimit = BANK_PAGE_SIZE;
      renderWordBank();
    });

    function shortWordDef(word) {
      const gloss = primaryMeaningGloss(word);
      return String(gloss || word?.meaning || '').replace(/^the\s+/i, '');
    }

    function wordMatchesQuery(word, query) {
      if (!query) return true;
      const hay = `${word.word} ${word.meaning || ''} ${word.trait || ''} ${word.note || ''} ${shortWordDef(word)}`.toLowerCase();
      return hay.includes(query);
    }

    function wordRowHtml(word, { showRemove = false } = {}) {
      const unlocked = isCompoundUnlocked(word);
      const lock = unlocked
        ? ''
        : `<span class="bank-lock" title="Locked: learn the root word to Learned first" aria-label="Locked until root is Learned">${ICON_LOCK_SVG}</span>`;
      const removeBtn = showRemove
        ? `<button type="button" class="bank-pack-remove" data-user-pack-remove="${escapeBankHtml(word.id)}" aria-label="Remove from My Pack">Remove</button>`
        : '';
      const glyph = scoreGlyphHtml(displayScoreState(word), 42, { interactive: false });
      const def = shortWordDef(word);
      return `
        <div class="bank-pack-row${unlocked ? '' : ' opacity-70'}"
             data-bank-word-id="${escapeBankHtml(word.id)}" role="button" tabindex="0"
             title="Tap for dictionary">
          <span class="word-copy">
            <span class="truncate text-sm font-semibold inline-flex items-center gap-1" style="color:var(--ink)">${lock}<span class="truncate">${escapeBankHtml(formatDisplayWord(word))}</span></span>
            ${def ? `<span class="word-en">${escapeBankHtml(def)}</span>` : ''}
          </span>
          ${glyph}
          ${removeBtn}
        </div>
      `;
    }

    function bindWordListing(root, { onPackToggle, onUserPackRemove } = {}) {
      if (!root) return;
      root.querySelectorAll('[data-bank-word-id]').forEach((row) => {
        const wordObj = VOCAB_BY_ID.get(row.dataset.bankWordId);
        if (!wordObj) return;
        row.addEventListener('click', (ev) => {
          if (ev.target.closest('[data-score-glyph], [data-user-pack-remove]')) return;
          showTranslationPopup(wordObj, true);
        });
        row.addEventListener('keydown', (ev) => {
          if (ev.key !== 'Enter' && ev.key !== ' ') return;
          if (ev.target.closest('[data-score-glyph], [data-user-pack-remove]')) return;
          ev.preventDefault();
          showTranslationPopup(wordObj, true);
        });
      });
      root.querySelectorAll('[data-bank-deck-toggle]').forEach((btn) => {
        btn.addEventListener('click', () => {
          onPackToggle?.(btn.dataset.bankDeckToggle);
        });
      });
      root.querySelectorAll('[data-user-pack-remove]').forEach((btn) => {
        btn.addEventListener('click', (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          onUserPackRemove?.(btn.dataset.userPackRemove);
        });
      });
    }

    function listingDecks({ query = '', packKeys = null, wordIds = null } = {}) {
      const q = String(query || '').trim().toLowerCase();
      const selected = packKeys ? new Set(packKeys) : null;
      const idSet = wordIds ? new Set(wordIds) : null;
      const decks = setupPackCatalog().filter((pack) => !selected || selected.has(pack.key));
      const out = [];
      let count = 0;
      const seen = new Set();
      for (const pack of decks) {
        const words = setupUniqueWords(pack.words || [])
          .filter((w) => (!idSet || idSet.has(w.id) || (w.genderSourceId && idSet.has(w.genderSourceId))) && wordMatchesQuery(w, q))
          .sort((a, b) => String(a.word).localeCompare(String(b.word), 'de'));
        if (!words.length) continue;
        out.push({ pack, words });
        for (const w of words) {
          const key = w.genderSourceId || w.id;
          if (seen.has(key)) continue;
          seen.add(key);
          count += 1;
        }
      }
      return { decks: out, count };
    }

    function listingWords(opts = {}) {
      const listed = listingDecks(opts);
      const seen = new Set();
      const words = [];
      for (const deck of listed.decks) {
        for (const word of deck.words) {
          const shown = word.genderSourceId ? (VOCAB_BY_ID.get(word.genderSourceId) || word) : word;
          const key = shown.genderSourceId || shown.id;
          if (seen.has(key)) continue;
          seen.add(key);
          words.push(shown);
        }
      }
      words.sort((a, b) => String(a.word).localeCompare(String(b.word), 'de'));
      return { words, count: words.length };
    }

    function wordListCountText(count) {
      if (wordListGroupMode === 'word') return `${count} words · tap a word for dictionary`;
      return `${count} words · tap a deck · tap a word for dictionary`;
    }

    function syncWordListModeButtons() {
      document.querySelectorAll('[data-word-list-mode]').forEach((btn) => {
        const on = btn.dataset.wordListMode === wordListGroupMode;
        btn.classList.toggle('is-on', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }

    function flatListingHtml({ words, showRemoveForUser = false, emptyText = 'No words match.' }) {
      if (!words.length) {
        return `<div class="rounded-xl border border-dashed p-4 text-center text-xs" style="border-color:var(--line);color:var(--muted)">${escapeBankHtml(emptyText)}</div>`;
      }
      return words
        .map((word) => wordRowHtml(word, { showRemove: showRemoveForUser && isInUserPack(word.id) }))
        .join('');
    }

    function groupedListingHtml({ decks, expandedPackId, showRemoveForUser = false, emptyText = 'No words match.' }) {
      if (!decks.length) {
        return `<div class="rounded-xl border border-dashed p-4 text-center text-xs" style="border-color:var(--line);color:var(--muted)">${escapeBankHtml(emptyText)}</div>`;
      }
      return decks
        .map(({ pack, words }) => {
          const open = String(expandedPackId) === String(pack.key);
          const learnedOrBetter = words.filter((w) => (appState.scores[w.id] ?? 0) >= 3).length;
          const showRemove = showRemoveForUser && pack.key === 'user';
          return `
            <div class="bank-deck${open ? ' is-open' : ''}" data-bank-deck="${escapeBankHtml(pack.key)}">
              <button type="button" class="bank-deck-toggle" data-bank-deck-toggle="${escapeBankHtml(pack.key)}" aria-expanded="${open ? 'true' : 'false'}">
                <span class="bank-deck-title truncate">${escapeBankHtml(pack.title)}</span>
                <span class="flex items-center gap-1.5 shrink-0">
                  <span class="bank-deck-meta">${learnedOrBetter}/${words.length}</span>
                  <span class="bank-deck-chevron" aria-hidden="true">${ICON_CHEVRON_DOWN_SVG}</span>
                </span>
              </button>
              <div class="bank-deck-body">
                ${open ? words.map((w) => wordRowHtml(w, { showRemove })).join('') : ''}
              </div>
            </div>
          `;
        })
        .join('');
    }

    function renderWordsTab() {
      const list = document.getElementById('words-tab-list');
      const countEl = document.getElementById('words-tab-count');
      if (!list) return;
      syncWordListModeButtons();
      if (wordListGroupMode === 'word') {
        const listed = listingWords({ query: wordsTabQuery });
        if (countEl) countEl.textContent = wordListCountText(listed.count);
        list.innerHTML = flatListingHtml({ words: listed.words });
        bindWordListing(list);
        return;
      }
      const listed = listingDecks({ query: wordsTabQuery });
      if (wordsTabQuery && wordsTabExpandedPackId == null && listed.decks.length) {
        wordsTabExpandedPackId = listed.decks[0].pack.key;
      }
      if (countEl) {
        countEl.textContent = wordListCountText(listed.count);
      }
      list.innerHTML = groupedListingHtml({
        decks: listed.decks,
        expandedPackId: wordsTabExpandedPackId,
      });
      bindWordListing(list, {
        onPackToggle: (key) => {
          wordsTabExpandedPackId = wordsTabExpandedPackId === key ? null : key;
          renderWordsTab();
        },
      });
    }

    function renderWordBank() {
      if (!elBankList) return;
      syncWordListModeButtons();
      if (bankViewMode === 'full') {
        if (wordListGroupMode === 'word') {
          const listed = listingWords({ query: bankQuery });
          if (elBankCountLine) elBankCountLine.textContent = wordListCountText(listed.count);
          elBankList.innerHTML = flatListingHtml({ words: listed.words });
          bindWordListing(elBankList);
          return;
        }
        const listed = listingDecks({ query: bankQuery });
        if (bankQuery && bankExpandedPackId == null && listed.decks.length) {
          bankExpandedPackId = listed.decks[0].pack.key;
        }
        if (elBankCountLine) {
          elBankCountLine.textContent = wordListCountText(listed.count);
        }
        elBankList.innerHTML = groupedListingHtml({
          decks: listed.decks,
          expandedPackId: bankExpandedPackId,
        });
        bindWordListing(elBankList, {
          onPackToggle: (key) => {
            bankExpandedPackId = bankExpandedPackId === key ? null : key;
            renderWordBank();
          },
          onUserPackRemove: (id) => {
            confirmRemoveFromUserPack(id, () => {
              updateHeaderAndLegend();
              renderWordBank();
            });
          },
        });
        return;
      }

      if (bankViewMode === 'smart') {
        const listOpts = {
          query: bankQuery,
          packKeys: null,
          wordIds: [...smartDeckWordIds(bankSmartId || appState.setupSmartId)],
        };
        const emptyText = bankQuery ? 'No words match.' : 'No words in this smart deck.';
        if (wordListGroupMode === 'word') {
          const listed = listingWords(listOpts);
          if (elBankCountLine) elBankCountLine.textContent = wordListCountText(listed.count);
          elBankList.innerHTML = flatListingHtml({ words: listed.words, emptyText });
          bindWordListing(elBankList);
          return;
        }
        const listed = listingDecks(listOpts);
        if (bankQuery && bankExpandedPackId == null && listed.decks.length) {
          bankExpandedPackId = listed.decks[0].pack.key;
        }
        if (elBankCountLine) {
          elBankCountLine.textContent = wordListCountText(listed.count);
        }
        elBankList.innerHTML = groupedListingHtml({
          decks: listed.decks,
          expandedPackId: bankExpandedPackId,
          emptyText,
        });
        bindWordListing(elBankList, {
          onPackToggle: (key) => {
            bankExpandedPackId = bankExpandedPackId === key ? null : key;
            renderWordBank();
          },
        });
        return;
      }

      if (bankViewMode === 'selected') {
        const keys = [...setupSelectedKeys()];
        const listedOpts = { query: bankQuery, packKeys: keys.length ? keys : null };
        const showRemove = keys.includes('user');
        const removeOpts = {
          onUserPackRemove: (id) => {
            confirmRemoveFromUserPack(id, () => {
              updateHeaderAndLegend();
              renderWordBank();
            });
          },
        };
        if (wordListGroupMode === 'word') {
          const listed = listingWords(listedOpts);
          if (elBankCountLine) elBankCountLine.textContent = wordListCountText(listed.count);
          elBankList.innerHTML = flatListingHtml({
            words: listed.words,
            showRemoveForUser: showRemove,
          });
          bindWordListing(elBankList, removeOpts);
          return;
        }
        const listed = listingDecks(listedOpts);
        if (bankQuery && bankExpandedPackId == null && listed.decks.length) {
          bankExpandedPackId = listed.decks[0].pack.key;
        }
        if (elBankCountLine) {
          elBankCountLine.textContent = wordListCountText(listed.count);
        }
        elBankList.innerHTML = groupedListingHtml({
          decks: listed.decks,
          expandedPackId: bankExpandedPackId,
          showRemoveForUser: showRemove,
        });
        bindWordListing(elBankList, {
          onPackToggle: (key) => {
            bankExpandedPackId = bankExpandedPackId === key ? null : key;
            renderWordBank();
          },
          ...removeOpts,
        });
        return;
      }

      const listDomain =
        bankViewMode === 'pack' && bankPackDomain ? bankPackDomain : appState.domain;
      const domainItems = VOCAB_DATA.filter(
        (w) => (listDomain === 'all' || w.domain === listDomain) && !w.rootOnly,
      );
      const q = bankQuery.toLowerCase();
      const items = domainItems
        .filter((w) => {
          if (bankPackFilter !== 'all') {
            if (String(bankPackFilter) === USER_PACK_ID) {
              if (!isInUserPack(w.id)) return false;
            } else if (!wordInPack(w, bankPackFilter)) {
              return false;
            }
          }
          return wordMatchesQuery(w, q);
        })
        .sort((a, b) => String(a.word).localeCompare(String(b.word), 'de'));

      const userPackPreview = String(bankPackFilter) === USER_PACK_ID;
      if (elBankCountLine) {
        elBankCountLine.textContent = userPackPreview
          ? `${items.length} words · Remove or tap a word for dictionary`
          : `${items.length} words · tap a word for dictionary`;
      }
      if (!items.length) {
        elBankList.innerHTML = `
          <div class="rounded-xl border border-dashed p-4 text-center text-xs" style="border-color:var(--line);color:var(--muted)">
            ${userPackPreview ? 'No words in My Pack yet — add from the dictionary.' : 'No words match.'}
          </div>`;
        return;
      }
      elBankList.innerHTML = items.map((w) => wordRowHtml(w, { showRemove: userPackPreview })).join('');
      bindWordListing(elBankList, {
        onUserPackRemove: (id) => {
          confirmRemoveFromUserPack(id, () => {
            updateHeaderAndLegend();
            renderWordBank();
          });
        },
      });
    }

    document.getElementById('btn-clear-combos')?.addEventListener('click', () => {
      appState.seenCombinations = [];
      saveState();
      renderWordBank();
      document.getElementById('combo-pool-status').textContent = 'Unique set';
    });

    function scoreIdsForWords(words) {
      const ids = new Set((words || []).map((w) => w.id).filter(Boolean));
      const nounIds = new Set(
        (words || []).filter((w) => w.domain === 'nouns').map((w) => w.id),
      );
      for (const w of VOCAB_DATA) {
        if (w.domain === 'plurals' && w.genderSourceId && nounIds.has(w.genderSourceId)) {
          ids.add(w.id);
        }
      }
      return [...ids];
    }

    function clearScoresForIds(ids, skill) {
      for (const id of ids) {
        const item = VOCAB_BY_ID.get(id);
        if (!item) continue;
        if (skill === 'all' || skill === 'sort') {
          const seed = typeof item.initialScore === 'number' ? item.initialScore : 0;
          appState.scores[id] = seed;
          if (appState.lastMissAt) delete appState.lastMissAt[id];
          if (appState.lastMissRound) delete appState.lastMissRound[id];
          if (appState.lastSeenAt) delete appState.lastSeenAt[id];
          if (getTier(seed) !== 'learning') appState.introduced[id] = true;
          else if (appState.introduced) delete appState.introduced[id];
        }
        if (skill === 'all' || skill === 'meaning') {
          const meaningId = meaningCanonId(id);
          appState.meaningScores[meaningId] = 0;
          appState.meaningTypeScores[meaningId] = 0;
          if (appState.meaningBootstrapped) delete appState.meaningBootstrapped[meaningId];
          if (appState.meaningLastMissAt) delete appState.meaningLastMissAt[meaningId];
          if (appState.meaningLastMissRound) delete appState.meaningLastMissRound[meaningId];
          if (appState.meaningLastSeenAt) delete appState.meaningLastSeenAt[meaningId];
          if (appState.meaningUserAliases) delete appState.meaningUserAliases[meaningId];
        }
        if (skill === 'all' || skill === 'plurals') {
          appState.pluralRecognizeScores[id] = 0;
          appState.pluralProduceScores[id] = 0;
        }
        if (skill === 'all' && appState.pictureScores) {
          appState.pictureScores[id] = 0;
        }
      }
      saveState();
      if (skill === 'plurals') {
        wort2Sync?.noteClear?.(ids, 'pluralRecognize');
        wort2Sync?.noteClear?.(ids, 'pluralProduce');
      } else {
        wort2Sync?.noteClear?.(ids, skill === 'all' ? 'all' : skill);
        if (skill === 'meaning') wort2Sync?.noteClear?.(ids, 'meaningType');
      }
      updateHeaderAndLegend();
      if (elBankModal && !elBankModal.classList.contains('hidden')) renderWordBank();
    }

    function skillClearLabel(skill) {
      if (skill === 'sort') return 'Sort';
      if (skill === 'meaning') return 'Meaning';
      if (skill === 'plurals') return 'Plural';
      return 'all';
    }

    function confirmClearScores(scopeLabel, ids, skill, afterClear) {
      if (!ids.length) return;
      const skillLabel = skillClearLabel(skill);
      const what = skill === 'all' ? 'all scores' : `${skillLabel} scores`;
      showConfirmToast({
        message: `Clear ${what} for ${scopeLabel}?`,
        yesLabel: 'Clear',
        noLabel: 'Cancel',
        onYes: () => {
          clearScoresForIds(ids, skill);
          if (typeof afterClear === 'function') afterClear();
        },
      });
    }

    let menuClearScope = '';
    let menuClearSkill = '';
    let menuClearOpen = false;

    function selectedClearIds() {
      return scoreIdsForWords(setupUniqueWords(setupSelectedWords()));
    }

    function resetMenuClearScores() {
      menuClearOpen = false;
      menuClearScope = '';
      menuClearSkill = '';
      document.getElementById('menu-clear-scores')?.classList.add('hidden');
      document.getElementById('btn-menu-clear-scores')?.setAttribute('aria-expanded', 'false');
      const ack = document.getElementById('clear-scores-ack');
      if (ack) ack.checked = false;
      const typed = document.getElementById('clear-scores-type');
      if (typed) typed.value = '';
      syncMenuClearScores();
    }

    function syncMenuClearScores() {
      const selectedBtn = document.querySelector('[data-clear-scope="selected"]');
      const selectedIds = selectedClearIds();
      if (selectedBtn) selectedBtn.disabled = selectedIds.length === 0;
      document.querySelectorAll('[data-clear-scope]').forEach((btn) => {
        btn.classList.toggle('is-on', btn.dataset.clearScope === menuClearScope);
      });
      document.querySelectorAll('[data-clear-skill]').forEach((btn) => {
        btn.classList.toggle('is-on', btn.dataset.clearSkill === menuClearSkill);
      });
      document.getElementById('clear-scores-type-wrap')?.classList.toggle('hidden', menuClearScope !== 'all');
      const ack = !!document.getElementById('clear-scores-ack')?.checked;
      const typed = String(document.getElementById('clear-scores-type')?.value || '').trim();
      const typeOk = menuClearScope !== 'all' || typed === 'CLEAR';
      const scopeOk = menuClearScope === 'all' || (menuClearScope === 'selected' && selectedIds.length > 0);
      const go = document.getElementById('btn-clear-scores-go');
      if (go) go.disabled = !(menuClearOpen && scopeOk && menuClearSkill && ack && typeOk);
    }

    function revealClearScoresGo() {
      const go = document.getElementById('btn-clear-scores-go');
      if (go && !go.disabled) go.scrollIntoView({ block: 'nearest' });
    }

    document.getElementById('btn-menu-clear-scores')?.addEventListener('click', () => {
      menuClearOpen = !menuClearOpen;
      document.getElementById('menu-clear-scores')?.classList.toggle('hidden', !menuClearOpen);
      document.getElementById('btn-menu-clear-scores')?.setAttribute('aria-expanded', String(menuClearOpen));
      if (!menuClearOpen) resetMenuClearScores();
      else {
        syncMenuClearScores();
        document.getElementById('menu-clear-scores')?.scrollIntoView({ block: 'nearest' });
      }
    });
    document.getElementById('menu-clear-scores')?.addEventListener('click', (ev) => {
      const scopeBtn = ev.target.closest('[data-clear-scope]');
      if (scopeBtn && !scopeBtn.disabled) {
        menuClearScope = scopeBtn.dataset.clearScope;
        syncMenuClearScores();
        revealClearScoresGo();
        return;
      }
      const skillBtn = ev.target.closest('[data-clear-skill]');
      if (skillBtn) {
        menuClearSkill = skillBtn.dataset.clearSkill;
        syncMenuClearScores();
        revealClearScoresGo();
      }
    });
    document.getElementById('clear-scores-ack')?.addEventListener('change', () => {
      syncMenuClearScores();
      revealClearScoresGo();
    });
    document.getElementById('clear-scores-type')?.addEventListener('input', () => {
      syncMenuClearScores();
      revealClearScoresGo();
    });
    document.getElementById('btn-clear-scores-go')?.addEventListener('click', () => {
      if (!menuClearScope || !['all', 'sort', 'meaning', 'plurals'].includes(menuClearSkill)) return;
      const ack = !!document.getElementById('clear-scores-ack')?.checked;
      const typed = String(document.getElementById('clear-scores-type')?.value || '').trim();
      if (!ack) return;
      if (menuClearScope === 'all' && typed !== 'CLEAR') return;
      const skill = menuClearSkill;
      if (menuClearScope === 'selected') {
        const ids = selectedClearIds();
        if (!ids.length) return;
        confirmClearScores('the selected packs', ids, skill, () => setWortBrandMenuOpen(false));
        return;
      }
      if (menuClearScope === 'all') {
        confirmClearScores(
          'every word',
          VOCAB_DATA.filter((w) => !w.rootOnly).map((w) => w.id),
          skill,
          () => setWortBrandMenuOpen(false),
        );
      }
    });

    document.getElementById('btn-clear-pack-selection')?.addEventListener('click', () => {
      ensureSetupPackKeys();
      if (!appState.setupPackKeys?.length && !smartDeckActive()) return;
      appState.setupPackKeys = [];
      setSelectedSmartIds([]);
      syncSelectedPacksFromSetup();
      saveState();
      updateHeaderAndLegend();
    });

    document.getElementById('bank-pack-score-actions')?.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-clear-pack-scores]');
      if (!btn) return;
      const skill = btn.dataset.clearPackScores;
      if (!['all', 'sort', 'meaning', 'plurals'].includes(skill)) return;
      const words = [...document.querySelectorAll('#word-bank-list [data-bank-word-id]')]
        .map((row) => VOCAB_BY_ID.get(row.dataset.bankWordId))
        .filter(Boolean);
      const title = document.getElementById('bank-modal-title')?.textContent || 'this pack';
      confirmClearScores(title, scoreIdsForWords(words), skill);
    });

    document.getElementById('btn-reset-progress')?.addEventListener('click', () => {
      showConfirmToast({
        message: 'Reset all word mastery scores to default?',
        yesLabel: 'Reset',
        noLabel: 'Cancel',
        onYes: () => {
          appState.introduced = {};
          appState.lastMissAt = {};
          appState.meaningLastMissAt = {};
          appState.lastMissRound = {};
          appState.meaningLastMissRound = {};
          appState.lastSeenAt = {};
          appState.meaningLastSeenAt = {};
          appState.roundsPlayed = 0;
          appState.meaningUserAliases = {};
          appState.meaningBootstrapped = {};
          VOCAB_DATA.forEach(item => {
            const seed = typeof item.initialScore === 'number' ? item.initialScore : 0;
            appState.scores[item.id] = seed;
            appState.meaningScores[item.id] = 0;
            appState.meaningTypeScores[item.id] = 0;
            appState.pluralRecognizeScores[item.id] = 0;
            appState.pluralProduceScores[item.id] = 0;
            appState.pictureScores[item.id] = 0;
            appState.scoreModel = 'split-v2';
            if (getTier(seed) !== 'learning') {
              appState.introduced[item.id] = true;
            }
          });
          appState.selectedPacks = { nouns: [1], case: [1], plurals: [1] };
          appState.setupPackKeys = ['nouns:1', 'case:1', 'plurals:1'];
          appState.seenCombinations = [];
          appState.streak = 0;
          bankOpenId = null;
          saveState();
          wort2Sync?.noteReset?.();
          updateHeaderAndLegend();
          renderWordBank();
          if (activeScreen === 'game') {
            startNewRound();
          }
        }
      });
    });

    elConfirmToastNo?.addEventListener('click', () => {
      const fn = confirmToastOnNo;
      hideConfirmToast();
      if (fn) fn();
    });

    elConfirmToastYes?.addEventListener('click', () => {
      const fn = confirmToastOnYes;
      hideConfirmToast();
      if (fn) fn();
    });

    function bindNavShell() {
      document.querySelectorAll('.app-nav-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
          const tab = btn.dataset.tab;
          if (!['practice', 'progress', 'words'].includes(tab)) return;
          appTab = tab;
          if (tab === 'practice') practicePage = 'home';
          showScreen('intro');
        });
      });
      document.getElementById('hero-meaning')?.addEventListener('click', () => openPracticeSetup('meaning'));
      document.getElementById('hero-sort')?.addEventListener('click', () => openPracticeSetup('sort'));
      document.getElementById('btn-setup-home')?.addEventListener('click', () => {
        setSetupConfigOpen(false);
        practicePage = 'home';
        appTab = 'practice';
        showScreen('intro');
      });
      document.getElementById('progress-lanes')?.addEventListener('click', (ev) => {
        const btn = ev.target.closest('[data-lane]');
        if (!btn) return;
        progressLane = btn.dataset.lane;
        renderProgressTab();
      });
      document.getElementById('btn-progress-session')?.addEventListener('click', () => {
        if (lastSessionReport) openSessionReport(lastSessionReport);
      });
      document.getElementById('words-tab-search')?.addEventListener('input', (ev) => {
        wordsTabQuery = String(ev.target.value || '').trim();
        wordsTabExpandedPackId = null;
        renderWordsTab();
      });
      document.querySelectorAll('[data-word-list-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const next = btn.dataset.wordListMode === 'word' ? 'word' : 'pack';
          if (wordListGroupMode === next) return;
          wordListGroupMode = next;
          syncWordListModeButtons();
          renderWordsTab();
          if (!elBankModal.classList.contains('hidden')) renderWordBank();
        });
      });
    }

    // =========================================================================
    // 8. BOOTSTRAP
    // =========================================================================
    function bootWortMatch() {
      document.documentElement.dataset.wortBoot = 'nav-shell1';
      headerStatusMsg = '';
      headerStatusSticky = false;
      paintHeaderStatus();
      let themePref = 'system';
      try {
        themePref = localStorage.getItem('schnapp-theme') || 'system';
      } catch (_) {}
      applyWortTheme(themePref);
      document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
        btn.addEventListener('click', () => applyWortTheme(btn.dataset.themeChoice));
      });
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        let pref = 'system';
        try {
          pref = localStorage.getItem('schnapp-theme') || 'system';
        } catch (_) {}
        if (pref === 'system') applyWortTheme('system');
      });

      // Clear any stuck overlay that might have been left without `.hidden`.
    ['translation-popover', 'session-report-modal', 'word-bank-modal', 'pack-skyline-modal', 'confirm-toast', 'sync-blocking-overlay', 'sync-seed-modal', 'pool-exhausted-panel'].forEach((id) => {
      document.getElementById(id)?.classList.add('hidden');
    });
      syncOverlayDepth = 0;

      loadState();
      loadLastSessionReport();

      document.getElementById('sync-seed-cloud')?.addEventListener('click', () => {
        resolveSyncSeedChoice('cloud');
      });
      document.getElementById('sync-seed-device')?.addEventListener('click', () => {
        resolveSyncSeedChoice('device');
      });
      document.getElementById('sync-seed-max')?.addEventListener('click', () => {
        resolveSyncSeedChoice('max');
      });

      wort2Sync = createWort2Sync({
        getAppState: () => appState,
        persistAppState: () => saveState(),
        applyRemoteProgress: applySyncProgressToApp,
        vocabById: VOCAB_BY_ID,
        onStatus: (info) => renderSyncStatus(info),
        onSeedConflict: (info) => chooseSyncSeedConflict(info),
      });
      const clientInput = document.getElementById('sync-client-id');
      if (clientInput) {
        clientInput.value = wort2Sync.clientId() || '';
        clientInput.addEventListener('change', () => {
          wort2Sync.setClientId(clientInput.value.trim());
          wort2Sync.init();
          renderSyncStatus();
        });
      }
      document.getElementById('btn-sync-sign-in')?.addEventListener('click', async () => {
        try {
          if (clientInput?.value.trim()) wort2Sync.setClientId(clientInput.value.trim());
          await wort2Sync.signIn();
          if (wort2Sync && syncStatusInfo.signedIn) {
            await runBlockingSync(async () => wort2Sync.syncIfPossible());
            await wort2Sync.checkPeerRecency();
            updateHeaderAndLegend();
          }
        } catch (err) {
          renderSyncStatus({ lastError: String(err?.message || err) });
        }
      });
      document.getElementById('btn-sync-sign-out')?.addEventListener('click', () => {
        wort2Sync.signOut();
      });
      document.getElementById('btn-sync-now')?.addEventListener('click', async () => {
        try {
          if (clientInput?.value.trim()) wort2Sync.setClientId(clientInput.value.trim());
          await runBlockingSync(async () => wort2Sync.syncNow());
          await wort2Sync.checkPeerRecency();
          updateHeaderAndLegend();
        } catch (err) {
          renderSyncStatus({ lastError: String(err?.message || err) });
        }
      });
      document.getElementById('btn-sync-session')?.addEventListener('click', async () => {
        try {
          await runBlockingSync(async () => wort2Sync.syncNow());
          await wort2Sync.checkPeerRecency();
          updateHeaderAndLegend();
        } catch (err) {
          renderSyncStatus({ lastError: String(err?.message || err) });
        }
      });

      refreshLocalBackupShareLabel();
      document.getElementById('btn-local-backup-share')?.addEventListener('click', () => {
        void shareOrDownloadLocalBackup().catch((err) => {
          renderSyncStatus({ lastError: String(err?.message || err) });
        });
      });
      document.getElementById('btn-local-backup-restore')?.addEventListener('click', () => {
        setWortBrandMenuOpen(false);
        const input = document.getElementById('local-backup-file');
        if (!input) return;
        input.value = '';
        input.click();
      });
      document.getElementById('local-backup-file')?.addEventListener('change', (ev) => {
        const file = ev.target?.files?.[0];
        if (!file) return;
        void restoreLocalBackupFromFile(file).finally(() => {
          ev.target.value = '';
        });
      });

      wort2Sync.init();
      appTab = 'practice';
      practicePage = 'home';
      showScreen('intro');
      refreshIntroSessionCard();
      bindNavShell();
      // Start-of-session pull when already signed in (token still live in this tab).
      void (async () => {
        if (!syncStatusInfo.signedIn) return;
        await runBlockingSync(async () => wort2Sync.syncIfPossible());
        await wort2Sync.checkPeerRecency();
        updateHeaderAndLegend();
      })();
    }

    if (document.readyState === 'loading') {
      window.addEventListener('DOMContentLoaded', bootWortMatch, { once: true });
    } else {
      bootWortMatch();
    }
