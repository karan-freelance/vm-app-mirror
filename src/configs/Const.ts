import { getStatusBarHeight } from 'react-native-iphone-x-helper';
import { Dimensions } from 'react-native';

const Constants = {
  width: Dimensions.get('window').width,
  height: Dimensions.get('window').height,
  FONTS_APP: 'Muli',
};
export const width = Dimensions.get('window').width;
export const height = Dimensions.get('window').height;
export const HEADER_HEIGHT = 108 - getStatusBarHeight();
export enum ConsultsType {
  LiveChat = 'LiveChat',
  Message = 'Message',
  VoiceCall = 'VoiceCall',
  Appointment = 'Appointment',
  VideoCall = 'VideoCall',
}

export enum ConsultsStatus {
  stillInProgress = 1,
  accepted = 2,
  unConFirmed = 3,
  completed = 4,
  patientCanceled = 5,
  iDeclined = 6,
  iCanceled = 7,
}

export enum NotificationEnum {
  ACCOUNT = 'ACCOUNT',
  MESSAGE = 'MESSAGE',
  PAYMENT = 'PAYMENT',
  PHONE = 'PHONE',
  SCHEDULE = 'SCHEDULE',
}

export enum AnswerFieldType {
  prescription = 1,
  attachedFiles = 2,
  shareInfo = 3,
}

export default Constants;

export const HEALTH_FEED_CREATE_OPTION = [
  {
    id: 0,
    name: 'Create Health Tip',
  },
  {
    id: 1,
    name: 'Create Health Guide',
  },
  {
    id: 2,
    name: 'Create Topic',
  },
];
