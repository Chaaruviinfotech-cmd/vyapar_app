import axios from 'axios';
import localDB from '../indexedDB/db_config';
import { enqueueOfflineAction, isNetworkError } from '../indexedDB/offlineSyncService';
import { BASE_URL } from '../apiConfig';

export const fetchPurchasesAction = (formdata) => {
  return async (dispatch) => {
    const businessId = formdata.get('businessId');
    try {
      if (navigator.onLine) {
        const res = await axios.get(`${BASE_URL}/purchases/${businessId}`);
        const data = res.data;
        if (data.success && Array.isArray(data.purchases)) {
          await localDB.purchases.bulkPut(
            data.purchases.map((p) => ({ ...p, businessId, sync_status: 'SYNCED' }))
          );
          dispatch({ type: 'FETCH_PURCHASES_SUCCESS', payload: data.purchases });
        }
        return data;
      }
    } catch (err) {
      if (!isNetworkError(err)) {
        console.error('Failed to fetch purchases:', err);
      }
    }
    const localPurchases = await localDB.purchases.where('businessId').equals(businessId).toArray();
    dispatch({ type: 'FETCH_PURCHASES_SUCCESS', payload: localPurchases });
    return { success: true, purchases: localPurchases, offline: true };
  };
};

export const addPurchaseAction = (purchasePayload) => {
  return async (dispatch) => {
    const id = crypto.randomUUID();
    const record = { id, ...purchasePayload };
    const url = `${BASE_URL}/purchases`;

    try {
      if (navigator.onLine) {
        const res = await axios.post(url, record);
        const data = res.data;
        if (data.success) {
          const savedId = data?.id || data?.purchase?.id || id;
          await localDB.purchases.put({ ...record, id: savedId, sync_status: 'SYNCED' });
          dispatch({ type: 'ADD_PURCHASE_SUCCESS', payload: data });
        }
        return data;
      }
    } catch (err) {
      if (!isNetworkError(err)) {
        return { success: false, message: err.response?.data?.message || 'Failed to save purchase.' };
      }
    }

    await localDB.purchases.put({ ...record, sync_status: 'PENDING' });
    await enqueueOfflineAction({
      entity: 'purchases',
      action: 'CREATE',
      method: 'POST',
      url,
      payload: record,
      recordId: id,
    });
    dispatch({ type: 'ADD_PURCHASE_OFFLINE', payload: record });
    return { success: true, offline: true, id, message: 'Purchase saved offline! Will sync when online.' };
  };
};
