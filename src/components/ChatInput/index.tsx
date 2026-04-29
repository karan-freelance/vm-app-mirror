import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  TextStyle,
} from 'react-native';
import scale from '@utils/scale';
import {Colors} from '@configs';
import Feather from 'react-native-vector-icons/Feather';

import {useTheme} from '@configs/Theme';

export const ChatInput = () => {
  const {theme} = useTheme();

  const textInputStyle = {
    // flex: 1,
    fontSize: scale.font(15),
    height: scale(41),
    color: theme.text,
    fontFamily: 'Mulish-SemiBold',

    paddingTop: scale(8),
    paddingBottom: scale(8),

    paddingStart: scale(12),
    paddingEnd: scale(8),
    // paddingHorizontal: scale(12),
    // width: '100%',
    // paddingLeft: isShowIconLeft ? 0 : scale(12),
  } as TextStyle;

  return (
    <View style={styles.inputLayout}>
      <View style={styles.inputContainer}>
        <TextInput placeholder="Type here" style={textInputStyle} />
      </View>
      <View style={styles.btnLayout}>
        <TouchableOpacity style={styles.btnView}>
          <Feather
            name={'mic'} //send
            size={scale.font(20)}
            color={Colors.MintWhite}
            // style={styles.icon}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  inputLayout: {
    flexDirection: 'row',

    paddingHorizontal: scale(24),
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  inputContainer: {
    borderRadius: scale(8),
    borderWidth: 1,
    flex: 1,
    overflow: 'hidden',
  },
  btnLayout: {
    marginLeft: scale(16),
    height: scale(41),
    width: scale(41),
  },
  btnView: {
    borderRadius: scale(8),
    backgroundColor: Colors.LogoColor,
    height: scale(41),
    width: scale(41),
    justifyContent: 'center',
    alignItems: 'center',
  },
});
