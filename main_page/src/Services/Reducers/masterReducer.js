const initialMasterState = {
  states: [],
};

const masterReducer = (state = initialMasterState, action) => {
  switch (action.type) {
    case 'FETCH_STATES_SUCCESS':
      return { ...state, states: action.payload };
    default:
      return state;
  }
};

export default masterReducer;