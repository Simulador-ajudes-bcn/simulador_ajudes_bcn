import Grid from "@material-ui/core/Grid";
import Typography from "@material-ui/core/Typography";
import React from "react";
import { Trans } from "react-i18next";
import { getCanonicalName } from "../../shared/getCanonicalName";
import HelpIcon from "../HelpIcon";
import { isHelpAvailable } from "../HelpText";
import { IRemoveMyValueWhenUnmountedField } from "../IRemoveMyValueWhenUnmountedField";

export const Question = ({
  name,
  label,
  children,
  type,
  validate,
  hidelabel,
  helpIconIdentifier,
  ...rest
}) => {
  const cannonicalName = getCanonicalName(name);
  let helpIcon = false;
  if (helpIconIdentifier === undefined) {
    helpIcon = (isHelpAvailable(cannonicalName) && (<HelpIcon name={cannonicalName} />));
  } else if (helpIconIdentifier !== null) {
    helpIcon = <HelpIcon name={helpIconIdentifier} />
  }
  return (
    <Grid item>
      {!hidelabel && (
        <label id={name}>
          <Typography gutterBottom>
            {typeof label === "string" ? (
              <Trans i18nKey={label} />
            ) : (
              <Trans {...label} />
            )}
            {children}
            {helpIcon}
          </Typography>
        </label>
      )}
      <IRemoveMyValueWhenUnmountedField
        type={type ? type : "text"}
        name={name}
        validate={validate}
        {...rest}
        fullWidth
      />
    </Grid>
  );

};
