import {Grid, Typography, withStyles} from '@material-ui/core';
import classNames from "classnames";
import React from 'react';
import {Trans, withTranslation} from 'react-i18next';
import {styles} from "../styles/theme";
import {Person} from '../types';
import BenefitRow, {NoBenefitRow} from './BenefitRow';

const PersonalBenefits = (props) => {
  function renderPersonalBenefits(person: Person) {
    let personBenefits = props.benefits.filter(benefit => benefit.target === person.id);
    return (
        <Grid container className={classNames(props.classes.ResultItemResultOut, 'line-height-force')} direction='column' key={person.id}>
          <Typography variant='subtitle1' gutterBottom>
            <Trans i18nKey='ajudes_a_les_que_opta_persona'>Ajudes de les que podria ser
              beneficiàri/a:</Trans> <b>{person.nom}</b>
          </Typography>
          {(personBenefits.length > 0)
              ? personBenefits.map((benefit, idx) => <BenefitRow benefit={benefit} key={idx}/>)
              : <NoBenefitRow/>
          }
        </Grid>
    );
  }

  return (
        <Grid>
          {props.persons.valueSeq().map((person: Person) => renderPersonalBenefits(person))}
        </Grid>
  );

}

export default withTranslation("translations")(withStyles(styles)(PersonalBenefits));
