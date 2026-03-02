import {memo} from 'react';
import {View, StyleSheet, TouchableOpacity} from 'react-native';
import Theme from '@style/Theme';
import {Colors} from '@configs';
import Text from '@components/Text';
import CircularProgress from '@components/CircularProgress';
import scale from '@utils/scale';

const TasksForToday = memo(props => {
  const {step = 5, total = 9, onPress} = props;
  const progressPercentage = (step / total) * 100;

  return (
    <View style={[styles.container, props.style]}>
      <View>
        <Text size={20} lineHeight={scale(28)} bold={true}>
          Consultation
          <Text size={20} lineHeight={scale(28)}>
            {' '}
            for today
          </Text>
        </Text>
        <Text
          size={13}
          lineHeight={scale(16)}
          color={Colors.GrayBlue}
          marginTop={scale(8)}>
          {step} of {total} completed
        </Text>
      </View>
      <TouchableOpacity onPress={onPress}>
        <CircularProgress
          size={scale(90)}
          strokeWidth={scale(6)}
          progress={progressPercentage}
          currentValue={step}
          totalValue={total}
          progressColor={Colors.LogoColor}
          backgroundColor="#F0F0F0"
        />
      </TouchableOpacity>
    </View>
  );
});

export default TasksForToday;

const styles = StyleSheet.create({
  container: {
    ...Theme.flexRow,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
