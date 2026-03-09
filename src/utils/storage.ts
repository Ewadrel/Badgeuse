import { TimeEntry } from '../types';

const STORAGE_KEY = 'badgeuse_entries';

export const saveEntries = (entries: TimeEntry[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch (error) {
    console.error('Erreur lors de la sauvegarde des entrées:', error);
  }
};

export const loadEntries = (): TimeEntry[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Erreur lors du chargement des entrées:', error);
    return [];
  }
};

export const addEntry = (entry: TimeEntry): void => {
  const entries = loadEntries();
  entries.push(entry);
  saveEntries(entries);
};

export const updateEntry = (updatedEntry: TimeEntry): void => {
  const entries = loadEntries();
  const index = entries.findIndex(e => e.id === updatedEntry.id);
  if (index !== -1) {
    entries[index] = updatedEntry;
    saveEntries(entries);
  }
};

export const deleteEntry = (id: string): void => {
  const entries = loadEntries();
  const filtered = entries.filter(e => e.id !== id);
  saveEntries(filtered);
};
