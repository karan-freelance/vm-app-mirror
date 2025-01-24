import React, {memo} from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  ColorValue,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import Theme from '../../style/Theme';
import {Colors} from '../../configs';
import {useTheme} from '../../configs/Theme';

const HeaderButton = memo(({tintColor, route}) => {
  const {theme} = useTheme();
  const navigation = useNavigation();
  const handlePress = () => {
    if (route) {
      navigation.navigate(route); // Navigate to the specified route
    } else {
      navigation.goBack(); // Default go back behavior
    }
  };
  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backButton} onPress={handlePress}>
        <Image
          source={require('images/ic_back.png')}
          style={{tintColor: tintColor ? tintColor : theme.activeTincolor}}
        />
      </TouchableOpacity>
    </View>
  );
});

export default HeaderButton;

const styles = StyleSheet.create({
  container: {
    ...Theme.flexRowSpace,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.Platinum,
    ...Theme.center,
  },
});
