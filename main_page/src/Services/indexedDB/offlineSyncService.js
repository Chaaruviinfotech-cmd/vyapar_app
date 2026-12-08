import axios from 'axios';
import localDB from './db_config';

let isSyncing = false;

/**
 * Checks whether an Axios error indicates the backend/network is unreachable.
 */
export const isNetworkError = (err) => {
  if (!err) return false;
  if (!navigator.onLine) return true;
  if (err.code === 'ERR_NETWORK' || err.code === 'ECONNABORTED') return true;
  return !err.response;
};

/**
 * Queues an offline CREATE or UPDATE operation in IndexedDB.
 */
export const enqueueOfflineAction = async ({
  entity,
  action,
  method,
  url,
  payload,
  recordId,
}) => {
  await localDB.sync_queue.add({
    entity,
    action,
    method,
    url,
    payload,
    recordId,
    status: 'PENDING',
    createdAt: Date.now(),
  });
};

/**
 * Replays all pending offline operations in order when the backend is reachable.
 */
export const syncPendingQueue = async () => {
  if (isSyncing) return { synced: 0 };
  isSyncing = true;
  let syncedCount = 0;

  try {
    const pendingItems = await localDB.sync_queue
      .where('status')
      .equals('PENDING')
      .sortBy('createdAt');

    for (const item of pendingItems) {
      try {
        const res = await axios({
          method: item.method,
          url: item.url,
          data: item.payload,
        });

        // Update local record sync_status (and server id if returned)
        if (item.entity && localDB[item.entity] && item.recordId) {
          const serverId = res?.data?.id || res?.data?.data?.id;
          const existing = await localDB[item.entity].get(item.recordId);
          if (existing) {
            if (serverId && serverId !== item.recordId) {
              await localDB[item.entity].delete(item.recordId);
              await localDB[item.entity].put({
                ...existing,
                id: serverId,
                sync_status: 'SYNCED',
              });
            } else {
              await localDB[item.entity].update(item.recordId, {
                sync_status: 'SYNCED',
              });
            }
          }
        }

        await localDB.sync_queue.delete(item.id);
        syncedCount += 1;
      } catch (err) {
        if (isNetworkError(err)) {
          // Stop processing further items until connection is restored
          break;
        }
        // Mark non-network/validation errors so they don't block the queue forever
        await localDB.sync_queue.update(item.id, {
          status: 'FAILED',
          error: err?.response?.data?.message || err.message,
        });
      }
    }
  } finally {
    isSyncing = false;
  }

  return { synced: syncedCount };
};

/**
 * Starts automatic background sync on network restore and periodic interval.
 */
export const startAutoSync = (intervalMs = 15000) => {
  const handleOnline = () => {
    syncPendingQueue();
  };

  window.addEventListener('online', handleOnline);
  const timer = setInterval(() => {
    if (navigator.onLine) {
      syncPendingQueue();
    }
  }, intervalMs);

  // Initial sync attempt on startup
  syncPendingQueue();

  return () => {
    window.removeEventListener('online', handleOnline);
    clearInterval(timer);
  };
};
