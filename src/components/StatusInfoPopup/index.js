import scale from '@utils/scale';
import React, {useState} from 'react';
import {View, Text, TouchableOpacity, Modal, StyleSheet} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

const StatusInfoPopup = ({title, currentStatus, allStatuses, onChange}) => {
  const [visible, setVisible] = useState(false);

  return (
    <View style={{flexDirection: 'row', alignItems: 'center'}}>
      {/* <Text style={{fontWeight: '500', color: '#333'}}>{title}:</Text> */}
      <TouchableOpacity onPress={() => setVisible(true)}>
        <MaterialIcons
          name="info-outline"
          size={scale.font(18)}
          color="#555"
          style={{marginLeft: scale(6)}}
        />
      </TouchableOpacity>

      {/* Popup Modal */}
      <Modal
        transparent={true}
        visible={visible}
        animationType="fade"
        onRequestClose={() => setVisible(false)}>
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPressOut={() => setVisible(false)}>
          <View style={styles.popupContainer}>
            <Text style={styles.popupTitle}>All Statuses</Text>
            {allStatuses.map((status, index) => {
              const isActive = currentStatus === status;
              return (
                <TouchableOpacity
                  key={index}
                  onPress={() => {
                    setVisible(false);
                    onChange?.(status, index);
                  }}
                  style={{paddingVertical: scale(6)}}>
                  <Text
                    style={[
                      styles.popupStatus,
                      isActive && styles.highlightedStatus,
                    ]}>
                    {status}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  popupContainer: {
    backgroundColor: 'white',
    padding: scale(20),
    borderRadius: scale(10),
    width: scale(250),
  },
  popupTitle: {
    fontSize: scale.font(16),
    fontWeight: '600',
    marginBottom: scale(10),
    textAlign: 'center',
  },
  popupStatus: {
    fontSize: scale.font(14),
    paddingVertical: scale(4),
    textAlign: 'center',
  },
  highlightedStatus: {
    color: '#0a7d3e',
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  },
});

export default StatusInfoPopup;
