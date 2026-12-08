import axios from 'axios';
import localDB from '../indexedDB/db_config';
import { enqueueOfflineAction, isNetworkError } from '../indexedDB/offlineSyncService';
import { BASE_URL } from '../apiConfig';

export const fetchItemsAction = (businessId) => async (dispatch) => {
  try {
    if (navigator.onLine) {
      const res = await axios.get(`${BASE_URL}/items/${businessId}`);
      if (res.data.success && Array.isArray(res.data.items)) {
        await localDB.items.bulkPut(
          res.data.items.map((item) => ({ ...item, businessId, sync_status: 'SYNCED' }))
        );
        dispatch({ type: 'FETCH_ITEMS_SUCCESS', payload: res.data.items });
      }
      return res.data;
    }
  } catch (err) {
    if (!isNetworkError(err)) {
      console.error('Failed to fetch items:', err);
    }
  }
  const localItems = await localDB.items.where('businessId').equals(businessId).toArray();
  dispatch({ type: 'FETCH_ITEMS_SUCCESS', payload: localItems });
  return { success: true, items: localItems, offline: true };
};

export const saveItemAction = (payload, editingId = null) => async (dispatch) => {
  const recordId = editingId || crypto.randomUUID();
  const url = editingId ? `${BASE_URL}/items/${editingId}` : `${BASE_URL}/items`;
  const method = editingId ? 'PUT' : 'POST';

  try {
    if (navigator.onLine) {
      const res = await axios({ method, url, data: payload });
      if (res.data?.success) {
        const savedId = res.data?.id || res.data?.item?.id || recordId;
        await localDB.items.put({ ...payload, id: savedId, sync_status: 'SYNCED' });
        dispatch({ type: 'SAVE_ITEM_SUCCESS', payload: res.data });
      }
      return res.data;
    }
  } catch (err) {
    if (!isNetworkError(err)) {
      return { success: false, message: err.response?.data?.message || 'Failed to save item.' };
    }
  }

  await localDB.items.put({ ...payload, id: recordId, sync_status: 'PENDING' });
  await enqueueOfflineAction({
    entity: 'items',
    action: editingId ? 'UPDATE' : 'CREATE',
    method,
    url,
    payload,
    recordId,
  });
  return { success: true, offline: true, id: recordId, message: 'Item saved offline! Will sync when online.' };
};

export const deleteItemAction = (id) => async (dispatch) => {
  try {
    const res = await axios.delete(`${BASE_URL}/items/${id}`);
    if (res.data.success) dispatch({ type: 'DELETE_ITEM_SUCCESS', payload: id });
    return res.data;
  } catch (err) {
    return { success: false };
  }
};

export const fetchItemTransactionsAction = (businessId, itemName) => async () => {
  try {
    const res = await axios.get(`${BASE_URL}/items/${businessId}/transactions/${encodeURIComponent(itemName)}`);
    return res.data;
  } catch (err) {
    return { success: false, transactions: [] };
  }
};
