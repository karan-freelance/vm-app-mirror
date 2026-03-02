import React, {useState} from 'react';
import {View, Image, StyleSheet, TouchableOpacity, Modal} from 'react-native';
import Text from '@components/Text';
import Colors from '@configs/Colors';
import scale from '@utils/scale';

const getInitialsFromName = (name = '') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  const a = parts[0]?.[0] || '';
  const b = parts[1]?.[0] || '';
  return (a + b).toUpperCase();
};

const Avatar = ({
  uri,
  name,
  statusColor = Colors.LogoColor,
  size = 52,
  ringWidth = 3,
}) => {
  const [visible, setVisible] = useState(false);

  if (uri) {
    return (
      <>
        <TouchableOpacity onPress={() => setVisible(true)} activeOpacity={0.8}>
          <View
            style={{
              width: scale(size + ringWidth * 2),
              height: scale(size + ringWidth * 2),
              borderRadius: scale((size + ringWidth * 2) / 2),
              borderWidth: ringWidth,
              borderColor: statusColor,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Image
              source={{uri}}
              style={{width: size, height: size, borderRadius: size / 2}}
              resizeMode="cover"
            />
          </View>
        </TouchableOpacity>

        {/* Fullscreen image modal */}
        <Modal
          visible={visible}
          transparent={true}
          onRequestClose={() => setVisible(false)}>
          <TouchableOpacity
            style={styles.modalOverlay}
            onPress={() => setVisible(false)}
            activeOpacity={1}>
            <Image
              source={{uri}}
              style={styles.fullImage}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </Modal>
      </>
    );
  }

  return (
    <View
      style={[
        styles.initials,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: statusColor,
        },
      ]}>
      <Text style={[styles.initialsText, {fontSize: Math.max(12, size * 0.4)}]}>
        {getInitialsFromName(name)}
      </Text>
    </View>
  );
};

export default Avatar;

const styles = StyleSheet.create({
  initials: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initialsText: {
    color: Colors.White,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.64)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullImage: {
    width: '90%',
    height: '90%',
  },
});
