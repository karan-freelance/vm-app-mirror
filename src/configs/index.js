import Routes from './Routes';
import Colors from './Colors';
import Constants from './Const';
// const BaseURL = 'https://api.vaidyamanager.com/';
const BaseURL = __DEV__
  ? 'http://apidev.ayushmanager.com/'
  : 'https://api.vaidyamanager.com/';
export {Routes, Colors, Constants, BaseURL};
