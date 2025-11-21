import React from "react";
import Typography from "@material-ui/core/Typography";
import { withStyles } from "@material-ui/core/styles";
import Grid from "@material-ui/core/Grid";
import classNames from "classnames";
import { styles } from "../../styles/theme";

const Component = ({ benefit, classes }) => (
  <Grid
    item
    container
    className={classNames(
      classes.ResultsSeparator,
      "grid-flex-force",
      "flex-width-force",
    )}
    xs={2}
    alignItems="center"
    justify="center"
  >
    {benefit.amount && (
      <Typography className={classes.ResultsBenefitText}>
        {benefit.amount}
      </Typography>
    )}
    {benefit.conditions && (
      <Typography className={classes.ResultsBenefitText}>
        {benefit.conditions}
      </Typography>
    )}
  </Grid>
);

export default withStyles(styles)(Component);
