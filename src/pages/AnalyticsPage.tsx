import React, { useState, useEffect } from 'react';
import { TimeEntry, WeekStats } from '../types';
import { loadEntries } from '../utils/storage';
import { getWeekStats, formatHours, getWeekNumber, calculateWorkedHours, isDayComplete } from '../utils/timeCalculations';
import { testCalculations } from '../utils/testCalculations';
import { BarChart3, TrendingUp, Calendar, Clock, Coffee } from 'lucide-react';

const AnalyticsPage: React.FC = () => {
  const [entries, setEntries] = useState<TimeEntry[]>([]);
  const [selectedWeek, setSelectedWeek] = useState<number>(getWeekNumber(new Date()));
  const [selectedPeriod, setSelectedPeriod] = useState<'all' | 'week' | 'month' | 'year'>('all');
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());

  useEffect(() => {
    setEntries(loadEntries());
    // Debug: lancer les tests de calcul
    testCalculations();
  }, []);

  const weekStats: WeekStats = getWeekStats(entries, selectedWeek, selectedYear);

  const getAvailableWeeks = () => {
    const weeks = new Set<string>();
    entries.forEach(entry => {
      const date = new Date(entry.date);
      const week = getWeekNumber(date);
      const year = date.getFullYear();
      weeks.add(`${year}-${week}`);
    });
    return Array.from(weeks).sort().reverse();
  };

  const availableWeeks = getAvailableWeeks();

  const getMonthStats = () => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    const monthEntries = entries.filter(entry => {
      const date = new Date(entry.date);
      return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    });

    const totalWorked = monthEntries.reduce((sum, entry) => {
      if (entry.entryTime && entry.exitTime) {
        const worked = calculateWorkedHours(entry.entryTime, entry.exitTime, entry.pauseTime, entry.pauseStartTime, entry.pauseEndTime);
        return sum + worked;
      }
      return sum;
    }, 0);

    const totalExpected = monthEntries.reduce((sum, entry) => sum + entry.expectedHours, 0);
    
    // Calcul des heures supplémentaires seulement pour les journées complètes
    const completedDays = monthEntries.filter(entry => isDayComplete(entry));
    const totalWorkedForOvertime = completedDays.reduce((sum, entry) => {
      const worked = calculateWorkedHours(entry.entryTime!, entry.exitTime!, entry.pauseTime, entry.pauseStartTime, entry.pauseEndTime);
      return sum + worked;
    }, 0);
    const totalExpectedForOvertime = completedDays.reduce((sum, entry) => sum + entry.expectedHours, 0);
    const overtime = totalWorkedForOvertime - totalExpectedForOvertime;
    
    // Calcul des statistiques de pause
    const entriesWithPause = monthEntries.filter(entry => entry.pauseStartTime && entry.pauseEndTime);
    const totalPauseTime = monthEntries.reduce((sum, entry) => {
      if (entry.pauseStartTime && entry.pauseEndTime) {
        const pauseStart = new Date(`2000-01-01T${entry.pauseStartTime}`);
        const pauseEnd = new Date(`2000-01-01T${entry.pauseEndTime}`);
        return sum + (pauseEnd.getTime() - pauseStart.getTime()) / (1000 * 60 * 60);
      }
      return sum + (entry.pauseTime || 0) / 60;
    }, 0);

    return {
      totalWorked,
      totalExpected,
      overtime,
      daysWorked: monthEntries.filter(e => e.entryTime && e.exitTime).length,
      totalPauseTime,
      averagePausePerDay: monthEntries.filter(e => e.entryTime && e.exitTime).length > 0 ? totalPauseTime / monthEntries.filter(e => e.entryTime && e.exitTime).length : 0
    };
  };

  const monthStats = getMonthStats();

  const getCurrentStats = () => {
    let filteredEntries = entries;
    
    if (selectedPeriod === 'week') {
      filteredEntries = entries.filter(entry => {
        const date = new Date(entry.date);
        return getWeekNumber(date) === selectedWeek && date.getFullYear() === selectedYear;
      });
    } else if (selectedPeriod === 'month') {
      const currentMonth = new Date().getMonth();
      filteredEntries = entries.filter(entry => {
        const date = new Date(entry.date);
        return date.getMonth() === currentMonth && date.getFullYear() === selectedYear;
      });
    } else if (selectedPeriod === 'year') {
      filteredEntries = entries.filter(entry => {
        const date = new Date(entry.date);
        return date.getFullYear() === selectedYear;
      });
    }
    // 'all' utilise toutes les entrées

    const totalWorked = filteredEntries.reduce((sum, entry) => {
      if (entry.entryTime && entry.exitTime) {
        const worked = calculateWorkedHours(entry.entryTime, entry.exitTime, entry.pauseTime, entry.pauseStartTime, entry.pauseEndTime);
        return sum + worked;
      }
      return sum;
    }, 0);

    const totalExpected = filteredEntries.reduce((sum, entry) => sum + entry.expectedHours, 0);
    
    const completedDays = filteredEntries.filter(entry => isDayComplete(entry));
    const totalWorkedForOvertime = completedDays.reduce((sum, entry) => {
      const worked = calculateWorkedHours(entry.entryTime!, entry.exitTime!, entry.pauseTime, entry.pauseStartTime, entry.pauseEndTime);
      return sum + worked;
    }, 0);
    const totalExpectedForOvertime = completedDays.reduce((sum, entry) => sum + entry.expectedHours, 0);
    const overtime = totalWorkedForOvertime - totalExpectedForOvertime;
    
    const totalPauseTime = filteredEntries.reduce((sum, entry) => {
      if (entry.pauseStartTime && entry.pauseEndTime) {
        const pauseStart = new Date(`2000-01-01T${entry.pauseStartTime}`);
        const pauseEnd = new Date(`2000-01-01T${entry.pauseEndTime}`);
        return sum + (pauseEnd.getTime() - pauseStart.getTime()) / (1000 * 60 * 60);
      }
      return sum + (entry.pauseTime || 0) / 60;
    }, 0);

    return {
      totalWorked,
      totalExpected,
      overtime,
      daysWorked: filteredEntries.filter(e => e.entryTime && e.exitTime).length,
      totalPauseTime,
      averagePausePerDay: filteredEntries.filter(e => e.entryTime && e.exitTime).length > 0 ? totalPauseTime / filteredEntries.filter(e => e.entryTime && e.exitTime).length : 0
    };
  };

  const currentStats = getCurrentStats();

  // Debug: afficher les données brutes
  console.log('=== Debug Analytics ===');
  console.log('Entries:', entries);
  console.log('MonthStats:', monthStats);
  console.log('Total worked:', monthStats.totalWorked);
  console.log('Total expected:', monthStats.totalExpected);

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="neon-card rounded-xl p-6 mb-6">
          <h1 className="text-2xl font-bold neon-text text-purple-300 mb-6">
            Analyse du temps de travail
          </h1>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 mb-8">
            <div className="bg-purple-900/20 p-4 rounded-lg border border-purple-500/30">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-purple-300 font-medium">
                    {selectedPeriod === 'all' ? 'Total' : selectedPeriod === 'week' ? 'Semaine' : selectedPeriod === 'month' ? 'Mois' : 'Année'}
                  </p>
                  <p className="text-2xl font-bold neon-text text-purple-200">
                    {formatHours(currentStats.totalWorked)}
                  </p>
                  <p className="text-xs text-purple-400">
                    sur {formatHours(currentStats.totalExpected)} attendu
                  </p>
                </div>
                <Calendar className="text-purple-400" size={24} />
              </div>
            </div>

            <div className="bg-purple-900/20 p-4 rounded-lg border border-purple-500/30">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-purple-300 font-medium">Heures supp.</p>
                  <p className={`text-2xl font-bold neon-text ${currentStats.overtime >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {currentStats.overtime >= 0 ? '+' : ''}{formatHours(currentStats.overtime)}
                  </p>
                </div>
                <TrendingUp className="text-purple-400" size={24} />
              </div>
            </div>

            <div className="bg-purple-900/20 p-4 rounded-lg border border-purple-500/30">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-purple-300 font-medium">Jours travail</p>
                  <p className="text-2xl font-bold neon-text text-purple-200">
                    {currentStats.daysWorked}
                  </p>
                </div>
                <Clock className="text-purple-400" size={24} />
              </div>
            </div>

            <div className="bg-purple-900/20 p-4 rounded-lg border border-purple-500/30">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-purple-300 font-medium">Moyenne/jour</p>
                  <p className="text-2xl font-bold neon-text text-purple-200">
                    {currentStats.daysWorked > 0 ? formatHours(currentStats.totalWorked / currentStats.daysWorked) : '0h00'}
                  </p>
                </div>
                <BarChart3 className="text-purple-400" size={24} />
              </div>
            </div>

            <div className="bg-purple-900/20 p-4 rounded-lg border border-purple-500/30">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-purple-300 font-medium">Total pauses</p>
                  <p className="text-2xl font-bold neon-text text-purple-200">
                    {formatHours(currentStats.totalPauseTime)}
                  </p>
                </div>
                <Coffee className="text-purple-400" size={24} />
              </div>
            </div>

            <div className="bg-purple-900/20 p-4 rounded-lg border border-purple-500/30">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-purple-300 font-medium">Moy. pause</p>
                  <p className="text-2xl font-bold neon-text text-purple-200">
                    {currentStats.averagePausePerDay > 0 ? formatHours(currentStats.averagePausePerDay) : '-'}
                  </p>
                </div>
                <Coffee className="text-purple-400" size={24} />
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h2 className="text-xl font-semibold neon-text text-purple-300 mb-4">
              Détails par semaine
            </h2>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-purple-300 mb-2">
                Sélectionner une semaine
              </label>
              <select
                value={`${selectedYear}-${selectedWeek}`}
                onChange={(e) => {
                  const [year, week] = e.target.value.split('-').map(Number);
                  setSelectedYear(year);
                  setSelectedWeek(week);
                }}
                className="px-3 py-2 bg-purple-900/30 border border-purple-500/50 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-purple-100"
              >
                {availableWeeks.map(weekStr => (
                  <option key={weekStr} value={weekStr}>
                    Semaine {weekStr.split('-')[1]} - {weekStr.split('-')[0]}
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-purple-900/20 p-4 rounded-lg border border-purple-500/30">
              <h3 className="text-lg font-semibold neon-text text-purple-300 mb-3">
                Semaine {selectedWeek} - {selectedYear}
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <p className="text-sm text-purple-400">Temps travaillé</p>
                  <p className="text-xl font-bold neon-text text-purple-200">
                    {formatHours(weekStats.totalWorked)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-purple-400">Temps attendu</p>
                  <p className="text-xl font-bold neon-text text-purple-200">
                    {formatHours(weekStats.totalExpected)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-purple-400">Écart</p>
                  <p className={`text-xl font-bold neon-text ${weekStats.overtime >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {weekStats.overtime >= 0 ? '+' : ''}{formatHours(weekStats.overtime)}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                {weekStats.entries
                  .sort((a, b) => a.date.localeCompare(b.date))
                  .map(entry => {
                    const worked = entry.entryTime && entry.exitTime 
                      ? calculateWorkedHours(entry.entryTime, entry.exitTime, entry.pauseTime, entry.pauseStartTime, entry.pauseEndTime)
                      : 0;
                    
                    let pauseDisplay = '-';
                    if (entry.pauseStartTime && entry.pauseEndTime) {
                      pauseDisplay = `${entry.pauseStartTime} → ${entry.pauseEndTime}`;
                    } else if (entry.pauseTime) {
                      pauseDisplay = `${entry.pauseTime} min`;
                    }
                    
                    return (
                      <div key={entry.id} className="flex justify-between items-center p-3 bg-purple-900/30 rounded border border-purple-500/20">
                        <div className="flex-1">
                          <div className="font-medium text-purple-200 mb-1">
                            {new Date(entry.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'numeric' })}
                          </div>
                          <div className="text-sm text-purple-400 space-x-4">
                            <span>{entry.entryTime || '-'} → {entry.exitTime || '-'}</span>
                            <span>Pause: {pauseDisplay}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium text-purple-200">
                            {worked > 0 ? formatHours(worked) : '-'}
                          </div>
                          <div className="text-sm text-purple-400">
                            / {formatHours(entry.expectedHours)}
                          </div>
                          {isDayComplete(entry) && (
                            <div className={`text-xs font-semibold ${worked - entry.expectedHours >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                              {worked > 0 ? (worked - entry.expectedHours >= 0 ? '+' : '') + formatHours(worked - entry.expectedHours) : '-'}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
