import React, {useMemo} from 'react';
import {StyleSheet, Text, useWindowDimensions, View} from 'react-native';
import RenderHTML, {type MixedStyleDeclaration} from 'react-native-render-html';
import scale from '@utils/scale';
import Colors from '@configs/Colors';
import {useTheme} from '@configs/Theme';
import {normalizeAiReplyHtml} from '@utils/normalizeAiReplyHtml';
import {AppointmentSlotPicker} from '@components/AppointmentSlotPicker/AppointmentSlotPicker';

import {AppointmentSlot, Message} from '../../types';

interface ChatMessageProps {
  message: Message;
  onSlotSelect?: (messageId: string, slot: AppointmentSlot) => void;
}

const BUBBLE_HORIZONTAL_PADDING = scale(14);
const SYSTEM_FONTS = ['Mulish-Regular', 'Mulish-SemiBold', 'Mulish-Medium'];

const formatTime = (date: Date): string => {
  return date.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
};

export const ChatMessage = ({message, onSlotSelect}: ChatMessageProps) => {
  const {theme} = useTheme();
  const {width: windowWidth} = useWindowDimensions();
  const isUser = message.role === 'user';
  const isAppointmentSlots =
    message.kind === 'appointment_slots' && (message.slots?.length ?? 0) > 0;

  const contentWidth =
    windowWidth * 0.75 - BUBBLE_HORIZONTAL_PADDING * 2;

  const aiHtml = useMemo(
    () =>
      normalizeAiReplyHtml(
        isAppointmentSlots ? (message.replyIntro ?? message.text) : message.text,
      ),
    [isAppointmentSlots, message.replyIntro, message.text],
  );

  const htmlBaseStyle: MixedStyleDeclaration = useMemo(
    () => ({
      fontSize: scale.font(14),
      fontFamily: 'Mulish-Regular',
      lineHeight: scale(22),
      color: theme.text,
    }),
    [theme.text],
  );

  const htmlTagsStyles: Record<string, MixedStyleDeclaration> = useMemo(
    () => ({
      body: htmlBaseStyle,
      p: {
        marginTop: 0,
        marginBottom: scale(8),
      },
      ul: {
        marginTop: 0,
        marginBottom: 0,
        paddingLeft: scale(18),
      },
      ol: {
        marginTop: 0,
        marginBottom: 0,
        paddingLeft: scale(18),
      },
      li: {
        marginBottom: scale(6),
      },
      strong: {
        fontFamily: 'Mulish-SemiBold',
      },
      b: {
        fontFamily: 'Mulish-SemiBold',
      },
      a: {
        color: Colors.LogoColor,
        textDecorationLine: 'underline',
      },
    }),
    [htmlBaseStyle],
  );

  return (
    <View
      style={[
        styles.messageRow,
        isUser ? styles.userRow : styles.aiRow,
        isAppointmentSlots && styles.appointmentRow,
      ]}>
      <View
        style={[
          styles.bubble,
          isUser
            ? styles.userBubble
            : [styles.aiBubble, {backgroundColor: theme.backgroundItem}],
          isAppointmentSlots && styles.appointmentBubble,
        ]}>
        {isUser ? (
          <Text
            style={[
              styles.messageText,
              {color: Colors.MintWhite},
            ]}>
            {message.text}
          </Text>
        ) : (
          <>
            <RenderHTML
              contentWidth={contentWidth}
              source={{html: aiHtml}}
              baseStyle={htmlBaseStyle}
              tagsStyles={htmlTagsStyles}
              systemFonts={SYSTEM_FONTS}
            />
            {isAppointmentSlots && message.slots && onSlotSelect ? (
              <AppointmentSlotPicker
                slots={message.slots}
                disabled={message.slotsDisabled}
                onSelect={slot => onSlotSelect(message.id, slot)}
              />
            ) : null}
          </>
        )}
      </View>

      <Text
        style={[
          styles.timestamp,
          isUser ? styles.userTimestamp : styles.aiTimestamp,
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
  appointmentRow: {
    maxWidth: '90%',
  },
  bubble: {
    borderRadius: scale(12),
    paddingHorizontal: BUBBLE_HORIZONTAL_PADDING,
    paddingVertical: scale(10),
  },
  userBubble: {
    backgroundColor: Colors.LogoColor,
    borderBottomRightRadius: scale(2),
  },
  aiBubble: {
    borderBottomLeftRadius: scale(2),
  },
  appointmentBubble: {
    width: '100%',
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
