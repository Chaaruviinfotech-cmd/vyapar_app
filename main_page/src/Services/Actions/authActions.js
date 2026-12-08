import axios from 'axios';

import { BASE_URL } from '../apiConfig';

export const registerBusinessAction = (payload) => async (dispatch) => {
  try {
    const res = await axios.post(`${BASE_URL}/business/register`, payload);
        // console.log(">>>>>",res.data);
    if (res.data.success) dispatch({ type: 'REGISTER_SUCCESS', payload: res.data });
    return res.data;
  } catch (err) {
      // console.log(">>>>>",err);
    return {
      success: false,
      message: err.response?.data?.message || err.response?.data?.error || 'Registration failed.',
    };
  }
};

export const loginBusinessAction = (payload) => async (dispatch) => {
  try {
    const res = await axios.post(`${BASE_URL}/business/login`, payload);
    if (res.data.success) dispatch({ type: 'LOGIN_SUCCESS', payload: res.data.business });
    return res.data;
  } catch (err) {
    return {
      success: false,
      message: err.response?.data?.message || 'Invalid phone number or password.',
    };
  }
};
