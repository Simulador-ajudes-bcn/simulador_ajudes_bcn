import {Button, Grid, Icon, withStyles} from '@material-ui/core';
import React, {Fragment} from "react";
import {Trans} from 'react-i18next';
import classNames from "classnames";
import {styles} from '../../styles/theme';
import {GET_API_URL} from '../../config';
import {getI18n} from 'react-i18next';
import {client_id} from '../../shared/api/apiClient'
import {SmallIconFont} from '../IconFont/SmallIconFont';
import Spinner from '../../shared/spinner2.svg';


export const START_FETCH_PDF = 'START_FETCH_PDF';
export const END_FETCH_PDF = 'END_FETCH_PDF';

type Props = {
  appState: Object,
  backAction: Function,
  buttonEnabled: boolean,
  buttonVisible: boolean,
  classes: Object,
  nextAction: Function,
  nextIsResults: boolean,
  dispatch: Function,
  fetchingPDF: Boolean,
  currentStep: Number
};

let StepperButtons = (props: Props) => {
  const printPage = function () {
    let currentConfigLanguage = getI18n().language.substring(0, 2);
    let lang = (["ca", "en", "es"].includes(currentConfigLanguage)) ? currentConfigLanguage : "ca";
    let simulationId = props.appState.results.simulationID || props.appState.results.response.simulation_id;
    let reportURL = `${GET_API_URL}/lesmevesajudes/report/${lang}/${simulationId}`;

    props.dispatch({
      type: START_FETCH_PDF,
    });

    fetch(reportURL,  {"headers": {"x-ibm-client-id": client_id}})
      .then((response) => response.blob())
      .then((blob) => { 
        var url = window.URL.createObjectURL(blob);
        // window.open(url, "_blank").focus();

        var a = document.createElement("a");
        a.style = "display: none";
        document.body.appendChild(a);
        a.href = url;
        a.download = `informe_${simulationId}.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);

        props.dispatch({
          type: END_FETCH_PDF,
        });

      }).catch((err) => {
        console.log(err);

        props.dispatch({
          type: END_FETCH_PDF,
        });
      });
    return false;
  };

  const {classes, backAction, buttonEnabled, nextAction, nextIsResults} = props;
  const content = (
      <Grid container justify={'flex-end'} alignItems={'center'} className={classNames(classes.buttonsContainer, 'screen-only')}>
        <Grid item container sm={2} md={2} justify={'flex-end'}>
          {typeof backAction !== 'undefined' &&
          <Button color='secondary' variant='contained'
                  disabled={!buttonEnabled} 
                  onClick={backAction}
                  className={classes.backButton}>
            <Icon className={classes.leftIcon}>keyboard_arrow_left</Icon>
              {(props.currentStep === 3) ? <Trans i18nKey='modificar_dades'>__NOT_TRANSLATED__</Trans> : <Trans i18nKey='anterior'>Anterior</Trans>}
          </Button>}
        </Grid>
        {typeof nextAction === 'undefined' &&
        <Grid item container sm={2} md={2} justify={'flex-end'}>
          {(!props.fetchingPDF) && <Button color='secondary' variant='contained'
                  onClick={printPage}>
            <SmallIconFont icon="pdf" sizeSphere={60} fontSize={26}/><Trans i18nKey='imprimir'>Imprimir</Trans>
          </Button>}
          {(props.fetchingPDF) && <Button color='secondary' variant='contained'><img className="spinner" style={{height: "40px", marginLeft: "28px", marginRight: "28px"}} src={Spinner} width="40" alt="carregant"/></Button>}
        </Grid>
        }
        <Grid item container sm={2} md={2} justify={'flex-end'}>
          {typeof nextAction === 'undefined' &&
          <Button color='secondary' variant='contained'
                  onClick={() => window.location.reload()}
                  disabled={!buttonEnabled}>
            <Icon className={classes.leftIcon}>cached</Icon>
            <Trans i18nKey='nou_calcul'>Nova simulació</Trans>
          </Button>
          }

          {typeof nextAction !== 'undefined' &&
          <Button color='primary' variant='contained'
                  onClick={nextAction}
                  disabled={!buttonEnabled}
                  name="next">
            {nextIsResults ? <Trans i18nKey='veure_resultats'>Veure resultats</Trans> :
                <Fragment><Trans i18nKey='seguent'>Següent</Trans><Icon
                    className={classes.rightIcon}>keyboard_arrow_right</Icon></Fragment>}
          </Button>}

        </Grid>
      </Grid>
  );
  return props.buttonVisible ? content : null;
};

export default withStyles(styles)(StepperButtons);
