import React, {useCallback} from 'react';
import {StyleSheet, View} from 'react-native';
import {ChatInput} from '@components/ChatInput';
import Container from '@components/Layout/Container';
import scale from '@utils/scale';

import {LegendList} from '@legendapp/list';
import {ChatMessage} from '@components/Chatmessage/Chatmessage';
import {TypingIndicator} from '@components/Typingindicator/Typingindicator';
import {Message} from '../../types';
import {useAiChat} from './useAiChat';

const AiChat = () => {
  const {
    listRef,
    transcript,
    isListening,
    messages,
    isAiTyping,
    handleStart,
    handleStop,
    onSend,
  } = useAiChat();

  // ─── List renderers ───────────────────────────────────────────────────────
  const renderItem = useCallback(({item}: {item: Message}) => {
    return <ChatMessage message={item} />;
  }, []);

  const keyExtractor = useCallback((item: Message) => item.id, []);

  const ListFooter = useCallback(() => {
    if (!isAiTyping) return null;
    return <TypingIndicator />;
  }, [isAiTyping]);

  return (
    <Container style={styles.container}>
      <View style={styles.contentContainerStyle}>
        {/* TODO: Chat message list will be implemented later */}

        <LegendList
          ref={listRef}
          data={messages}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          estimatedItemSize={200}
          contentContainerStyle={styles.listContent}
          ListFooterComponent={ListFooter}
          showsVerticalScrollIndicator={false}
          alignItemsAtEnd
          maintainScrollAtEnd
          maintainScrollAtEndThreshold={0.5}
          // recycleItems
        />
      </View>
      <View style={styles.inputContainer}>
        <ChatInput
          handleRecordingStart={handleStart}
          isListening={isListening}
          transcript={transcript}
          handleRecordingStop={handleStop}
          onSend={onSend}
        />
      </View>
    </Container>
  );
};

export default React.memo(AiChat);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainerStyle: {
    paddingBottom: scale(16),
    paddingHorizontal: scale(0),
    paddingTop: scale(10),
    flex: 1,
  },
  inputContainer: {
    marginBottom: scale(12),
  },
  listContent: {
    paddingHorizontal: scale(24),
    paddingTop: scale(16),
    paddingBottom: scale(8),
  },
});
