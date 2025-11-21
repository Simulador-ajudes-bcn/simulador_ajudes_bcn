import CssBaseline from "@material-ui/core/CssBaseline";
import { MuiThemeProvider } from "@material-ui/core/styles";
import { MuiPickersUtilsProvider } from "@material-ui/pickers";
import DateFnsUtils from "@date-io/date-fns";
import React, { Component, Fragment, Suspense } from "react";
import { Provider } from "react-redux";
import { Route, Switch } from "react-router-dom";
import { HashRouter } from "react-router-dom";
import ScrollToTop from "./components/Common/ScrollToTop";
import { intents } from "./components/Intents";
import { ENVIRONMENT } from "./config";
import WizardPage from "./pages/Wizard";
import isDevelopment from "./shared/isDevelopment";
import { store } from "./Store";
import { initializeI18n } from "./i18n";
import "./styles/main.css";
import theme from "./styles/theme.js";

if (isDevelopment) {
  console.log("Environment: " + ENVIRONMENT);
}

initializeI18n(store);

class App extends Component {
  componentDidMount() {
    // if (process.env.NODE_ENV !== 'development') this.initialize_matomo();
  }

  render() {
    return (
      <Suspense fallback="">
        <MuiThemeProvider theme={theme}>
          <MuiPickersUtilsProvider utils={DateFnsUtils}>
            <div>
              <CssBaseline />
              <Provider store={store}>
                <HashRouter>
                  <ScrollToTop>
                    <Switch>
                      <Route exact={true} path="/" component={WizardPage} />
                      <Route path="/admin" component={WizardPage} />
                      <Route
                        path="/simulacio/:simulationId?"
                        component={WizardPage}
                      />
                      {isDevelopment && (
                        <Fragment>
                          <Route
                            path="/intents"
                            component={intents(WizardPage)}
                          />
                        </Fragment>
                      )}
                    </Switch>
                  </ScrollToTop>
                </HashRouter>
              </Provider>
            </div>
          </MuiPickersUtilsProvider>
        </MuiThemeProvider>
      </Suspense>
    );
  }
}

export default App;
