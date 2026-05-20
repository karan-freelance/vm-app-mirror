import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import {Message, MessageRole} from '../types';
import {generateId} from '@utils/helper'; // or wherever generateId lives

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────

interface MessagesContextValue {
  messages: Message[];
  addMessage: (text: string, role: MessageRole) => Message;
  clearMessages: () => void;
}

// ─────────────────────────────────────────────────────────────
// Context
// ─────────────────────────────────────────────────────────────

const MessagesContext = createContext<MessagesContextValue | null>(null);

// ─────────────────────────────────────────────────────────────
// Provider
// ─────────────────────────────────────────────────────────────

export const MessagesProvider = ({children}: {children: ReactNode}) => {
  const [messages, setMessages] = useState<Message[]>([]);

  const addMessage = useCallback((text: string, role: MessageRole): Message => {
    const message: Message = {
      id: generateId(),
      role,
      text,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, message]);
    return message;
  }, []);

  const clearMessages = useCallback((): void => {
    setMessages([]);
  }, []);

  return (
    <MessagesContext.Provider value={{messages, addMessage, clearMessages}}>
      {children}
    </MessagesContext.Provider>
  );
};

// ─────────────────────────────────────────────────────────────
// Hook
// ─────────────────────────────────────────────────────────────

export const useMessages = (): MessagesContextValue => {
  const context = useContext(MessagesContext);
  if (!context) {
    throw new Error('useMessages must be used within a MessagesProvider');
  }
  return context;
};
