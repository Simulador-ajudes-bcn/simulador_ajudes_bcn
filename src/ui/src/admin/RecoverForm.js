//@flow
import { Button, Grid, withStyles } from "@material-ui/core";
import React, { Fragment } from "react";
import { Trans } from "react-i18next";
import { withRouter } from "react-router-dom";
import { reduxForm } from "redux-form";
import { renderTextField } from "../components/FormComponents/MaterialUIFields";
import {
  AppForm,
  AppFormContainer,
  AppFormTitle,
} from "../components/AppForms";
import { styles } from "../styles/theme";
import Typography from "@material-ui/core/Typography";
import { RETRIEVE_SIMULATION_ERROR } from "../results/FetchSimulationAction";
import { Question } from "../components/FormComponents/Question";
import { required } from "../shared/formValidators";
import { useParams } from "react-router-dom";

let RecoverSimulationForm = (props) => {
  const { handleSubmit, retrieveSimulationError, obtainSimulation } = props;
  const { simulationId } = useParams();
  const isSimulationError =
    retrieveSimulationError &&
    retrieveSimulationError === RETRIEVE_SIMULATION_ERROR;

  if (simulationId && !isSimulationError) {
    obtainSimulation(simulationId);
    return <Fragment></Fragment>;
  }
  return (
    <AppFormContainer>
      <AppFormTitle iconName="resultats">
        <Trans i18nKey="recuperar_simulacio_title">__NO_TRANSLATED__</Trans>
      </AppFormTitle>

      <AppForm>
        <form onSubmit={handleSubmit}>
          <Grid container direction="column" alignItems="center" spacing={2}>
            {isSimulationError && (
              <Typography color="error">
                <Trans i18nKey="retrieve_simulation_error">
                  __NO_TRANSLATED__
                </Trans>
              </Typography>
            )}

            <Grid item xs={12}>
              <Question
                name="simulation_id"
                component={renderTextField}
                validate={[required]}
                autoFocus
                label={"recover_identificador_simulacio"}
              />
            </Grid>
          </Grid>

          <Grid item>
            <Grid
              container
              direction="row"
              justify="space-around"
              alignContent="center"
              spacing={2}
            >
              <Grid item container direction="column" xs={2}>
                <a href="/">
                  <Button variant="contained" name="ButtonTornar">
                    <Trans i18nKey="tornar">Tornar</Trans>
                  </Button>
                </a>
              </Grid>
              <Grid item container direction="column" xs={2}>
                <Button
                  variant="contained"
                  color="primary"
                  type="submit"
                  name="ButtonValidar"
                >
                  <Trans i18nKey="recuperar_button">__NO_TRANSLATED__</Trans>
                </Button>
              </Grid>
            </Grid>
          </Grid>
        </form>
      </AppForm>
    </AppFormContainer>
  );
};

RecoverSimulationForm = reduxForm({
  form: "HowManyPersonsLiveTogetherForm",
})(RecoverSimulationForm);

export default withRouter(withStyles(styles)(RecoverSimulationForm));
