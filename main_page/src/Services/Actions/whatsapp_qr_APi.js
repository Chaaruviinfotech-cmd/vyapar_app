import axios from 'axios';

import { BASE_URL } from '../apiConfig';

export const generateQrAction = (businessId) => {
  return async (dispatch) => {
    try {
      const res = await axios.post(`${BASE_URL}/generate-qr`, { businessId });
      const data = res.data;
      dispatch({ type: 'WHATSAPP_QR_INIT', payload: data });
      return data;
    } catch (err) {
      console.error('QR generation request failed:', err);
      return { success: false, message: 'QR generation failed.' };
    }
  };
};

export const sendWhatsAppAction = ({ businessId, phone, message }) => {
  return async (dispatch) => {
    try {
      const res = await axios.post(`${BASE_URL}/send-message`, { businessId, phone, message });
      return res.data;
    } catch (err) {
      console.error('WhatsApp send failed:', err);
      return { success: false, message: err.response?.data?.message || 'WhatsApp send failed.' };
    }
  };
};
