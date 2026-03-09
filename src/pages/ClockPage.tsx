import React, { useState, useEffect } from 'react';
import ClockButton from '../components/ClockButton';
import { TimeEntry } from '../types';
import { addEntry, updateEntry, loadEntries } from '../utils/storage';
import { getExpectedHours } from '../utils/timeCalculations';

const ClockPage: React.FC = () => {
  const [currentTime, setCurrentTime] = useState<string>('');
  const [isClockedIn, setIsClockedIn] = useState<boolean>(false);
  const [currentEntryId, setCurrentEntryId] = useState<string | null>(null);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [hasActiveEntryToday, setHasActiveEntryToday] = useState<boolean>(false);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }, 1000);

    const checkCurrentStatus = () => {
      const today = new Date().toISOString().split('T')[0];
      const entries = loadEntries();
      const todayEntry = entries.find(entry => entry.date === today);
      
      // Vérifier d'abord s'il y a un pointage abandonné à reprendre
      const abandonedEntryId = localStorage.getItem('abandonedEntryId');
      if (abandonedEntryId) {
        const abandonedEntry = entries.find(entry => entry.id === abandonedEntryId);
        if (abandonedEntry && abandonedEntry.date === today) {
          setIsClockedIn(true);
          setCurrentEntryId(abandonedEntry.id);
          setIsPaused(!!abandonedEntry.pauseStartTime && !abandonedEntry.pauseEndTime);
          localStorage.removeItem('abandonedEntryId'); // Nettoyer après récupération
          return;
        }
      }
      
      // Vérifie s'il y a une entrée aujourd'hui sans sortie
      const hasActiveEntry = !!(todayEntry && todayEntry.entryTime && !todayEntry.exitTime);
      setHasActiveEntryToday(hasActiveEntry);
      
      if (hasActiveEntry) {
        setIsClockedIn(true);
        setCurrentEntryId(todayEntry!.id);
        setIsPaused(!!todayEntry!.pauseStartTime && !todayEntry!.pauseEndTime);
      } else {
        setIsClockedIn(false);
        setCurrentEntryId(null);
        setIsPaused(false);
      }
    };

    checkCurrentStatus();
    return () => clearInterval(timer);
  }, []);

  const handleResumeDay = () => {
    // Cette fonction permet de reprendre un pointage existant
    // Elle réactive l'état pour qu'on puisse continuer la journée
    const today = new Date().toISOString().split('T')[0];
    const entries = loadEntries();
    const todayEntry = entries.find(entry => entry.date === today);
    
    if (todayEntry && todayEntry.entryTime && !todayEntry.exitTime) {
      setIsClockedIn(true);
      setCurrentEntryId(todayEntry.id);
      setIsPaused(!!todayEntry.pauseStartTime && !todayEntry.pauseEndTime);
      console.log('Reprise du pointage du jour');
    }
  };

  const handlePauseToggle = () => {
    const now = new Date();
    const timeString = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    
    if (currentEntryId) {
      const entries = loadEntries();
      const entry = entries.find(e => e.id === currentEntryId);
      if (entry) {
        if (isPaused) {
          // Fin de pause
          entry.pauseEndTime = timeString;
          setIsPaused(false);
        } else {
          // Début de pause
          entry.pauseStartTime = timeString;
          setIsPaused(true);
        }
        updateEntry(entry);
      }
    }
  };

  const handleClockToggle = () => {
    const now = new Date();
    const timeString = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    const dateString = now.toISOString().split('T')[0];

    if (isClockedIn && currentEntryId) {
      const entries = loadEntries();
      const entry = entries.find(e => e.id === currentEntryId);
      if (entry) {
        entry.exitTime = timeString;
        updateEntry(entry);
      }
      setIsClockedIn(false);
      setCurrentEntryId(null);
    } else {
      const newEntry: TimeEntry = {
        id: Date.now().toString(),
        date: dateString,
        entryTime: timeString,
        expectedHours: getExpectedHours(now)
      };
      addEntry(newEntry);
      setIsClockedIn(true);
      setCurrentEntryId(newEntry.id);
    }
  };

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="neon-card rounded-xl p-8">
          <h1 className="text-3xl font-bold text-center neon-text text-purple-300 mb-8">
            Badgeuse
          </h1>
          
          <ClockButton
            isClockedIn={isClockedIn}
            isPaused={isPaused}
            currentTime={currentTime}
            onClockToggle={handleClockToggle}
            onPauseToggle={handlePauseToggle}
          />
        </div>
      </div>
    </div>
  );
};

export default ClockPage;
