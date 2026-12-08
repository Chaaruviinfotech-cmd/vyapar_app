import axios from 'axios';
import localDB from '../indexedDB/db_config';
import { enqueueOfflineAction, isNetworkError } from '../indexedDB/offlineSyncService';
import { BASE_URL } from '../apiConfig';

export const fetchBankAccountsAction = (businessId) => async (dispatch) => {
  try {
    if (navigator.onLine) {
      const res = await axios.get(`${BASE_URL}/bank-accounts/${businessId}`);
      if (res.data.success && Array.isArray(res.data.accounts)) {
        await localDB.bank_accounts.bulkPut(
          res.data.accounts.map((acc) => ({ ...acc, businessId, sync_status: 'SYNCED' }))
        );
        dispatch({ type: 'FETCH_ACCOUNTS_SUCCESS', payload: res.data.accounts });
      }
      return res.data;
    }
  } catch (err) {
    if (!isNetworkError(err)) {
      console.error('Failed to fetch bank accounts:', err);
    }
  }
  const localAccounts = await localDB.bank_accounts.where('businessId').equals(businessId).toArray();
  dispatch({ type: 'FETCH_ACCOUNTS_SUCCESS', payload: localAccounts });
  return { success: true, accounts: localAccounts, offline: true };
};

export const addBankAccountAction = (payload) => async (dispatch) => {
  const id = crypto.randomUUID();
  const record = { id, ...payload };
  const url = `${BASE_URL}/bank-accounts`;

  try {
    if (navigator.onLine) {
      const res = await axios.post(url, payload);
      if (res.data?.success) {
        const savedId = res.data?.id || res.data?.account?.id || id;
        await localDB.bank_accounts.put({ ...record, id: savedId, sync_status: 'SYNCED' });
        dispatch({ type: 'ADD_ACCOUNT_SUCCESS', payload: res.data });
      }
      return res.data;
    }
  } catch (err) {
    if (!isNetworkError(err)) {
      return { success: false, message: err.response?.data?.message || 'Failed to save account.' };
    }
  }

  await localDB.bank_accounts.put({ ...record, sync_status: 'PENDING' });
  await enqueueOfflineAction({
    entity: 'bank_accounts',
    action: 'CREATE',
    method: 'POST',
    url,
    payload,
    recordId: id,
  });
  return { success: true, offline: true, id, message: 'Account saved offline! Will sync when online.' };
};

export const deleteBankAccountAction = (id) => async (dispatch) => {
  try {
    const res = await axios.delete(`${BASE_URL}/bank-accounts/${id}`);
    return res.data;
  } catch (err) {
    return { success: false };
  }
};

export const fetchReportsAction = (businessId) => async (dispatch) => {
  try {
    const res = await axios.get(`${BASE_URL}/reports/${businessId}`);
    if (res.data.success) dispatch({ type: 'FETCH_REPORTS_SUCCESS', payload: res.data.report });
    return res.data;
  } catch (err) {
    return { success: false };
  }
};
