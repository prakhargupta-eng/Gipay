export type JobStatus = 'Today' | 'Active' | 'Upcoming' | 'Cancelled' | 'Completed' | string;

export interface CalendarJob {
  id: string;
  title: string;
  company: string;
  status: JobStatus;
  startDate: string; // 'YYYY-MM-DD'
  endDate: string;   // 'YYYY-MM-DD'
  dateRangeDisplay: string; // '01/09/2026 - 02/09/2026'
  timeRangeDisplay: string; // '09:00 AM - 10:00 AM'
  start?: string;    // '2026-10-23T10:48:00.000Z'
  end?: string;      // '2026-10-23T10:58:00.000Z'
  startTime?: string; // '01:16 PM'
  endTime?: string;   // '01:26 PM'
  shiftTime?: string; // '01:16 PM - 01:26 PM'
  jobId?: string;
  location?: string;
  raw?: any;
}

export interface DayJobDots {
  hasActive: boolean;
  hasUpcoming: boolean;
  hasCancelled: boolean;
}

export interface CalendarSummary {
  totalShifts: number;
  todayShiftsCount: number;
  upcomingShiftsCount: number;
  totalScheduledHours: number;
  totalEstimatedEarnings: number;
}
