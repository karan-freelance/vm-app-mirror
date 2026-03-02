import React from 'react';
import {View, StyleSheet, Modal, TouchableOpacity} from 'react-native';
import {Colors} from '@configs';
import Text from '@components/Text';
import Icon from '@components/Icon';
import scale from '@utils/scale';

const ConfirmModal = ({
  visible,
  title,
  message,
  onConfirm,
  onCancel,
  theme,
}) => {
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onCancel}>
      <View style={styles.modalOverlay}>
        <View
          style={[
            styles.modalContent,
            {backgroundColor: theme?.backgroundItem || Colors.White},
          ]}>
          <View style={styles.iconContainer}>
            <Icon
              name="alert-circle"
              iconType="Feather"
              size={48}
              color={Colors.LogoColor}
            />
          </View>

          <Text
            size={18}
            lineHeight={22}
            color={theme?.text || Colors.DarkJungleGreen}
            bold
            center
            marginTop={16}>
            {title}
          </Text>

          <Text
            size={14}
            lineHeight={20}
            color={Colors.GrayBlue}
            center
            marginTop={8}>
            {message}
          </Text>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={onCancel}>
              <Text size={14} lineHeight={18} color={Colors.GrayBlue} semiBold>
                No
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.button,
                styles.confirmButton,
                {backgroundColor: Colors.LogoColor},
              ]}
              onPress={onConfirm}>
              <Text size={14} lineHeight={18} white semiBold>
                Yes
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: scale(20),
  },
  modalContent: {
    width: '100%',
    maxWidth: scale(400),
    borderRadius: scale(16),
    padding: scale(24),
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  iconContainer: {
    width: scale(80),
    height: scale(80),
    borderRadius: scale(40),
    backgroundColor: Colors.LogoColor + '15',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonContainer: {
    flexDirection: 'row',
    marginTop: scale(24),
    width: '100%',
    gap: scale(12),
  },
  button: {
    flex: 1,
    height: scale(44),
    borderRadius: scale(10),
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: Colors.Platinum,
  },
  confirmButton: {
    shadowColor: Colors.LogoColor,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
});

export default ConfirmModal;
