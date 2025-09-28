import { openDB, DBSchema, IDBPDatabase } from 'idb';

interface TraceHerbsDB extends DBSchema {
  batches: {
    key: string;
    value: {
      id: string;
      name: string;
      createdAt: number;
      status: 'pending' | 'testing' | 'processing' | 'approved' | 'finalized';
      createdBy: string;
    };
    indexes: { 'by-status': string };
  };
  events: {
    key: string;
    value: {
      id: string;
      batchId: string;
      type: 'collection' | 'test' | 'processing' | 'transfer' | 'approval' | 'finalization';
      timestamp: number;
      data: any;
      hash?: string;
      actor: string;
      location?: { lat: number; lon: number; heading?: number };
    };
    indexes: { 'by-batch': string; 'by-type': string };
  };
  outbox: {
    key: string;
    value: {
      id: string;
      batchId: string;
      eventId: string;
      type: string;
      data: any;
      attempts: number;
      lastAttempt?: number;
      createdAt: number;
    };
    indexes: { 'by-batch': string };
  };
  files: {
    key: string;
    value: {
      id: string;
      batchId: string;
      eventId: string;
      type: string;
      name: string;
      data: Blob;
      hash: string;
      previewHash: string;
      timestamp: number;
    };
    indexes: { 'by-batch': string; 'by-hash': string };
  };
  settings: {
    key: string;
    value: {
      key: string;
      value: any;
    };
  };
}

let dbPromise: Promise<IDBPDatabase<TraceHerbsDB>> | null = null;

export const initDB = async () => {
  if (!dbPromise) {
    dbPromise = openDB<TraceHerbsDB>('traceherbs-db', 1, {
      upgrade(db) {
        // Create stores
        const batchStore = db.createObjectStore('batches', { keyPath: 'id' });
        batchStore.createIndex('by-status', 'status');

        const eventStore = db.createObjectStore('events', { keyPath: 'id' });
        eventStore.createIndex('by-batch', 'batchId');
        eventStore.createIndex('by-type', 'type');

        const outboxStore = db.createObjectStore('outbox', { keyPath: 'id' });
        outboxStore.createIndex('by-batch', 'batchId');

        const fileStore = db.createObjectStore('files', { keyPath: 'id' });
        fileStore.createIndex('by-batch', 'batchId');
        fileStore.createIndex('by-hash', 'hash');

        db.createObjectStore('settings', { keyPath: 'key' });
      },
    });
  }
  return dbPromise;
};

export const getDB = async () => {
  if (!dbPromise) {
    return initDB();
  }
  return dbPromise;
};

// Batch operations
export const createBatch = async (batch: TraceHerbsDB['batches']['value']) => {
  const db = await getDB();
  return db.put('batches', batch);
};

export const getBatch = async (id: string) => {
  const db = await getDB();
  return db.get('batches', id);
};

export const getBatchesByStatus = async (status: string) => {
  const db = await getDB();
  return db.getAllFromIndex('batches', 'by-status', status);
};

export const getAllBatches = async () => {
  const db = await getDB();
  return db.getAll('batches');
};

export const updateBatchStatus = async (id: string, status: TraceHerbsDB['batches']['value']['status']) => {
  const db = await getDB();
  const batch = await db.get('batches', id);
  if (batch) {
    batch.status = status;
    return db.put('batches', batch);
  }
  return null;
};

// Event operations
export const addEvent = async (event: TraceHerbsDB['events']['value']) => {
  const db = await getDB();
  return db.put('events', event);
};

export const getEventsByBatch = async (batchId: string) => {
  const db = await getDB();
  return db.getAllFromIndex('events', 'by-batch', batchId);
};

// Outbox operations
export const addToOutbox = async (item: TraceHerbsDB['outbox']['value']) => {
  const db = await getDB();
  return db.put('outbox', item);
};

export const getOutboxItems = async () => {
  const db = await getDB();
  return db.getAll('outbox');
};

export const removeFromOutbox = async (id: string) => {
  const db = await getDB();
  return db.delete('outbox', id);
};

export const updateOutboxAttempt = async (id: string) => {
  const db = await getDB();
  const item = await db.get('outbox', id);
  if (item) {
    item.attempts += 1;
    item.lastAttempt = Date.now();
    return db.put('outbox', item);
  }
  return null;
};

// File operations
export const saveFile = async (file: TraceHerbsDB['files']['value']) => {
  const db = await getDB();
  return db.put('files', file);
};

export const getFilesByBatch = async (batchId: string) => {
  const db = await getDB();
  return db.getAllFromIndex('files', 'by-batch', batchId);
};

export const getFileByHash = async (hash: string) => {
  const db = await getDB();
  return db.getFromIndex('files', 'by-hash', hash);
};

// Settings operations
export const setSetting = async (key: string, value: any) => {
  const db = await getDB();
  return db.put('settings', { key, value });
};

export const getSetting = async (key: string) => {
  const db = await getDB();
  const setting = await db.get('settings', key);
  return setting?.value;
};