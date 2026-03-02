import Routes from './Routes';
import Colors from './Colors';
import Constants from './Const';
// const BaseURL = 'https://api.vaidyamanager.com/';
const BaseURL = __DEV__
  ? 'http://192.168.1.2/vm-backend/'
  : 'https://api.vaidyamanager.com/';
export {Routes, Colors, Constants, BaseURL};
