import { combineReducers } from "redux";
import whatsappReducer from "./whatsappReducer";
import masterReducer from "./masterReducer";

const rootReducer = combineReducers({
    whatsapp: whatsappReducer,
    master: masterReducer
})

export default rootReducer;