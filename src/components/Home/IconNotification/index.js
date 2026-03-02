import React, {memo, useCallback} from 'react';
import {
  View,
  StyleSheet,
  Image,
  ViewStyle,
  TouchableOpacity,
} from 'react-native';
import Text from '../../Text';
import Theme from '../../../style/Theme';
import {Colors, Routes} from '../../../configs';
import {useNavigation} from '@react-navigation/native';
import {themes, useTheme} from '../../../configs/Theme';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import scale from '@utils/scale';
import {FEATURES} from '@configs/featureFlags';
const IconNotification = memo(props => {
  const {navigate} = useNavigation();
  const onGoToNotification = useCallback(() => {
    navigate(Routes.Notification);
  }, [navigate]);
  const {theme} = useTheme();
  return (
    <TouchableOpacity
      style={[
        styles.container,
        props.style,
        {backgroundColor: theme.backgroundItem},
      ]}
      onPress={onGoToNotification}
      activeOpacity={0.54}>
      {FEATURES.ENABLE_NOTIFICATION_COUNT && (
        <View
          style={{
            minWidth: scale(16),
            height: scale(18),
            paddingHorizontal: scale(5),
            backgroundColor: Colors.LogoColor,
            ...Theme.center,
            borderRadius: scale(12),
            position: 'absolute',
            top: scale(-4),
            right: scale(-4),
            zIndex: 10,
          }}>
          <Text
            size={11}
            white
            style={{fontWeight: 'bold', lineHeight: scale(14)}}>
            5
          </Text>
        </View>
      )}
      <FontAwesome name="bell" size={scale.font(24)} color={Colors.LogoColor} />
      {/* <Image
        source={require('images/ic_notification.png')}
        style={Theme.icons}
      /> */}
    </TouchableOpacity>
  );
});

export default IconNotification;

const styles = StyleSheet.create({
  container: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(12),
    ...Theme.center,
    backgroundColor: Colors.White,
    minWidth: scale(16),
    ...Theme.shadow,
  },
});
