import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import {Message, MessageRole, AddMessageOptions} from '../types';
import {generateId} from '@utils/helper';

interface MessagesContextValue {
  messages: Message[];
  addMessage: (
    text: string,
    role: MessageRole,
    options?: AddMessageOptions,
  ) => Message;
  updateMessage: (id: string, patch: Partial<Message>) => void;
  clearMessages: () => void;
}

const MessagesContext = createContext<MessagesContextValue | null>(null);

export const MessagesProvider = ({children}: {children: ReactNode}) => {
  const [messages, setMessages] = useState<Message[]>([]);

  const addMessage = useCallback(
    (text: string, role: MessageRole, options?: AddMessageOptions): Message => {
      const message: Message = {
        id: generateId(),
        role,
        text,
        timestamp: new Date(),
        ...options,
      };
      setMessages(prev => [...prev, message]);
      return message;
    },
    [],
  );

  const updateMessage = useCallback((id: string, patch: Partial<Message>) => {
    setMessages(prev =>
      prev.map(message =>
        message.id === id ? {...message, ...patch} : message,
      ),
    );
  }, []);

  const clearMessages = useCallback((): void => {
    setMessages([]);
  }, []);

  return (
    <MessagesContext.Provider
      value={{messages, addMessage, updateMessage, clearMessages}}>
      {children}
    </MessagesContext.Provider>
  );
};

export const useMessages = (): MessagesContextValue => {
  const context = useContext(MessagesContext);
  if (!context) {
    throw new Error('useMessages must be used within a MessagesProvider');
  }
  return context;
};
