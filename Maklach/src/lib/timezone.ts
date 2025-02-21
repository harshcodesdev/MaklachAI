import { format, formatInTimeZone } from 'date-fns-tz';

export const timezones = [
  { id: 'UTC', name: 'UTC' },
  { id: 'Asia/Kolkata', name: 'India (IST)' },
  { id: 'America/New_York', name: 'Eastern Time' },
  { id: 'America/Chicago', name: 'Central Time' },
  { id: 'America/Denver', name: 'Mountain Time' },
  { id: 'America/Los_Angeles', name: 'Pacific Time' },
  { id: 'Europe/London', name: 'London (BST/GMT)' },
  { id: 'Asia/Dubai', name: 'Dubai (GST)' },
  { id: 'Asia/Singapore', name: 'Singapore (SGT)' },
  { id: 'Australia/Sydney', name: 'Sydney (AEST)' },
];

export function formatTimeInTimezone(date: Date, timezone: string): string {
  return formatInTimeZone(date, timezone, 'HH:mm');
}

export function getCurrentTimeInTimezone(timezone: string): string {
  return formatInTimeZone(new Date(), timezone, 'HH:mm');
}

export function isWithinSchedule(scheduleStart: Date, scheduleEnd: Date, timezone: string): boolean {
  const now = new Date();
  const currentTime = formatInTimeZone(now, timezone, 'HH:mm');
  const startTime = format(scheduleStart, 'HH:mm');
  const endTime = format(scheduleEnd, 'HH:mm');
  
  return currentTime >= startTime && currentTime <= endTime;
} 