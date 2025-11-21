import { applyMiddleware, createStore } from "redux";
import { composeWithDevTools } from "redux-devtools-extension";
// import logger from 'redux-logger';
import reduxThunk from "redux-thunk";
import rootReducer from "./RootReducer";
import isDevelopment from "./shared/isDevelopment";

export default function configureStore(initialState) {
  const middleware = [reduxThunk];
  const middlewares = applyMiddleware(...middleware); // (reduxThunk, logger);
  const composeEnhancers = composeWithDevTools({ trace: true, traceLimit: 25 });

  return isDevelopment
    ? createStore(rootReducer, initialState, composeEnhancers(middlewares))
    : createStore(rootReducer, initialState, middlewares);
}

const preloadedState = window.__PRELOADED_STATE__;
const store = configureStore(preloadedState);

export { store };
