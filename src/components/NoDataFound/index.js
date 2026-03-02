import React from 'react';
import {View, StyleSheet, TouchableOpacity} from 'react-native';
import Text from '@components/Text';
import Colors from '@configs/Colors';
import scale from '@utils/scale';
import Feather from 'react-native-vector-icons/Feather';

const NoDataFound = ({
  title = 'No Data Found',
  message = 'There are no records to display at the moment.',
  icon = 'inbox',
  showRefreshButton = true,
  onRefresh,
  refreshButtonText = 'Refresh',
  containerStyle,
}) => {
  return (
    <View style={[styles.container, containerStyle]}>
      <View style={styles.iconContainer}>
        <Feather name={icon} size={scale.font(60)} color={Colors.gray} />
      </View>

      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>

      {showRefreshButton && onRefresh && (
        <TouchableOpacity
          style={styles.refreshButton}
          onPress={onRefresh}
          activeOpacity={0.7}>
          <Feather
            name="refresh-cw"
            size={scale.font(16)}
            color={Colors.White}
          />
          <Text style={styles.refreshButtonText}>{refreshButtonText}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: scale(40),
    paddingVertical: scale(60),
  },
  iconContainer: {
    marginBottom: scale(20),
    opacity: 0.6,
  },
  title: {
    fontSize: scale.font(20),
    fontWeight: '600',
    color: Colors.textPrimary || '#333',
    textAlign: 'center',
    marginBottom: scale(8),
  },
  message: {
    fontSize: scale.font(14),
    color: Colors.textSecondary || '#666',
    textAlign: 'center',
    lineHeight: scale.font(20),
    marginBottom: scale(30),
  },
  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary || '#007AFF',
    paddingHorizontal: scale(20),
    paddingVertical: scale(12),
    borderRadius: scale(8),
    gap: scale(8),
  },
  refreshButtonText: {
    color: Colors.White || '#FFFFFF',
    fontSize: scale.font(14),
    fontWeight: '500',
  },
});

export default NoDataFound;
