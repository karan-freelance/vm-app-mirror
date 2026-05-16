import React, {useState, useRef, useEffect, useCallback} from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  View,
  TextInput,
  TouchableOpacity,
  Platform,
  PermissionsAndroid,
} from 'react-native';
import scale from '@utils/scale';
import Colors from '../../configs/Colors';
import Feather from 'react-native-vector-icons/Feather';
import {useTheme} from '@configs/Theme';

// Number of bars in the waveform
const BAR_COUNT = 25;

interface ChatInputProps {
  handleRecordingStart: () => void;
  handleRecordingStop: () => void;
  isListening: boolean;
  transcript: string;
  onSend: (message: string) => void;
}

const MIN_HEIGHT = 40;


// ─── Waveform Bar Component ───────────────────────────────────────────────────
const WaveformBar = ({delay}: {delay: number}) => {
  const animation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const randomDuration = () => 300 + Math.random() * 400;

    const animate = () => {
      Animated.sequence([
        Animated.timing(animation, {
          toValue: 1,
          duration: randomDuration(),
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
          delay,
        }),
        Animated.timing(animation, {
          toValue: 0.1,
          duration: randomDuration(),
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]).start(({finished}) => {
        if (finished) animate();
      });
    };

    animate();

    return () => {
      animation.stopAnimation();
    };
  }, [animation, delay]);

  const barHeight = scale(28);

  const barStyle = {
    transform: [
      {
        scaleY: animation.interpolate({
          inputRange: [0, 1],
          outputRange: [0.15, 1],
        }),
      },
    ],
    opacity: animation.interpolate({
      inputRange: [0, 1],
      outputRange: [0.5, 1],
    }),
  };

  return <Animated.View style={[styles.bar, {height: barHeight}, barStyle]} />;
};

// ─── Waveform Component ───────────────────────────────────────────────────────
const AudioWaveform = () => {
  return (
    <View style={styles.waveformContainer}>
      {Array.from({length: BAR_COUNT}).map((_, index) => (
        <WaveformBar key={index} delay={index * 80} />
      ))}
    </View>
  );
};

export const ChatInput = ({
  handleRecordingStart,
  handleRecordingStop,
  onSend,
  transcript,
  isListening,
}: ChatInputProps) => {
  const [msg, setMsg] = useState(transcript || '');
  const [inputHeight, setInputHeight] = useState(MIN_HEIGHT);

  const {theme} = useTheme();
  const progress = useRef(new Animated.Value(0)).current;

  const animate = useCallback(
    (toValue: number) => {
      Animated.timing(progress, {
        toValue,
        duration: 200,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    },
    [progress],
  );

  // Fix 1: Sync transcript from parent (e.g. after speech-to-text updates)
  useEffect(() => {
    if (transcript && !isListening) {
      setMsg(transcript);
      animate(transcript.length > 0 ? 1 : 0);
    }
  }, [animate, isListening, transcript]);

  const onChangeText = (text: string) => {
    setMsg(text);
    animate(text.length > 0 ? 1 : 0);
  };

  // Fix 2: Actually send the message via onSend callback
  const handlePress = () => {
    if (msg.trim()) {
      onSend(msg.trim());
      setMsg('');
      animate(0);
    } else {
      handleMicPress();
    }
  };

  // Fix 3: Add microphone permission check before starting recording
  const requestMicrophonePermission = async (): Promise<boolean> => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
          {
            title: 'Microphone Permission',
            message:
              'This app needs access to your microphone to record audio.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn('Microphone permission error:', err);
        return false;
      }
    }
    // iOS permissions are handled via Info.plist + the recording library itself
    return true;
  };

  const handleMicPress = async () => {
    const hasPermission = await requestMicrophonePermission();
    if (!hasPermission) {
      return;
    }
    handleRecordingStart();
  };

  const micStyle = {
    opacity: progress.interpolate({inputRange: [0, 1], outputRange: [1, 0]}),
    transform: [
      {
        scale: progress.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 0.5],
        }),
      },
      {
        rotate: progress.interpolate({
          inputRange: [0, 1],
          outputRange: ['0deg', '-30deg'],
        }),
      },
    ],
    position: 'absolute' as const,
  };

  const sendStyle = {
    opacity: progress.interpolate({inputRange: [0, 1], outputRange: [0, 1]}),
    transform: [
      {
        scale: progress.interpolate({
          inputRange: [0, 1],
          outputRange: [0.5, 1],
        }),
      },
      {
        rotate: progress.interpolate({
          inputRange: [0, 1],
          outputRange: ['30deg', '0deg'],
        }),
      },
    ],
    position: 'absolute' as const,
  };

  return (
    <View style={styles.inputLayout}>
      <View style={styles.inputContainer}>
        {isListening ? (
          <AudioWaveform />
        ) : (
          <TextInput
            placeholder="Type here"
            placeholderTextColor={Colors.GrayBlue}
            style={[styles.textInput, {color: theme.text}]} // no changes here
            value={msg}
            onChangeText={onChangeText}
            onContentSizeChange={e =>
              setInputHeight(e.nativeEvent.contentSize.height)
            }
            multiline
            scrollEnabled={inputHeight > scale(120)}
            
          />
        )}
      </View>
      <View style={styles.btnLayout}>
        <View style={styles.btnView}>
          {msg.length > 0 ? (
            // Show Send button when there is text
            <TouchableOpacity
              onPress={handlePress}
              activeOpacity={0.8}
              style={styles.allCenter}>
              <Animated.View style={sendStyle}>
                <Feather
                  name="send"
                  size={scale.font(20)}
                  color={Colors.MintWhite}
                />
              </Animated.View>
            </TouchableOpacity>
          ) : isListening ? (
            // Show Stop button when recording is active
            <TouchableOpacity
              onPress={handleRecordingStop}
              activeOpacity={0.8}
              style={styles.allCenter}>
              <Animated.View style={micStyle}>
                <Feather
                  name="stop-circle"
                  size={scale.font(20)}
                  color={Colors.MintWhite}
                />
              </Animated.View>
            </TouchableOpacity>
          ) : (
            // Show Mic button when idle
            <TouchableOpacity
              onPress={handleMicPress}
              activeOpacity={0.8}
              style={styles.allCenter}>
              <Animated.View style={micStyle}>
                <Feather
                  name="mic"
                  size={scale.font(20)}
                  color={Colors.MintWhite}
                />
              </Animated.View>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  inputLayout: {
    flexDirection: 'row',
    paddingHorizontal: scale(24),
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  inputContainer: {
    borderRadius: scale(8),
    borderWidth: 1,
    flex: 1,
    overflow: 'hidden',
  },
  btnLayout: {
    marginLeft: scale(16),
    height: scale(41),
    width: scale(41),
  },
  btnView: {
    borderRadius: scale(8),
    backgroundColor: Colors.LogoColor,
    height: scale(41),
    width: scale(41),
    justifyContent: 'center',
    alignItems: 'center',
  },
  // textInput: {
  //   fontSize: scale.font(15),
  //   height: scale(41),
  //   fontFamily: 'Mulish-SemiBold',
  //   paddingTop: scale(8),
  //   paddingBottom: scale(8),
  //   paddingStart: scale(12),
  //   paddingEnd: scale(8),
  // },
  textInput: {
    fontSize: scale.font(15),
    minHeight: scale(41), // was: height — change to minHeight
    maxHeight: scale(80), // add this
    fontFamily: 'Mulish-SemiBold',
    paddingTop: scale(8),
    paddingBottom: scale(8),
    paddingStart: scale(12),
    paddingEnd: scale(8),
    textAlignVertical: 'top', // add this (Android alignment fix)
  },
  allCenter: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  // ── Waveform styles ──
  waveformContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: scale(5),
    height: scale(41),
  },
  bar: {
    width: scale(4),
    borderRadius: scale(4),
    backgroundColor: Colors.LogoColor,
  },
});
