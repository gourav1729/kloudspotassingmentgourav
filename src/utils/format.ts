import { format, parseISO } from 'date-fns';

export const formatTime = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m ${secs}s`;
  } else if (minutes > 0) {
    return `${minutes}m ${secs}s`;
  } else {
    return `${secs}s`;
  }
};

export const formatDwellTime = (seconds: number): string => {
  const totalSeconds = Math.round(seconds); // Round to nearest whole second
  const minutes = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}min ${String(secs).padStart(2, '0')}sec`;
};

export const formatDateTime = (dateString: string): string => {
  try {
    return format(parseISO(dateString), 'MMM dd, yyyy HH:mm:ss');
  } catch {
    return dateString;
  }
};

export const formatEpochMillis = (epochMillis: number): string => {
  try {
    return format(new Date(epochMillis), 'MMM dd, yyyy HH:mm:ss');
  } catch {
    return String(epochMillis);
  }
};

export const formatDate = (dateString: string): string => {
  try {
    return format(parseISO(dateString), 'MMM dd, yyyy');
  } catch {
    return dateString;
  }
};

export const formatTimeOnly = (dateString: string): string => {
  try {
    return format(parseISO(dateString), 'HH:mm:ss');
  } catch {
    return dateString;
  }
};

