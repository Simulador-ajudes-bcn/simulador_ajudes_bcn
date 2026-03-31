import { createContext, useReducer, useContext, useEffect } from "react";
import {
  formReducer,
  persistenceReducer,
  navigationReducer,
  savingReducer,
} from "./reducers";
import { SET_INITIAL_STATE } from "./messages";
import { StoreFormMiddleware } from "./middleware/StoreForm";

const reducer = (state, action) => {
  const doReducer = (currentState) => {
    switch (action.type) {
      case SET_INITIAL_STATE:
        return persistenceReducer(currentState, action);
      case "UPDATE_APP":
        return {
          ...currentState,
          app: {
            ...currentState.app,
            ...action.payload.app,
          },
        };
      default:
        return {
          ...currentState,
          form: formReducer(currentState.form, action),
          navigation: navigationReducer(currentState.navigation, action),
          app: {
            ...currentState.app,
            saving: savingReducer(currentState.app?.saving, action),
          },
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

export const GlobalStateProvider = ({ children, appConfig }) => {
  const [state, dispatch] = useReducer(reducer, {
    app: { saving: false, appConfig },
  });

  useEffect(() => {
    // Expose dispatch globally for middleware
    window.__formEditorDispatch = dispatch;
    return () => {
      delete window.__formEditorDispatch;
    };
  }, [dispatch]);

  return (
    <GlobalStateContext.Provider value={{ state, dispatch: dispatch }}>
      {children}
    </GlobalStateContext.Provider>
  );
};

export const useGlobalState = () => {
  return useContext(GlobalStateContext);
};
