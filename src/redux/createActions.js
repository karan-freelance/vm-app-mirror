//ACTIONS
const createActions = (type, data) => ({
  type,
  ...data,
});
export default createActions;
