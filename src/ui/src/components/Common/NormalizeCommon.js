export const allowOnlyPositive = (value) => {
  if (value < 0) {
    return 0;
  } else {
    return value;
  }
};

export const onlyNumbers = (value) => value.replace(/[^\d]/, "");
