import { uid } from './wort2-sync-types.js';

/**
 * In-memory Drive folder shared across "devices" in one page.
 * Useful for two-panel concurrent sync demos without Google OAuth.
 */
export function createMockDrive({ sharedFolder = null } = {}) {
  const folder = sharedFolder || {
    files: new Map(),
  };

  function nowIso() {
    return new Date().toISOString();
  }

  return {
    kind: 'mock',
    folder,
    async listFiles() {
      return [...folder.files.values()].map((f) => ({
        id: f.id,
        name: f.name,
        createdTime: f.createdTime,
        modifiedTime: f.modifiedTime,
        appProperties: { ...f.appProperties },
        kind: f.appProperties?.kind,
        maxClock: f.appProperties?.maxClock,
        deviceId: f.appProperties?.deviceId,
        snapshotId: f.appProperties?.snapshotId,
      }));
    },
    async readFile(fileId) {
      const f = folder.files.get(fileId);
      if (!f) throw new Error(`Mock Drive: missing file ${fileId}`);
      return JSON.parse(f.content);
    },
    async createFile({ name, body, appProperties = {} }) {
      const id = uid('file');
      const stamp = nowIso();
      folder.files.set(id, {
        id,
        name,
        content: JSON.stringify(body),
        appProperties: { ...appProperties },
        createdTime: stamp,
        modifiedTime: stamp,
      });
      return { id, name, createdTime: stamp, modifiedTime: stamp, appProperties };
    },
    async updateFile(fileId, { body, appProperties } = {}) {
      const f = folder.files.get(fileId);
      if (!f) throw new Error(`Mock Drive: missing file ${fileId}`);
      if (body !== undefined) f.content = JSON.stringify(body);
      if (appProperties) f.appProperties = { ...f.appProperties, ...appProperties };
      f.modifiedTime = nowIso();
      return { id: f.id, name: f.name, modifiedTime: f.modifiedTime, appProperties: f.appProperties };
    },
    async deleteFile(fileId) {
      folder.files.delete(fileId);
    },
    dump() {
      return [...folder.files.values()].map((f) => ({
        id: f.id,
        name: f.name,
        appProperties: f.appProperties,
        createdTime: f.createdTime,
        modifiedTime: f.modifiedTime,
        body: JSON.parse(f.content),
      }));
    },
  };
}
