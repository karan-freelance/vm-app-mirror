export type MessageRole = 'user' | 'ai';

export interface AppointmentSlot {
  index: number;
  label: string;
  range: string;
}

export type MessageKind = 'text' | 'appointment_slots';

export interface Message {
  id: string;
  role: MessageRole;
  text: string;
  timestamp: Date;
  kind?: MessageKind;
  slots?: AppointmentSlot[];
  replyIntro?: string;
  slotsDisabled?: boolean;
}

export interface AddMessageOptions {
  kind?: MessageKind;
  slots?: AppointmentSlot[];
  replyIntro?: string;
}
