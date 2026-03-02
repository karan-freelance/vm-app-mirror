import {memo} from 'react';
import {View, StyleSheet, TouchableOpacity} from 'react-native';
import Text from '@components/Text';
import Colors from '@configs/Colors';
import Theme from '@style/Theme';
import scale from '@utils/scale';

const NotificationItem = memo(props => {
  return (
    <View style={styles.box}>
      {/* Message */}
      <Text style={styles.message}>{props.content}</Text>

      {/* Type and Date Section */}
      <View style={styles.metaSection}>
        <View style={styles.metaRow}>
          <Text style={styles.label}>Type:</Text>
          <View style={styles.typeTag}>
            <Text style={styles.typeText}>{props.type}</Text>
          </View>
        </View>

        <View style={styles.metaRow}>
          <Text style={styles.label}>Date:</Text>
          <Text style={styles.dateText}>
            {props.createdTime || 'XX/XX/XXXX 00:00:00'}
          </Text>
        </View>

        <View style={styles.metaRow}>
          <Text style={styles.label}>Related:</Text>
          <Text style={styles.relatedText}>Appointment</Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.btnView}>
          <Text style={styles.btnViewText}>View →</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.btnSnooze}>
          <Text style={styles.btnSnoozeText}>● Snooze</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.btnRemove}>
          <Text style={styles.btnRemoveText}>Remove</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
});

export default NotificationItem;

const styles = StyleSheet.create({
  box: {
    ...Theme.box,
  },
  message: {
    fontSize: scale.font(16),
    lineHeight: scale(22),
    color: '#1A1A1A',
    marginBottom: scale(16),
    fontWeight: '400',
  },
  metaSection: {
    marginBottom: scale(16),
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scale(8),
  },
  label: {
    fontSize: scale.font(14),
    color: '#666666',
    fontWeight: '500',
    minWidth: scale(60),
  },
  typeTag: {
    backgroundColor: '#F5F5F5',
    paddingHorizontal: scale(12),
    paddingVertical: scale(4),
    borderRadius: scale(16),
    marginLeft: scale(8),
  },
  typeText: {
    fontSize: scale.font(12),
    color: '#333333',
    fontWeight: '500',
  },
  dateText: {
    fontSize: scale.font(14),
    color: '#333333',
    marginLeft: scale(8),
  },
  relatedText: {
    fontSize: scale.font(14),
    color: '#333333',
    marginLeft: scale(8),
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: scale(12),
    borderTopWidth: scale(1),
    borderTopColor: '#F0F0F0',
  },
  btnView: {
    borderWidth: scale(1),
    borderColor: Colors.LogoColor,
    paddingHorizontal: scale(16),
    paddingVertical: scale(8),
    borderRadius: scale(8),
    backgroundColor: '#FFFFFF',
  },
  btnViewText: {
    color: Colors.LogoColor,
    fontSize: scale.font(14),
    fontWeight: '500',
  },
  btnSnooze: {
    borderWidth: scale(1),
    borderColor: '#FF8C00',
    paddingHorizontal: scale(12),
    paddingVertical: scale(8),
    borderRadius: scale(8),
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  btnSnoozeText: {
    color: '#FF8C00',
    fontSize: scale.font(14),
    fontWeight: '500',
  },
  btnSnoozeSubText: {
    color: '#FF8C00',
    fontSize: scale.font(12),
    marginTop: scale(2),
  },
  btnRemove: {
    borderWidth: scale(1),
    borderColor: '#FF4757',
    paddingHorizontal: scale(16),
    paddingVertical: scale(8),
    borderRadius: scale(8),
    backgroundColor: '#FFFFFF',
  },
  btnRemoveText: {
    color: '#FF4757',
    fontSize: scale.font(14),
    fontWeight: '500',
  },
});
