import { combineReducers, createStore } from 'redux';
import writeAnAnswer from './writeAnAnswer';
const rootReducer = combineReducers({
  writeAnAnswer,
});
export default rootReducer;

export const store = createStore(rootReducer);
