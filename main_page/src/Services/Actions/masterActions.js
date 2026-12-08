import axios from "axios";
import { BASE_URL } from "../apiConfig";

export const getStatesAction =()=>{
    return async (dispatch) => {
        try {
            const res = await axios.get(`${BASE_URL}/getstates`);
            const data = res.data;

            if (data?.states) {
                // setStatesList(data.states);
                dispatch({ type: 'FETCH_STATES_SUCCESS', payload: data.states });
            }
            return data;
        } catch (err) {
            console.error('Failed to fetch states:', err);
            return { error: 'Failed to fetch states' };
        }
    };
}