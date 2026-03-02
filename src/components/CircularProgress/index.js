import {View, Text, StyleSheet} from 'react-native';
import {Colors} from '@configs';
import Svg, {Circle} from 'react-native-svg';
import scale from '@utils/scale';

const CircularProgress = ({
  size = 80,
  strokeWidth = 5,
  progress = 0,
  currentValue = 0,
  totalValue = 100,
  progressColor = Colors.LogoColor,
  backgroundColor = '#F0F0F0',
}) => {
  // Calculate the radius and center point
  const radius = (size - strokeWidth) / 2;
  const center = size / 2;
  const circumference = 2 * Math.PI * radius;

  // Calculate the stroke dash offset based on progress
  const strokeDashoffset = circumference - (circumference * progress) / 100;

  return (
    <View style={styles.container}>
      <Svg width={size} height={size}>
        {/* Background Circle */}
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={backgroundColor}
          strokeWidth={strokeWidth}
          fill="transparent"
        />

        {/* Progress Circle */}
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={progressColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
          transform={`rotate(-90, ${center}, ${center})`}
        />
      </Svg>

      {/* Center Text */}
      <View style={styles.textContainer}>
        <Text style={styles.valueText}>{currentValue}</Text>
        <View style={styles.underline} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  valueText: {
    fontSize: scale.font(36),
    fontWeight: 'bold',
    color: Colors.Main,
  },
  underline: {
    width: scale(20),
    height: scale(2),
    backgroundColor: Colors.Main,
    marginTop: scale(2),
  },
});

export default CircularProgress;
