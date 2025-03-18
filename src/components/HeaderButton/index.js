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
import Text from '@components/Text';
import scale from '@utils/scale';
import {getStatusBarHeight} from 'react-native-iphone-x-helper';

const HeaderButton = memo(({tintColor, route, headertitle}) => {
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
      {headertitle && <Text style={styles.sectionTitle}>{headertitle}</Text>}
    </View>
  );
});

export default HeaderButton;

const styles = StyleSheet.create({
  container: {
    ...Theme.flexRowCenter,
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.Platinum,
    ...Theme.center,
    marginBottom: scale(10),
  },
  sectionTitle: {
    fontSize: scale(20),
    fontWeight: 'bold',
    textAlign: 'center',
    color: Colors.DarkJungleGreen,
    flex: 1,
  },
});
