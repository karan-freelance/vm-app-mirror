import React, { memo } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import Theme from '../../../style/Theme';
import { Colors } from '../../../configs';
import Text from '../../Text';
import ImageBackgroundCustom from '../../ConsultDetail/ImageBackgroundCustom';

const TaskstForToday = memo((props) => {
  return (
    <View style={[styles.container, props.style]}>
      <View>
        <Text size={24} lineHeight={28} bold={true}>
          Consultation
          <Text size={24} lineHeight={28}>
            {' '}
            for today
          </Text>
        </Text>
        <Text size={13} lineHeight={16} color={Colors.GrayBlue} marginTop={8}>
          {props.step || 5} of 9 completed
        </Text>
      </View>
      <ImageBackgroundCustom number={props.step} onPress={props.onPress} />
    </View>
  );
});

export default TaskstForToday;

const styles = StyleSheet.create({
  container: {
    ...Theme.flexRow,
    justifyContent: 'space-between',
  },
});
