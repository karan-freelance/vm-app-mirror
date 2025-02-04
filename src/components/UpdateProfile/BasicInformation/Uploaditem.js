import React from 'react';
import {View, StyleSheet, TouchableOpacity, Image} from 'react-native';
import Text from '@components/Text';
import scale from '@utils/scale';
import Theme from '@style/Theme';
import {Colors} from '@configs';

const Uploaditem = props => {
  return (
    <View style={styles.container}>
      {props.showimage && (
        <View style={styles.avatar}>
          <Image
            source={{uri: props.imagepath.uri}}
            style={StyleSheet.absoluteFillObject}
          />
        </View>
      )}

      <View style={Theme.flexOne}>
        <TouchableOpacity style={styles.buttonUpload} onPress={props.onPress}>
          <Text white size={13} lineHeight={16} bold>
            {props.title}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Uploaditem;

const styles = StyleSheet.create({
  container: {
    marginTop: scale(40),
    ...Theme.flexRow,
  },
  avatar: {
    width: scale(112),
    height: scale(112),
    borderRadius: 36,
    marginRight: 24,
    overflow: 'hidden',
  },
  buttonUpload: {
    height: 36,
    marginRight: 19,
    backgroundColor: Colors.TealBlue,
    ...Theme.center,
    borderRadius: 8,
  },
});
