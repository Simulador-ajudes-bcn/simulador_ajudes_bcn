import { createContext, useReducer, useContext } from "react";

export const SET_INITIAL_DEFINITION = "SET_INITIAL_DEFINITION";
export const SET_FRONT_DEFINITION = "SET_FRONT_DEFINITION";

const reducer = (state, action) => {
  switch (action.type) {
    case SET_INITIAL_DEFINITION:
      return action.payload;
    case SET_FRONT_DEFINITION:
      return { ...action.payload };
    default:
      return state;
  }
};

const GlobalStateContext = createContext();

export const GlobalStateProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, {});

  return (
    <GlobalStateContext.Provider value={{ state, dispatch }}>
      {children}
    </GlobalStateContext.Provider>
  );
};

export const useGlobalState = () => {
  return useContext(GlobalStateContext);
};
