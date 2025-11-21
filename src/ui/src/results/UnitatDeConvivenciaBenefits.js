import {Grid, Typography, withStyles} from '@material-ui/core';
import React from 'react';
import {Trans, withTranslation} from 'react-i18next';
import {styles} from '../styles/theme';
import BenefitRow, {NoBenefitRow} from './BenefitRow';

type UnitatDeConvivenciaBenefitsProps = {
  unitatDeConvivencia: Object,
  benefits: Array,
  period: string,
  classes: Object,
};

const UnitatDeConvivenciaBenefits = (props: UnitatDeConvivenciaBenefitsProps) => {
  function renderSingleBenefit(benefit, index, unitatDeConvivencia, period, classes: Object) {
    return <Grid container className={classes.ResultPage} justify='center' alignItems='center' key={index}>
            <BenefitRow benefit={benefit} subject={unitatDeConvivencia}/>
          </Grid>;

    /*
        return unitatDeConvivencia[benefit.ID][period] > 0
        ? <Grid container className={classes.ResultPage} justify='center' alignItems='center' key={benefit.ID}>
          <BenefitRow benefit={benefit} subject={unitatDeConvivencia}/>
        </Grid>
        : null;
    */
  }

  //let unitatDeConvivenciaId = Object.keys(props.unitatDeConvivencia);
  let benefits = props.benefits.filter(benefit => benefit.target === "unitat_de_convivencia");
  return (
    <Grid container justify='space-between' alignItems='center'>
      <Grid item xs={12} sm={12}>
        <Grid className={props.classes.ResultItemResultOut}>
          <Typography variant='subtitle1' gutterBottom>
            <Trans i18nKey='ajudes_a_les_que_opta_habitatge'>Ajudes per a l'habitatge:</Trans>
          </Typography>

          <Grid container justify='space-between'>
            {(benefits.length > 0)
                ? benefits.map((benefit, index) => renderSingleBenefit(benefit, index, props.unitatDeConvivencia, props.period, props.classes))
                : <NoBenefitRow/>}
          </Grid>
        </Grid>
      </Grid>
    </Grid>
  )

}


export default withTranslation("translations")(withStyles(styles)(UnitatDeConvivenciaBenefits));
