import React from "react";
import { connect } from "react-redux";
import { Grid } from "@material-ui/core";
import { withStyles } from "@material-ui/core/styles";
import { styles } from "../styles/theme";
import PrintResultsPage from "./PrintResultsPage";

const ResumePage = (props) => {
  return (
    <Grid>
      <Grid className="page-step">
        <PrintResultsPage />
      </Grid>
    </Grid>
  );
};

export default withStyles(styles)(connect(null, null)(ResumePage));
