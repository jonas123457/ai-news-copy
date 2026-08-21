import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(value?: string | Date | null) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(value?: string | Date | null) {
  if (!value) return 'Not yet updated';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not yet updated';
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function scoreLabel(score: number) {
  // Convert from 0-100 scale to 1-10 scale
  const scaled = (score / 100) * 9 + 1;
  return scaled.toFixed(1);
}
