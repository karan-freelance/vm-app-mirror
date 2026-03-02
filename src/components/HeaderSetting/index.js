import React, {memo, useCallback} from 'react';
import {
  View,
  StyleSheet,
  Image,
  ViewStyle,
  TouchableOpacity,
} from 'react-native';
import Text from '@components/Text';
import Theme from '@style/Theme';
import {Colors, Routes} from '@configs';
import {useNavigation} from '@react-navigation/native';
import {themes, useTheme} from '@configs/Theme';
import scale from '@utils/scale';
import Icon from '@components/Icon';
const HeaderSetting = memo(props => {
  const {navigate} = useNavigation();
  const onGoToSetting = useCallback(() => {
    navigate(props.route || Routes.setting.main);
  }, [navigate]);
  const {theme} = useTheme();
  return (
    <TouchableOpacity
      style={[
        styles.container,
        styles.notification,
        {backgroundColor: theme.backgroundItem},
      ]}
      onPress={onGoToSetting}
      activeOpacity={0.54}>
      <Icon
        name="settings"
        iconType="MaterialIcons"
        size={scale.font(24)}
        color={Colors.LogoColor}
      />
    </TouchableOpacity>
  );
});

export default HeaderSetting;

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
  notification: {
    position: 'absolute',
    right: scale(24),
    zIndex: 10,
  },
});
