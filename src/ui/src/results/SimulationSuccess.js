import React from "react";
import { withStyles } from "@material-ui/core";
import { AppFormContainer } from "../components/AppForms";
import { styles } from "../styles/theme";
import ResumePage from "./ResumePage";

const SimulationSuccessComponent = ({ persons, simulationData }) => (
  <AppFormContainer>
    <ResumePage
      persons={persons}
      residence={simulationData.residence}
      family={simulationData.family}
    />
  </AppFormContainer>
);

export default withStyles(styles)(SimulationSuccessComponent);
