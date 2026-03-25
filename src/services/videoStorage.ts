
const DB_NAME = '99_driver_video_db_v2'; // Versão 2 para forçar atualização
const STORE_NAME = 'videos';
const VIDEO_KEY_PREFIX = 'video_';

const getDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error("IndexedDB não suportado ou indisponível."));
      return;
    }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = (e: any) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = (e: any) => resolve(e.target.result);
    request.onerror = (e: any) => reject(e.target.error);
  });
};

const getSessionKey = (sessionId: string = 'default') => `${VIDEO_KEY_PREFIX}${sessionId}`;

export const saveVideoToDB = async (videoBlob: Blob, sessionId: string = 'default'): Promise<void> => {
  console.log(`Attempting to save video to DB for session: ${sessionId}, size: ${videoBlob.size}`);
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.put(videoBlob, getSessionKey(sessionId));
    transaction.oncomplete = () => {
      console.log(`Video saved successfully for session: ${sessionId}`);
      resolve();
    };
    transaction.onerror = () => {
      console.error(`Transaction error saving video for session: ${sessionId}`, transaction.error);
      reject(transaction.error);
    };
    request.onerror = (e: any) => {
      const error = e.target.error;
      console.error(`Request error saving video for session: ${sessionId}`, error);
      if (error && (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED')) {
        reject(new Error("Espaço insuficiente no dispositivo para salvar o vídeo."));
      } else {
        reject(error);
      }
    };
  });
};

export const getVideoFromDB = async (sessionId: string = 'default'): Promise<Blob | null> => {
  console.log(`Attempting to get video from DB for session: ${sessionId}`);
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(getSessionKey(sessionId));
      request.onsuccess = () => {
        if (request.result) {
          console.log(`Video found in DB for session: ${sessionId}, size: ${request.result.size}`);
        } else {
          console.log(`No video found in DB for session: ${sessionId}`);
        }
        resolve(request.result || null);
      };
      request.onerror = () => {
        console.error(`Error getting video from DB for session: ${sessionId}`, request.error);
        reject(request.error);
      };
    });
  } catch (e) {
    console.error("IndexedDB not supported or failed:", e);
    return null;
  }
};

export const deleteVideoFromDB = async (sessionId: string = 'default'): Promise<void> => {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(getSessionKey(sessionId));
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
};

export const renameVideoInDB = async (oldSessionId: string, newSessionId: string): Promise<void> => {
  const video = await getVideoFromDB(oldSessionId);
  if (video) {
    await saveVideoToDB(video, newSessionId);
    await deleteVideoFromDB(oldSessionId);
  }
};
