export const VersionUpdaterMiddleware = (prevState, action) => {
  return (next) => (updatedState) => {
    const result = next(action);
    return result;
  };
};
