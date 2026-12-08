import axios from 'axios';
import localDB from '../indexedDB/db_config';
import { enqueueOfflineAction, isNetworkError } from '../indexedDB/offlineSyncService';
import { BASE_URL } from '../apiConfig';

export const fetchInvoicesAction = (formdata) => {
  return async (dispatch) => {
    const businessId = formdata.get('businessId');
    try {
      if (navigator.onLine) {
        const res = await axios.get(`${BASE_URL}/invoices/${businessId}`);
        const data = res.data;
        if (data.success && Array.isArray(data.invoices)) {
          await localDB.invoices.bulkPut(
            data.invoices.map((inv) => ({ ...inv, businessId, sync_status: 'SYNCED' }))
          );
          dispatch({ type: 'FETCH_INVOICES_SUCCESS', payload: data.invoices });
        }
        return data;
      }
    } catch (err) {
      if (!isNetworkError(err)) {
        console.error('Failed to fetch invoices:', err);
      }
    }
    const localInvoices = await localDB.invoices.where('businessId').equals(businessId).toArray();
    dispatch({ type: 'FETCH_INVOICES_SUCCESS', payload: localInvoices });
    return { success: true, invoices: localInvoices, offline: true };
  };
};

export const createInvoiceAction = (invoicePayload) => {
  return async (dispatch) => {
    const id = crypto.randomUUID();
    const record = { id, ...invoicePayload };
    const url = `${BASE_URL}/invoices`;

    try {
      if (navigator.onLine) {
        const res = await axios.post(url, record);
        const data = res.data;
        if (data.success) {
          const savedId = data?.id || data?.invoice?.id || id;
          await localDB.invoices.put({ ...record, id: savedId, sync_status: 'SYNCED' });
          dispatch({ type: 'CREATE_INVOICE_SUCCESS', payload: data });
        }
        return data;
      }
    } catch (err) {
      if (!isNetworkError(err)) {
        return { success: false, message: err.response?.data?.message || 'Failed to save invoice.' };
      }
    }

    await localDB.invoices.put({ ...record, sync_status: 'PENDING' });
    await enqueueOfflineAction({
      entity: 'invoices',
      action: 'CREATE',
      method: 'POST',
      url,
      payload: record,
      recordId: id,
    });
    dispatch({ type: 'CREATE_INVOICE_OFFLINE', payload: record });
    return { success: true, offline: true, id, message: 'Saved offline! Will sync when online.' };
  };
};
