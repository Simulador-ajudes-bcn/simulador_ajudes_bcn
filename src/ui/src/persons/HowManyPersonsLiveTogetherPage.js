//@flow
import { Button, Grid, withStyles } from "@material-ui/core";
import React from "react";
import { Trans } from "react-i18next";
import { withRouter } from "react-router-dom";
import { reduxForm } from "redux-form";
import { renderTextField } from "../components/FormComponents/MaterialUIFields";
import { Field } from "redux-form/";
import {
  AppForm,
  AppFormContainer,
  AppFormTitle,
} from "../components/AppForms";
import { allowOnlyPositive } from "../components/Common/NormalizeCommon";
import { styles } from "../styles/theme";
import Typography from "@material-ui/core/Typography";

const validate = (values) => {
  const errors = {};
  const requiredFields = ["how_many_persons_live_together"];
  requiredFields.forEach((field) => {
    if (!values[field]) {
      errors[field] = "Requerit";
    }
  });
  if (values.how_many_persons_live_together <= 0) {
    errors.how_many_persons_live_together = "Introdueixi un valor superior a 0";
  }
  return errors;
};
type Props = {
  classes: Object,
  history: Object,
  handleSubmit: Function,
};

let HowManyPersonsLiveTogetherPage = (props: Props) => {
  const { handleSubmit, classes } = props;

  return (
    <form onSubmit={handleSubmit}>
    <AppFormContainer>
      <Grid
        container
        direction="row"
        alignItems="center"
        justify="center"
        style={{ flexWrap: "unset", margin: "3rem", marginBottom: "0" }}
      >
        <Field
          name="admin_professional"
          type="checkbox"
          component="input"
          style={{ margin: "1rem" }}
        />
        <label>
          <Typography gutterBottom>
            <Trans i18nKey="admin_professional">
              __NOT_TRANSLATED__
            </Trans>
          </Typography>
        </label>
      </Grid>
      <AppFormTitle iconName="persona">
        <Trans i18nKey="quantes_persones_viuen_en_el_domicili">
          Quantes persones viuen en el teu domicili? (amb tu inclòs)
        </Trans>
      </AppFormTitle>

      <Grid container direction="row" alignItems="center" justify="center" spacing={2} style={{ paddingBottom: "3rem", fontSize: "1.5999999999999999rem"}}>
            <Grid item xs={7}>
            <Trans i18nKey="unitat_convivencia_info">
                Inclou el nombre total de persones (amb tu inclòs/a) fins al ....
            </Trans>
            </Grid>
      </Grid>

      <AppForm>
          <Grid container direction="row" alignItems="center" justify="center" spacing={2} style={{ paddingTop: "6rem"}}>
            <Grid item xs={4}>
              <Field
                name="how_many_persons_live_together"
                placeholder="0"
                type="number"
                component={renderTextField}
                normalize={allowOnlyPositive}
              />
            </Grid>
          </Grid>

          <Grid container direction="row" alignItems="left"  style={{ padding: "3rem 0"}}></Grid>

          <Grid item>
            <Grid
              container
              direction="row"
              justify="left"
              alignContent="center"
            >
              {/* spacing={2} */}
               <Grid item xs={1}></Grid>
              <Grid item container direction="column" alignItems="left" xs={2}>
                <a href="/lesmevesajudes" className={classes.link}>
                  <Button variant="contained" name="ButtonTornar">
                    <Trans i18nKey="tornar">Tornar</Trans>
                  </Button>
                </a>
              </Grid>
              <Grid item xs={6}></Grid>
              <Grid item container direction="column" xs={2}>
                <Button
                  variant="contained"
                  color="primary"
                  type="submit"
                  name="ButtonValidar"
                >
                  <Trans i18nKey="validar">Validar</Trans>
                </Button>
              </Grid>
            </Grid>
          </Grid>
      </AppForm>
    </AppFormContainer>
    </form>
  );
};

HowManyPersonsLiveTogetherPage = reduxForm({
  form: "HowManyPersonsLiveTogetherForm",
  validate,
})(HowManyPersonsLiveTogetherPage);

export default withRouter(withStyles(styles)(HowManyPersonsLiveTogetherPage));
