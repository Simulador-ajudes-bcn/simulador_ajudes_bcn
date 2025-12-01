import React from 'react';
import {connect} from 'react-redux';
import {styles} from '../styles/theme';
import {Grid} from '@material-ui/core';
import {withStyles} from '@material-ui/core/styles';
import ResultsComponent from './ResultsComponent';
import Moment from 'moment';

type Props = {
  classes: Object,
  persons: Map<PersonID, Person>,
  resultsData: any,
  simulationData: any,
  simulationID: string,
  initialSimulationId: string,
};

class PrintResultPage extends React.Component<Props> {
  constructor(props) {
    super(props);
    this.period = Moment().format('YYYY-MM');
  }

  render() {
    const {resultsData, persons, simulationID, initialSimulationId, classes} = this.props;
    const initialId = (simulationID === initialSimulationId) ? null : initialSimulationId;
    const currentId = this.props.simulationID;
    return (
    	<Grid id="result_page">
    		<ResultsComponent classes={classes} resultsData={resultsData} persons={persons} simulationID={currentId} initialSimulationId={initialId} period={this.period}/>
      </Grid>
    );
  }
}

function mapStateToProps(state) {
  const currentId = (state.results.response) ? state.results.response.simulation_id : state.results.simulation_id || state.results.simulationID;
  const parentId =( state.results.response) ? state.results.response.parent_simulation_id :  state.results.parent_simulation_id || state.results.initialSimulationId || state.results.initialSimulationID;
  console.log("passing cur:", currentId, "initial:", parentId, "s", state.results)
  return {
    simulationData: state,
    resultsData: state.results.response,
    simulationID: currentId,
    initialSimulationId : parentId,
    persons: state.persons,
  };
}

export default withStyles(styles)(connect(mapStateToProps)(PrintResultPage));
