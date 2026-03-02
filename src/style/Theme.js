import {Platform, StyleSheet} from 'react-native';
import Colors from '@configs/Colors';
import {getBottomSpace, getStatusBarHeight} from 'react-native-iphone-x-helper';
import scale from '../utils/scale';

export default StyleSheet.create({
  flexRowSpace: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  flexRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  flexOne: {
    flex: 1,
  },
  flexDirection: {
    flexDirection: 'row',
  },
  flexRowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    paddingHorizontal: scale(24),
    paddingBottom: getBottomSpace() + scale(16),
    paddingTop:
      Platform.OS === 'ios'
        ? getStatusBarHeight() + scale(22)
        : getStatusBarHeight() - scale(25),
  },
  icons: {
    width: scale(24),
    height: scale(24),
  },
  icons32: {
    width: scale(32),
    height: scale(32),
  },
  icons16: {
    width: scale(16),
    height: scale(16),
  },
  alignSelfCenter: {
    alignSelf: 'center',
  },
  shadow: {
    shadowColor: Colors.Black68,
    shadowOffset: {
      width: 0,
      height: scale(5),
    },
    shadowOpacity: 0.15,
    shadowRadius: scale(4),
    elevation: 4,
  },
  buttonSlider: {
    width: scale(48),
    height: scale(6),
    backgroundColor: Colors.Platinum,
    marginTop: scale(12),
    borderRadius: scale(3),
    alignSelf: 'center',
  },
  headerStyle: {
    elevation: 0,
    shadowOpacity: 0,
    borderBottomWidth: 0,
  },
  headerBackGround: {
    flex: 1,
  },
  headerNavigationStyle: {
    shadowColor: 'transparent',
    height: scale(108),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: scale(108 - getStatusBarHeight()),
    paddingTop: getStatusBarHeight(),
  },
  paddingBottom: {
    paddingBottom: getStatusBarHeight() + scale(32),
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderRadius: scale(12),
    padding: scale(16),
    marginTop: scale(16),
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: scale(2),
    },
    shadowOpacity: 0.1,
    shadowRadius: scale(3.84),
    elevation: 1,
  },
  defaultcard: {
    backgroundColor: Colors.White,
    marginTop: scale(16),
    marginHorizontal: scale(5),
    padding: scale(10),
    borderRadius: scale(10),
  },
  box: {
    backgroundColor: 'white',
    borderRadius: scale(12),
    marginBottom: scale(16),
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: scale(2),
    },
    shadowOpacity: 0.1,
    shadowRadius: scale(4),
    elevation: 3,
    padding: scale(16),
  },
  therapyformBox: {
    backgroundColor: '#FFFFFF',
    borderWidth: scale(1),
    borderColor: '#E0E0E0',
    borderRadius: scale(12),
    padding: scale(16),
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: scale(2),
    },
    shadowOpacity: 0.1,
    shadowRadius: scale(3.84),
    elevation: 1,
  },
  addSlotBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.White,
    borderRadius: scale(12),
    padding: scale(16),
    marginBottom: scale(20),
    borderWidth: 2,
    borderColor: Colors.LogoColor,
    borderStyle: 'dashed',
  },
  addSlotText: {
    marginLeft: scale(8),
    fontSize: scale.font(16),
    color: Colors.LogoColor,
    fontWeight: '600',
  },
  smallActionBtn: {
    paddingHorizontal: scale(8),
    paddingVertical: scale(6),
    borderWidth: 1,
    borderRadius: scale(6),
    justifyContent: 'center',
    alignItems: 'center',
  },
});
