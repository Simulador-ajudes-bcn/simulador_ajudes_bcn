import InputAdornment from "@material-ui/core/InputAdornment";
import React from "react";
import { renderTextField } from "./MaterialUIFields";
import { Question } from "./Question";
import { useState } from "react";


export const MoneyQuestion = (props) => {
  const { value } = props;
  const [isFocussed, setIsFocussed] = useState(false);
  const [currentInputValue, setCurrentInputValue] = useState(value);

  const formatFunc = (value) => {
    /**
     * We do not format while the user is changing the field. If we did it would be a mess.
     * Then, when the user leaves the field, we parse it to Spanish format.
     */
    if (!isFocussed) {
      if (value === undefined || value === null) return '';
      return new Intl.NumberFormat('es-ES', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(value);
    }
    return currentInputValue;
  };

  const normalizeDecimal = (value) => {
    if (!value) return null;
    
    /**
     * We only allow to input numbers and commas. If more than one comma were added 
     * to the field value, then we remove all of them but the last one.
     */
    let fixedSeparator = value.replace(/[^0-9,]/g, '');
    let commaCount = (fixedSeparator.match(/,/g) || []).length;
    while (commaCount > 1) {
      let commaIndex = fixedSeparator.indexOf(',');
      fixedSeparator = fixedSeparator.slice(0, commaIndex) + fixedSeparator.slice(commaIndex + 1);
      commaCount = (fixedSeparator.match(/,/g) || []).length;
    }

    /**
     * If there were only one character and that character is a comma, we remove it.
     */
    if (fixedSeparator === ",") fixedSeparator = "";

    /**
     * We split the value to be treated in two one for being visuallized, another for 
     * being parsed.
     * If the user is adding chars to the string value and the last value is the comma,
     * then we let it there for visualyzing. However, we are not gonna parse it.
     */
    let valueToParse = fixedSeparator;
    if (fixedSeparator.endsWith(",")) {
      valueToParse = fixedSeparator.slice(0, -1);
    }

    /**
     * The value to be parsed should not have a comma but a dot. Then we aprse it and 
     * return it, so it will be the one which redux will deal with.
     */
    valueToParse = valueToParse.replace(",", ".")
    const parsed = parseFloat(valueToParse);
    const realValue = isNaN(parsed) ? null : parsed.toFixed(2);
    setCurrentInputValue(fixedSeparator);
    return realValue;
  };

  /*
  Remember:
  Format: Redux → UI
  Normalize: UI → Redux
  */

  return (
    <Question
      {...props}
      component={renderTextField}

      onBlur={() => setIsFocussed(false)}
      onFocus={() => setIsFocussed(true)}

      format={formatFunc}
      normalize={normalizeDecimal}

      InputProps={{
        endAdornment: <InputAdornment position="end">€</InputAdornment>,
      }}
    >
      {props.children}
    </Question>
  )
}
