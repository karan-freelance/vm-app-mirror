import React, {memo, useCallback, useState} from 'react';
import {View, StyleSheet, Image, TouchableOpacity} from 'react-native';
import Text from '@components/Text';
import Theme from '@style/Theme';
import {Colors, Constants} from '@configs';
import {useNavigation} from '@react-navigation/native';
import {useTheme} from '@configs/Theme';

const SoftwarePricingScreen = props => {
  const {theme} = useTheme();
  const {navigate} = useNavigation();

  const [selectedSoftwareType, setSelectedSoftwareType] = useState(null);

  const handlePress = useCallback(() => {
    setSelectedSoftwareType(props.name);
    if (props.route) {
      navigate(props.route);
    }
  }, [props.name, props.route, navigate]);
  const isSelected = selectedSoftwareType === props.name;
  return (
    <TouchableOpacity
      style={[
        styles.container,
        props.style,
        {backgroundColor: theme.backgroundItem},
        isSelected && styles.selectedBox, // Apply selected style if selected
      ]}
      onPress={props.onPress}>
      <View style={{width: `${(88 / 156) * 100}%`}}></View>
      <Image
        source={{uri: `${props.ImagePath}/${props.icon}`}}
        style={{width: 50, height: 50}}
      />
      <Text marginTop={16} size={13} lineHeight={18} center>
        {props.name}
      </Text>
      {props.numberNew && (
        <Text size={13} lineHeight={18} center color={Colors.GrayBlue}>
          {props.numberNew > 150 ? '150+' : props.numberNew} new
        </Text>
      )}
    </TouchableOpacity>
  );
};

export default SoftwarePricingScreen;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    width: (Constants.width - 64) / 2,
    height: (Constants.width - 64) / 2,
    ...Theme.center,
    marginBottom: 16,
    borderRadius: 16,
    ...Theme.shadow,
  },
  selectedBox: {
    backgroundColor: Colors.LogoColor, // Highlight background for selected box
    borderWidth: 2,
    borderColor: Colors.LogoColor, // Add border to indicate selection
  },
});
