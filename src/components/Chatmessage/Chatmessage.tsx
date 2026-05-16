import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import scale from '@utils/scale';
import Colors from '@configs/Colors';
import {useTheme} from '@configs/Theme';

export type MessageRole = 'user' | 'ai';

export interface Message {
  id: string;
  role: MessageRole;
  text: string;
  timestamp: Date;
}

interface ChatMessageProps {
  message: Message;
}

const formatTime = (date: Date): string => {
  return date.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
};

export const ChatMessage = ({message}: ChatMessageProps) => {
  const {theme} = useTheme();
  const isUser = message.role === 'user';
 
  return (
    <View style={[styles.messageRow, isUser ? styles.userRow : styles.aiRow]}>
      <View
        style={[
          styles.bubble,
          isUser
            ? styles.userBubble
            : [styles.aiBubble, {backgroundColor: theme.backgroundItem}],
        ]}>
        <Text
          style={[
            styles.messageText,
            // User: MintWhite (#f9fef9) on LogoColor (#0f672b) green bg
            // AI:   theme.text (White in dark / DarkJungleGreen in light)
            {color: isUser ? Colors.MintWhite : theme.text},
          ]}>
          {message.text}
        </Text>
      </View>

      {/* Timestamp below bubble */}
      <Text
        style={[
          styles.timestamp,
          isUser ? styles.userTimestamp : styles.aiTimestamp,
          // theme.placeholder: WhiteOpacity (rgba white 30%) in dark / Isabelline (#F0F0F0) in light
          {color: Colors.GrayBlue},
        ]}>
        {formatTime(message.timestamp)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  messageRow: {
    marginBottom: scale(12),
    maxWidth: '75%',
  },
  userRow: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  aiRow: {
    alignSelf: 'flex-start',
    alignItems: 'flex-start',
  },
  bubble: {
    borderRadius: scale(12),
    paddingHorizontal: scale(14),
    paddingVertical: scale(10),
  },
  userBubble: {
    // LogoColor: #0f672b — brand green
    backgroundColor: Colors.LogoColor,
    borderBottomRightRadius: scale(2),
  },
  aiBubble: {
    // theme.backgroundItem — dark: DarkJungleGreen (#1E1F20) / light: White (#FFFFFF)
    borderBottomLeftRadius: scale(2),
  },
  messageText: {
    fontSize: scale.font(14),
    fontFamily: 'Mulish-Regular',
    lineHeight: scale(22),
  },
  timestamp: {
    fontSize: scale.font(11),
    fontFamily: 'Mulish-Regular',
    marginTop: scale(4),
  },
  userTimestamp: {
    textAlign: 'right',
  },
  aiTimestamp: {
    textAlign: 'left',
  },
});