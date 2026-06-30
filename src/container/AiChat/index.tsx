import React, {useCallback, useEffect} from 'react';
import {
  KeyboardAvoidingView,
  StyleSheet,
  Text,
  View,
  Dimensions,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {ChatInput} from '@components/ChatInput';
import Container from '@components/Layout/Container';
import Colors from '@configs/Colors';
import scale from '@utils/scale';
import useKeyboard from '@hooks/useKeyboard';

import {LegendList} from '@legendapp/list';
import {ChatMessage} from '@components/Chatmessage/Chatmessage';
import {TypingIndicator} from '@components/Typingindicator/Typingindicator';
import {Message} from '../../types';
import {useAiChat} from './useAiChat';

/** Space reserved above the list so messages are not hidden behind the input bar */
// const INPUT_BAR_HEIGHT = scale(72);
const INPUT_BAR_HEIGHT = scale(56);
const HEIGHT = Dimensions.get('window').height;
const KEYBOARD_OFFSET = HEIGHT * 0.06;

const AiChat = () => {
  const insets = useSafeAreaInsets();
  const {keyboardShown} = useKeyboard();
  const inputBarBottom = Math.max(insets.bottom, scale(12));

  const {
    listRef,
    transcript,
    isListening,
    messages,
    isAiTyping,
    handleStart,
    handleStop,
    onSend,
    onSlotSelect,
  } = useAiChat();

  useEffect(() => {
    // if (!keyboardShown) {
    //   return;
    // }
    const timer = setTimeout(() => {
      listRef.current?.scrollToEnd({animated: true});
    }, 100);
    return () => clearTimeout(timer);
  }, [keyboardShown, listRef]);

  // ─── List renderers ───────────────────────────────────────────────────────
  const renderItem = useCallback(
    ({item}: {item: Message}) => {
      return <ChatMessage message={item} onSlotSelect={onSlotSelect} />;
    },
    [onSlotSelect],
  );

  const keyExtractor = useCallback((item: Message) => item.id, []);

  const ListFooter = useCallback(() => {
    if (!isAiTyping) return null;
    return <TypingIndicator />;
  }, [isAiTyping]);

  const ListHeader = useCallback(() => {
    return (
      <View style={styles.welcomeBanner}>
        <Text style={styles.welcomeTitle}>
          Welcome! How can I help you today?{'\n'}
          <Text style={styles.welcomeSubtitle}>
            Ask me anything and I’ll do my best to assist you with your
            questions, ideas, or tasks.
          </Text>
        </Text>
      </View>
    );
  }, []);

  const listContentStyle = [
    styles.listContent,
    // {paddingBottom: INPUT_BAR_HEIGHT + inputBarBottom + scale(8) },
  ];

  // const screenContent = (
  //   <Container style={styles.container}>
  //     <LegendList
  //       ref={listRef}
  //       style={[
  //         styles.list,
  //         {marginBottom: INPUT_BAR_HEIGHT + inputBarBottom + scale(8)},
  //       ]}
  //       data={messages}
  //       renderItem={renderItem}
  //       keyExtractor={keyExtractor}
  //       estimatedItemSize={200}
  //       contentContainerStyle={listContentStyle}
  //       ListFooterComponent={ListFooter}
  //       showsVerticalScrollIndicator={false}
  //       maintainScrollAtEnd
  //       maintainScrollAtEndThreshold={0.5}
  //       ListHeaderComponent={ListHeader}
  //       keyboardShouldPersistTaps="handled"
  //     />
  //     <View style={[styles.inputBar, {bottom: inputBarBottom}]}>
  //       <ChatInput
  //         handleRecordingStart={handleStart}
  //         isListening={isListening}
  //         transcript={transcript}
  //         handleRecordingStop={handleStop}
  //         onSend={onSend}
  //       />
  //     </View>
  //   </Container>
  // );

  // if (Platform.OS === 'ios') {
  return (
    <KeyboardAvoidingView
      style={styles.keyboardAvoid}
      behavior="height"
      keyboardVerticalOffset={keyboardShown ? insets.top + scale(46) : 0}>
      <Container style={styles.container}>
        <LegendList
          ref={listRef}
          style={[
            styles.list,
            {
              marginBottom: INPUT_BAR_HEIGHT + inputBarBottom,
            },
          ]}
          data={messages}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          estimatedItemSize={280}
          contentContainerStyle={[
            listContentStyle,
            {
              paddingBottom: Math.round(KEYBOARD_OFFSET) + scale(12),
            },
          ]}
          ListFooterComponent={ListFooter}
          showsVerticalScrollIndicator={false}
          maintainScrollAtEnd
          maintainScrollAtEndThreshold={0.5}
          ListHeaderComponent={ListHeader}
          keyboardShouldPersistTaps="handled"
        />
        <View
          style={[
            styles.inputBar,
            {
              bottom:
                inputBarBottom +
                (insets.bottom > 0 ? 0 : scale(keyboardShown ? 44 : 0)),
            },
          ]}>
          <ChatInput
            handleRecordingStart={handleStart}
            isListening={isListening}
            transcript={transcript}
            handleRecordingStop={handleStop}
            onSend={onSend}
          />
        </View>
      </Container>
    </KeyboardAvoidingView>
  );
  // }

  // return screenContent;
};

export default React.memo(AiChat);

const styles = StyleSheet.create({
  keyboardAvoid: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  list: {
    flex: 1,
    paddingTop: scale(10),
  },
  inputBar: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  listContent: {
    paddingHorizontal: scale(24),
    paddingTop: scale(16),
  },
  welcomeBanner: {
    backgroundColor: Colors.MintWhite,
    borderRadius: scale(12),
    // margin: scale(16),
    marginBottom: scale(16),
    paddingVertical: scale(16),
    paddingHorizontal: scale(14),
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.LogoColorLightShade,
  },
  welcomeTitle: {
    textAlign: 'center',
    color: Colors.primary,
    fontSize: scale(12),
    fontWeight: '600',
    lineHeight: scale(18),
  },
  welcomeSubtitle: {
    color: Colors.GrayBlue,
    fontWeight: '400',
  },
});
