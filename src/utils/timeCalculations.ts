import { TimeEntry, WeekStats, DayStats } from '../types';

export const getExpectedHours = (date: Date): number => {
  const day = date.getDay();
  return day === 5 ? 7 : 8;
};

export const calculateWorkedHours = (entryTime: string, exitTime: string, pauseTime: number = 0, pauseStartTime?: string, pauseEndTime?: string): number => {
  const entry = new Date(`2000-01-01T${entryTime}`);
  const exit = new Date(`2000-01-01T${exitTime}`);
  let totalPauseHours = 0;
  
  // Si on a des heures de pause pointées, on calcule la durée automatiquement
  if (pauseStartTime && pauseEndTime) {
    const pauseStart = new Date(`2000-01-01T${pauseStartTime}`);
    const pauseEnd = new Date(`2000-01-01T${pauseEndTime}`);
    totalPauseHours = (pauseEnd.getTime() - pauseStart.getTime()) / (1000 * 60 * 60);
  } else if (pauseTime > 0) {
    // pauseTime est en minutes, on le convertit en heures
    totalPauseHours = pauseTime / 60;
  }
  
  const diff = exit.getTime() - entry.getTime();
  const workedHours = (diff / (1000 * 60 * 60)) - totalPauseHours;
  return Math.max(0, workedHours);
};

export const formatHours = (hours: number): string => {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  // Gérer le cas où l'arrondi donne 60 minutes
  if (m === 60) {
    return `${h + 1}h00`;
  }
  // Gérer les nombres négatifs correctement
  if (hours < 0) {
    const absH = Math.floor(Math.abs(hours));
    const absM = Math.round((Math.abs(hours) - absH) * 60);
    if (absM === 60) {
      return `-${absH + 1}h00`;
    }
    return `-${absH}h${absM.toString().padStart(2, '0')}`;
  }
  return `${h}h${m.toString().padStart(2, '0')}`;
};

export const getWeekNumber = (date: Date): number => {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(),0,1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1)/7);
};

export const getWeekStats = (entries: TimeEntry[], weekNumber: number, year: number): WeekStats => {
  const weekEntries = entries.filter(entry => {
    const entryDate = new Date(entry.date);
    return getWeekNumber(entryDate) === weekNumber && entryDate.getFullYear() === year;
  });

  const totalWorked = weekEntries.reduce((sum, entry) => {
    if (entry.entryTime && entry.exitTime) {
      return sum + calculateWorkedHours(entry.entryTime, entry.exitTime, entry.pauseTime, entry.pauseStartTime, entry.pauseEndTime);
    }
    return sum;
  }, 0);

  const totalExpected = weekEntries.reduce((sum, entry) => sum + entry.expectedHours, 0);

  return {
    weekNumber,
    year,
    totalWorked,
    totalExpected,
    overtime: totalWorked - totalExpected,
    entries: weekEntries
  };
};

export const isDayComplete = (entry: TimeEntry): boolean => {
  return !!(entry.entryTime && entry.exitTime);
};

export const getDayStats = (entry: TimeEntry): DayStats => {
  const worked = entry.entryTime && entry.exitTime 
    ? calculateWorkedHours(entry.entryTime, entry.exitTime, entry.pauseTime, entry.pauseStartTime, entry.pauseEndTime)
    : 0;
  
  return {
    date: entry.date,
    worked,
    expected: entry.expectedHours,
    overtime: worked - entry.expectedHours
  };
};
