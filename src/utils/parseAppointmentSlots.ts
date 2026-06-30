import {AppointmentSlot} from '../types';

const LI_PATTERN = /<li[^>]*>([\s\S]*?)<\/li>/gi;
const OL_PATTERN = /<ol[^>]*>[\s\S]*?<\/ol>/i;
const SLOT_INSTRUCTION_PATTERN =
  /<p[^>]*>\s*Please reply with the number of the slot you would like to book\.\s*<\/p>/i;

const RANGE_SEPARATOR = /\s*[–—-]\s*/;

const stripHtmlTags = (text: string): string =>
  text.replace(/<[^>]+>/g, '').trim();

const parseSlotRange = (rawText: string, index: number): AppointmentSlot | null => {
  const range = stripHtmlTags(rawText);
  if (!range) {
    return null;
  }

  const parts = range.split(RANGE_SEPARATOR);
  const label = (parts[0] ?? range).trim();

  return {
    index,
    label,
    range,
  };
};

export interface ParseAppointmentSlotsResult {
  slots: AppointmentSlot[];
  replyIntro: string;
}

export const parseAppointmentSlots = (reply: string): ParseAppointmentSlotsResult => {
  const slots: AppointmentSlot[] = [];
  let match: RegExpExecArray | null;
  let slotIndex = 1;

  LI_PATTERN.lastIndex = 0;
  while ((match = LI_PATTERN.exec(reply)) !== null) {
    const slot = parseSlotRange(match[1], slotIndex);
    if (slot) {
      slots.push(slot);
      slotIndex += 1;
    }
  }

  let replyIntro = reply.replace(OL_PATTERN, '').trim();
  replyIntro = replyIntro.replace(SLOT_INSTRUCTION_PATTERN, '').trim();

  return {slots, replyIntro};
};
