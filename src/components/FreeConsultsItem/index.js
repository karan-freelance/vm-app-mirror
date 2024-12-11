import React, { memo, useCallback } from 'react';
import { View, StyleSheet, Image, TouchableOpacity } from 'react-native';
import Text from '../Text';
import { Colors, Routes } from '../../configs';
import Theme from '../../style/Theme';
import ButtonIcon from '../ButtonIcon';
import { width } from '../../configs/Const';
import { useNavigation } from '@react-navigation/native';
import NumberAnswered from '../NumberAnswered';
import { useTheme } from '../../configs/Theme';
import Line from '../Layout/Line';

export default memo(
  ({ style, question, numberOfAnswers, doctor, image, answer }) => {
    const { navigate } = useNavigation();
    const onPressShowMoreAnswered = useCallback(() => {}, []);
    const onPressDetail = useCallback(() => {
      navigate(Routes.FreeConsultDetail);
    }, [navigate]);
    const { theme } = useTheme();
    return (
      <TouchableOpacity
        style={[
          styles.container,
          style,
          { backgroundColor: theme.backgroundItem },
        ]}
        onPress={onPressDetail}
        activeOpacity={0.54}
      >
        <Text size={17} lineHeight={25} medium>
          {question}
        </Text>
        <NumberAnswered {...{ numberOfAnswers }} />
        <Line />
        <View style={{ ...Theme.flexRowSpace, paddingVertical: 12 }}>
          <View style={{ ...Theme.flexRow }}>
            <Image source={doctor.avatar} />
            <Text
              color={Colors.DodgerBlue}
              size={13}
              lineHeight={16}
              bold
              marginLeft={12}
            >
              Dr.{doctor.name}
            </Text>
            <Text size={13} lineHeight={16} marginLeft={4}>
              answered
            </Text>
          </View>
          <ButtonIcon
            icon={require('images/ic_option.png')}
            size={24}
            tintColor={Colors.GrayBlue}
            color={theme.backgroundItem}
          />
        </View>
        <Image
          source={image}
          style={{ marginLeft: -16, width: width - 48, marginBottom: 12 }}
        />
        <Text size={13} lineHeight={16}>
          {answer}
        </Text>
      </TouchableOpacity>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
    ...Theme.shadow,
  },
});
