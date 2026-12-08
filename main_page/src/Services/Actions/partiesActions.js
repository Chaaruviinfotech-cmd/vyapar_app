import axios from 'axios';
import localDB from '../indexedDB/db_config';
import { enqueueOfflineAction, isNetworkError } from '../indexedDB/offlineSyncService';
import { BASE_URL } from '../apiConfig';

const fatchPartiesAction = (formdata) => {
  return async (dispatch) => {
    const businessId = formdata.get('businessId');
    try {
      if (navigator.onLine) {
        const res = await axios.get(`${BASE_URL}/parties/${businessId}`);
        const data = res.data;
        if (data.success && Array.isArray(data.parties)) {
          await localDB.parties.bulkPut(
            data.parties.map((p) => ({ ...p, businessId, sync_status: 'SYNCED' }))
          );
          dispatch({ type: 'FETCH_PARTIES_SUCCESS', payload: data.parties });
        }
        return data;
      }
    } catch (err) {
      if (!isNetworkError(err)) {
        console.error('Failed to fetch parties:', err);
      }
    }
    const localParties = await localDB.parties.where('businessId').equals(businessId).toArray();
    dispatch({ type: 'FETCH_PARTIES_SUCCESS', payload: localParties });
    return { success: true, parties: localParties, offline: true };
  };
};

export const savePartyAction = (payload, editingId = null) => async () => {
  const recordId = editingId || crypto.randomUUID();
  const url = editingId ? `${BASE_URL}/parties/${editingId}` : `${BASE_URL}/parties`;
  const method = editingId ? 'PUT' : 'POST';

  try {
    if (navigator.onLine) {
      const res = await axios({ method, url, data: payload });
      if (res.data?.success) {
        const savedId = res.data?.id || res.data?.party?.id || recordId;
        await localDB.parties.put({ ...payload, id: savedId, sync_status: 'SYNCED' });
      }
      return res.data;
    }
  } catch (err) {
    if (!isNetworkError(err)) {
      return { success: false, message: err.response?.data?.message || 'Failed to save party.' };
    }
  }

  await localDB.parties.put({ ...payload, id: recordId, sync_status: 'PENDING' });
  await enqueueOfflineAction({
    entity: 'parties',
    action: editingId ? 'UPDATE' : 'CREATE',
    method,
    url,
    payload,
    recordId,
  });
  return { success: true, offline: true, id: recordId, message: 'Party saved offline! Will sync when online.' };
};

export const deletePartyAction = (id) => async (dispatch) => {
  try {
    const res = await axios.delete(`${BASE_URL}/parties/${id}`);
    return res.data;
  } catch (err) {
    return { success: false };
  }
};

export { fatchPartiesAction };