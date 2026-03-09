export interface TimeEntry {
  id: string;
  date: string;
  entryTime?: string;
  exitTime?: string;
  pauseStartTime?: string;
  pauseEndTime?: string;
  pauseTime?: number;
  comment?: string;
  expectedHours: number;
}

export interface WeekStats {
  weekNumber: number;
  year: number;
  totalWorked: number;
  totalExpected: number;
  overtime: number;
  entries: TimeEntry[];
}

export interface DayStats {
  date: string;
  worked: number;
  expected: number;
  overtime: number;
}
