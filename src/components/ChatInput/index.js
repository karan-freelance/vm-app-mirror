import React, {useState, useRef, useEffect} from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  View,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import scale from '@utils/scale';
import {Colors} from '@configs';
import Feather from 'react-native-vector-icons/Feather';
import {useTheme} from '@configs/Theme';
import {requestMicrophonePermission} from '@utils/microphonePermission';
import VoiceToText, {VoiceToTextEvents} from 'react-native-voice-to-text';

export const ChatInput = () => {
  const [msg, setMsg] = useState('');

  const [results, setResults] = useState('');
  const [isListening, setIsListening] = useState(false);

  const {theme} = useTheme();
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Set up event listeners
    const resultsListener = VoiceToText.addEventListener(
      VoiceToTextEvents.RESULTS,
      event => {
        setResults(event.value);
      },
    );

    const startListener = VoiceToText.addEventListener(
      VoiceToTextEvents.START,
      () => setIsListening(true),
    );

    const endListener = VoiceToText.addEventListener(
      VoiceToTextEvents.END,
      () => setIsListening(false),
    );

    // Clean up
    return () => {
      VoiceToText.destroy();
      resultsListener.remove();
      startListener.remove();
      endListener.remove();
    };
  }, []);

  const toggleListening = async () => {
    try {
      if (isListening) {
        await VoiceToText.stopListening();
      } else {
        await VoiceToText.startListening();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const animate = (toValue) => {
    Animated.timing(progress, {
      toValue,
      duration: 200,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  };

  const onChangeText = (text) => {
    setMsg(text);
    animate(text.length > 0 ? 1 : 0);
  };

  const handlePress = () => {
    if (msg.trim()) {
      // TODO: handle send
      setMsg('');
      animate(0);
    } else {
      // TODO: handle mic
    }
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
    position: 'absolute' ,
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
    position: 'absolute' ,
  };

  const micHandlePress = async () => {
    const hasPermission = await requestMicrophonePermission();
    console.log('hasPermission: ', hasPermission);
    if (!hasPermission) return;
    toggleListening();
  };

  return (
    <View style={styles.inputLayout}>
      <View style={styles.inputContainer}>
        <TextInput
          placeholder="Type here"
          style={[styles.textInput, {color: theme.text}]}
          value={msg}
          onChangeText={onChangeText}
        />
      </View>
      <View style={styles.btnLayout}>
        <View style={styles.btnView}>
          <TouchableOpacity
            onPress={micHandlePress}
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
    alignItems: 'center',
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
  textInput: {
    fontSize: scale.font(15),
    height: scale(41),
    fontFamily: 'Mulish-SemiBold',
    paddingTop: scale(8),
    paddingBottom: scale(8),
    paddingStart: scale(12),
    paddingEnd: scale(8),
  },
  allCenter: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
