/**
 * Get the start of today in UTC epoch milliseconds
 */
export const getStartOfTodayUtc = (): number => {
  const now = new Date();
  const startOfDay = new Date(Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
    0, 0, 0, 0
  ));
  return startOfDay.getTime();
};

/**
 * Get current time in UTC epoch milliseconds
 */
export const getCurrentUtc = (): number => {
  return Date.now();
};

/**
 * Get start of a specific day in UTC epoch milliseconds
 */
export const getStartOfDayUtc = (date: Date): number => {
  const startOfDay = new Date(Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
    0, 0, 0, 0
  ));
  return startOfDay.getTime();
};

/**
 * Get end of a specific day in UTC epoch milliseconds
 */
export const getEndOfDayUtc = (date: Date): number => {
  const endOfDay = new Date(Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
    23, 59, 59, 999
  ));
  return endOfDay.getTime();
};

/**
 * Get time range for today (start of today to now)
 */
export const getTodayRange = () => {
  return {
    fromUtc: getStartOfTodayUtc(),
    toUtc: getCurrentUtc(),
  };
};

/**
 * Get time range for last N hours
 */
export const getLastHoursRange = (hours: number) => {
  const now = getCurrentUtc();
  return {
    fromUtc: now - (hours * 60 * 60 * 1000),
    toUtc: now,
  };
};

/**
 * Get time range for last N days
 */
export const getLastDaysRange = (days: number) => {
  const now = getCurrentUtc();
  return {
    fromUtc: now - (days * 24 * 60 * 60 * 1000),
    toUtc: now,
  };
};

