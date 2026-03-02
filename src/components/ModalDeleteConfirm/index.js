import React from 'react';
import {View, StyleSheet} from 'react-native';
import Text from '../Text';
import {Colors} from '@configs';
import Theme from '@style/Theme';
import ButtonBorder from '../Buttons/ButtonBorder';
import ButtonLinear from '../Buttons/ButtonLinear';
import scale from '@utils/scale';

const ModalDeleteConfirm = ({
  visible,
  message,
  onCancel,
  onConfirm,
  DeleteTitle = 'Delete',
}) => {
  if (!visible) return null;
  return (
    <View style={styles.container}>
      <View style={styles.box}>
        <Text size={17} lineHeight={24} bold center>
          {message || 'Are you sure you want to delete this item?'}
        </Text>
        <View style={{...Theme.flexRowSpace, marginTop: scale(10)}}>
          <ButtonBorder
            style={{flex: 1, marginRight: scale(8)}}
            title="Cancel"
            onPress={onCancel}
          />
          <ButtonLinear
            styleButton={{flex: 1, marginLeft: scale(8)}}
            style={{marginTop: 0}}
            title={DeleteTitle}
            onPress={onConfirm}
            white
            colors={[Colors.Red, Colors.Red]}
          />
        </View>
      </View>
    </View>
  );
};

export default ModalDeleteConfirm;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    ...Theme.center,
    paddingHorizontal: scale(24),
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 99,
  },
  box: {
    paddingVertical: scale(32),
    paddingHorizontal: scale(24),
    backgroundColor: Colors.White,
    borderRadius: scale(16),
  },
});
