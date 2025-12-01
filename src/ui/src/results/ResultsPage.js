import React, { Fragment } from 'react';
import {connect} from 'react-redux';
import {Grid} from '@material-ui/core';
import {AppFormContainer} from '../components/AppForms';
import type {Person, PersonID} from '../types';
import {getSimulation, makeSimulation} from './FetchSimulationAction';
import SimulationMissingData from './SimulationMissingData';
import SimulationLoading from './SimulationLoading';
import SimulationError from './SimulationError';
import SimulationSuccess from './SimulationSuccess';
import RecoverForm from '../admin/RecoverForm';

type Props = {
  classes: Object,
  dispatch: Function,
  isError: boolean,
  isRequestDone: boolean,
  persons: Map<PersonID, Person>,
  resultsData: any,
  simulationData: any,
  simulationID: string,
  initialSimulationId: string,
  isRecovering: boolean,
  retrieveSimulationError: string,
  printSimulation: boolean,
};


class ResultsPage extends React.Component<Props> {
  enoughDataForSimulation() {
    return this.props.persons.count() > 0;
  }

  componentDidMount() {
	  if (this.enoughDataForSimulation()) this.props.makeSimulation(this.props.simulationID, this.props.simulationData);
  }

  submitSimulationId = values => {
	  this.props.getSimulation(values.simulation_id);
  }

  obtainSimulation = simulationId => {
    this.props.getSimulation(simulationId);
  }

  render() {
    const {isError, isRequestDone, resultsData, persons, simulationID, isRecovering, simulationData} = this.props;
    if (!this.enoughDataForSimulation() && !isRecovering) {
      return (<SimulationMissingData/>);
    }

    if (!this.enoughDataForSimulation() && isRecovering) {
        if (this.props.simulationID) {
          return <Fragment></Fragment>
        }
        return (
            <AppFormContainer>
	              <Grid item xs={12} sm={11}>
		              <RecoverForm onSubmit={this.submitSimulationId} obtainSimulation={this.obtainSimulation} retrieveSimulationError={this.props.retrieveSimulationError}/>
	              </Grid>
            </AppFormContainer>
        );
      }

    if (!isRequestDone) {
      return (<SimulationLoading/>);
    }

    if (isRequestDone && isError) {
      return (<SimulationError simulationID={simulationID}/>);
    }
    return (
        <SimulationSuccess
          resultsData={resultsData}
          persons={persons}
          simulationID={simulationID}
          initialSimulationId={resultsData.parent_simulation_id || resultsData.initialSimulationId}
          printSimulation = {this.props.printSimulation}
          simulationData = {simulationData}
        />
    );
  }
}

function mapStateToProps(state) {
  return {
    isError: state.results.isError,
    isRequestDone: state.results.isRequestDone,
    simulationData: state,
    resultsData: state.results.response,
    simulationID: state.results.simulationID !== null ? state.results.simulationID : null,
    initialSimulationId : state.results.initialSimulationId || state.results.parent_simulation_id || null,
    persons: state.persons,
    isRecovering: state.admin.isRecovering,
    retrieveSimulationError: state.results.retrieveSimulationError,
    printSimulation: state.results.printSimulation,
  };
}

export default connect(mapStateToProps, {makeSimulation, getSimulation})(ResultsPage);
