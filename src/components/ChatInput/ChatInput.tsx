import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  Platform,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import scale from '@utils/scale';
import Colors from '@configs/Colors';
import {useTheme} from '@configs/Theme';
import {AudioWaveForm} from './AudioWaveForm';

const PILL_MIN_HEIGHT = scale(48);
const PILL_RADIUS = scale(26);
const SEND_SIZE = scale(36);
const ICON_SIZE = scale(22);
const SEND_ICON_SIZE = scale(18);
const HIT_SLOP = {top: 8, bottom: 8, left: 8, right: 8};

export interface ChatInputProps {
  isListening: boolean;
  transcript: string;
  onSend: (message: string) => void;
  handleRecordingStart: () => void;
  handleRecordingStop: () => void;
  onAttachPress?: () => void;
  placeholder?: string;
}

const ChatInput = ({
  isListening,
  transcript,
  onSend,
  handleRecordingStart,
  handleRecordingStop,
  onAttachPress,
  placeholder = 'Ask anything...',
}: ChatInputProps) => {
  const [msg, setMsg] = useState(transcript ?? '');
  const wasListeningRef = useRef(false);
  const {theme} = useTheme();

  const canSend = msg.trim().length > 0;

  const pillStyle = useMemo(
    () => [
      styles.pill,
      {
        backgroundColor: theme.backgroundItem,
        borderColor: theme.lineColor,
        ...Platform.select({
          ios: {
            shadowColor: Colors.Black,
            shadowOffset: {width: 0, height: 2},
            shadowOpacity: 0.06,
            shadowRadius: 8,
          },
          android: {elevation: 3},
        }),
      },
    ],
    [theme.backgroundItem, theme.lineColor],
  );

  // Sync speech transcript after recording until the user edits (final results can arrive after isListening flips false)
  useEffect(() => {
    if (isListening) {
      wasListeningRef.current = true;
      return;
    }
    if (wasListeningRef.current) {
      setMsg(transcript);
    }
  }, [isListening, transcript]);

  const handleChangeText = (text: string) => {
    wasListeningRef.current = false;
    setMsg(text);
  };

  const handleSend = () => {
    const trimmed = msg.trim();
    if (!trimmed) {
      return;
    }
    onSend(trimmed);
    wasListeningRef.current = false;
    setMsg('');
  };

  const handleFabPress = () => {
    if (isListening) {
      handleRecordingStop();
      return;
    }
    if (canSend) {
      handleSend();
    }
  };

  const fabIcon = isListening ? 'square' : 'send';
  const fabActive = isListening || canSend;

  return (
    <View style={styles.wrapper}>
      <View style={pillStyle}>
        <TouchableOpacity
          onPress={onAttachPress}
          activeOpacity={0.7}
          disabled={!onAttachPress || isListening}
          style={styles.leadingButton}
          hitSlop={HIT_SLOP}>
          <Feather
            name="plus"
            size={ICON_SIZE}
            color={
              onAttachPress && !isListening ? Colors.LogoColor : Colors.Gray
            }
          />
        </TouchableOpacity>

        <View style={styles.inputArea}>
          {isListening ? (
            <AudioWaveForm compact />
          ) : (
            <TextInput
              placeholder={placeholder}
              placeholderTextColor={Colors.GrayBlue}
              style={[styles.textInput, {color: theme.text}]}
              value={msg}
              onChangeText={handleChangeText}
              onSubmitEditing={handleSend}
              blurOnSubmit={false}
              returnKeyType="send"
              multiline
              scrollEnabled
              editable={!isListening}
            />
          )}
        </View>

        {!isListening && !canSend && (
          <TouchableOpacity
            onPress={handleRecordingStart}
            activeOpacity={0.7}
            style={styles.micButton}
            hitSlop={HIT_SLOP}>
            <Feather name="mic" size={ICON_SIZE} color={Colors.GrayBlue} />
          </TouchableOpacity>
        )}

        <TouchableOpacity
          onPress={handleFabPress}
          activeOpacity={0.85}
          style={[
            styles.sendFab,
            {
              backgroundColor: fabActive
                ? Colors.LogoColor
                : Colors.LogoColorLightShade,
            },
          ]}>
          <Feather
            name={fabIcon}
            size={SEND_ICON_SIZE}
            color={Colors.MintWhite}
            style={fabIcon === 'send' ? styles.sendIcon : undefined}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: scale(16),
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: PILL_MIN_HEIGHT,
    borderRadius: PILL_RADIUS,
    borderWidth: 1,
    paddingLeft: scale(4),
    paddingRight: scale(6),
    paddingVertical: scale(6),
  },
  leadingButton: {
    width: scale(40),
    height: scale(40),
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputArea: {
    flex: 1,
    justifyContent: 'center',
    minHeight: scale(36),
    paddingHorizontal: scale(4),
  },
  textInput: {
    fontSize: scale.font(15),
    fontFamily: 'Mulish-SemiBold',
    minHeight: scale(36),
    maxHeight: scale(80),
    paddingVertical: scale(6),
    paddingHorizontal: 0,
    textAlignVertical: 'center',
  },
  micButton: {
    width: scale(40),
    height: scale(40),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scale(2),
  },
  sendFab: {
    width: SEND_SIZE,
    height: SEND_SIZE,
    borderRadius: SEND_SIZE / 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: scale(4),
  },
  sendIcon: {
    // marginLeft: scale(2),
    marginTop: scale(2),
  },
});

export default ChatInput;
