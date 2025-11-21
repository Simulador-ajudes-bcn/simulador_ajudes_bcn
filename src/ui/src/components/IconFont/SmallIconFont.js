import {withStyles} from '@material-ui/core';
import React from 'react';

const myStyles = () => ({
  iconAjuntament: {
    fontFamily: 'Ajuntament',
    marginRight: '8px'
  },
});

type SmallIconFontProps = {
  active: boolean,
  classes: Object,
  completed: boolean,
  fontSize: number,
  isStepperIcon: boolean,
  sizeSphere: number,
}

export const SmallIconFont = withStyles(myStyles)((props: SmallIconFontProps) => {
  let icon = '';
  switch (props.icon) {
    case 'pdf':
      icon = '';
      break;
    default:
      icon = props.icon;
      break;
  }

  const iconStyle = {
    active: '#d50283',
    fontSize: props.fontSize + 'px',
    lineHeight: props.sizeSphere + 'px',
  };

  return (
        <span className={props.classes.iconAjuntament} style={iconStyle}>{icon}</span>
  )
});
SmallIconFont.defaultProps = {
  fontSize: 36,
  sizeSphere: 64,
  active: false,
  completed: false,
  isStepperIcon: false
};
