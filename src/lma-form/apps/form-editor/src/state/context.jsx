import { createContext, useReducer, useContext } from "react";
import { formReducer, persistenceReducer, navigationReducer } from "./reducers";
import { SET_INITIAL_STATE } from "./messages";
import { StoreFormMiddleware } from "./middleware/StoreForm";

const reducer = (state, action) => {
  const doReducer = (currentState) => {
    switch (action.type) {
      case SET_INITIAL_STATE:
        return persistenceReducer(currentState, action);
      default:
        return {
          ...currentState,
          form: formReducer(currentState.form, action),
          navigation: navigationReducer(currentState.navigation, action),
        };
    }
  };

  const middlewares = [StoreFormMiddleware];
  const middlewareChain = middlewares.map((middleware) =>
    middleware(state, action),
  );
  const reducerWithMiddlewares = middlewareChain.reduceRight(
    (next, middleware) => middleware(next),
    doReducer,
  );
  const newState = reducerWithMiddlewares(state);
  return newState;
};

const GlobalStateContext = createContext();

export const GlobalStateProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, {});
  return (
    <GlobalStateContext.Provider value={{ state, dispatch: dispatch }}>
      {children}
    </GlobalStateContext.Provider>
  );
};

export const useGlobalState = () => {
  return useContext(GlobalStateContext);
};
