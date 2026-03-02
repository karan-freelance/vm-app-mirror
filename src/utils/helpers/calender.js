export const generateTimeSlots = (startTime, endTime, interval = 30) => {
  const slots = [];
  let current = parseTime(startTime); // "09:00" → Date object (today)
  const end = parseTime(endTime);

  while (current <= end) {
    slots.push(formatTime12Hour(current));
    current = addMinutes(current, interval);
  }

  return slots;
};

// Helper: "09:00" → Date
export const parseTime = timeStr => {
  const [hours, minutes] = timeStr.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date;
};

// Helper: Add minutes
export const addMinutes = (date, minutes) => {
  return new Date(date.getTime() + minutes * 60000);
};

// Helper: 24-hour → 12-hour with AM/PM
export const formatTime12Hour = date => {
  return date
    .toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    })
    .replace(/AM|PM/, match => match); // already has space
};

export const formatTo12Hour = time24 => {
  const [hours, minutes] = time24.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 || 12;
  return `${hour12}:${minutes.toString().padStart(2, '0')} ${period}`;
};

export const convertTo24Hour = time12h => {
  if (!time12h) return '';
  const cleaned = time12h.replace(/[\u202F\u00A0]/g, ' ').trim();
  const match = cleaned.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return time12h;

  let [_, hours, minutes, modifier] = match;
  hours = parseInt(hours, 10);
  if (hours === 12) hours = 0;
  if (modifier.toUpperCase() === 'PM') hours += 12;

  return `${hours.toString().padStart(2, '0')}:${minutes}`;
};

export const timeToMinutes = timeString => {
  if (!timeString) return 0;
  const cleaned = timeString.replace(/\u202F/g, ' ').trim();
  let hours, minutes, period;
  if (cleaned.includes('AM') || cleaned.includes('PM')) {
    const [timePart, p] = cleaned.split(' ');
    period = p;
    [hours, minutes] = timePart.split(':').map(Number);
  } else {
    [hours, minutes] = cleaned.split(':').map(Number);
    period = hours >= 12 ? 'PM' : 'AM';
    if (hours > 12) hours -= 12;
    if (hours === 0) hours = 12;
  }
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  return hours * 60 + minutes;
};
