import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {BackHandler, TouchableOpacity} from 'react-native';
import {useLayoutEffect, useCallback} from 'react';
import Icon from 'react-native-vector-icons/Feather';
import scale from '@utils/scale';
import {smartNavigate} from '@configs/NavigationService';
const useCustomBack = backRoute => {
  const navigation = useNavigation();

  // Header Back Button (for iOS & Android)
  useLayoutEffect(() => {
    navigation.setOptions({
      gestureEnabled: false, // disable iOS swipe
      headerLeft: () => (
        <TouchableOpacity onPress={() => smartNavigate(backRoute)}>
          <Icon
            name="arrow-left"
            size={22}
            color="#000"
            style={{marginLeft: scale(16), marginRight: scale(8)}}
          />
        </TouchableOpacity>
      ),
    });
  }, [navigation, backRoute]);

  // Android Hardware Back
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        smartNavigate(backRoute);
        return true;
      };

      BackHandler.addEventListener('hardwareBackPress', onBackPress);

      return () => {
        BackHandler.removeEventListener('hardwareBackPress', onBackPress);
      };
    }, [navigation, backRoute]),
  );
};

export default useCustomBack;
