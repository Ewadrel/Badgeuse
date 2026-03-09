import React, { useState, useEffect } from 'react';
import { TimeEntry } from '../types';
import { loadEntries, updateEntry, deleteEntry, addEntry } from '../utils/storage';
import { formatHours, calculateWorkedHours, isDayComplete } from '../utils/timeCalculations';
import { Edit2, Trash2, Plus, Save, X, RotateCcw } from 'lucide-react';

const ManagePage: React.FC = () => {
  const [entries, setEntries] = useState<TimeEntry[]>([]);
  const [editingEntry, setEditingEntry] = useState<TimeEntry | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [abandonedEntryToday, setAbandonedEntryToday] = useState<TimeEntry | null>(null);

  useEffect(() => {
    setEntries(loadEntries());
    
    // Vérifier s'il y a un pointage complet aujourd'hui (peu importe quand il a été fermé)
    const today = new Date().toISOString().split('T')[0];
    const todayEntries = loadEntries();
    const todayEntry = todayEntries.find(entry => entry.date === today);
    
    // Afficher le bouton pour n'importe quel pointage complet aujourd'hui
    if (todayEntry && todayEntry.entryTime && todayEntry.exitTime) {
      setAbandonedEntryToday(todayEntry);
    } else {
      setAbandonedEntryToday(null);
    }
  }, []);

  const handleResumeAbandonedEntry = () => {
    if (abandonedEntryToday) {
      // Rouvrir le pointage en supprimant l'heure de sortie
      const reopenedEntry = { ...abandonedEntryToday, exitTime: undefined };
      updateEntry(reopenedEntry);
      
      // Stocker l'ID du pointage pour que la page de pointage puisse le récupérer
      localStorage.setItem('abandonedEntryId', abandonedEntryToday.id);
      
      // Rediriger vers la page de pointage
      window.location.href = '/clock';
    }
  };

  const handleEdit = (entry: TimeEntry) => {
    setEditingEntry({ ...entry });
  };

  const handleSave = () => {
    if (editingEntry) {
      if (showAddForm) {
        addEntry(editingEntry);
      } else {
        updateEntry(editingEntry);
      }
      setEntries(loadEntries());
      setEditingEntry(null);
      setShowAddForm(false);
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette entrée ?')) {
      deleteEntry(id);
      setEntries(loadEntries());
    }
  };

  const handleAddNew = () => {
    const newEntry: TimeEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      entryTime: '09:00',
      exitTime: '17:00',
      pauseTime: 60,
      expectedHours: 8,
      comment: ''
    };
    setEditingEntry(newEntry);
    setShowAddForm(true);
  };

  const sortedEntries = [...entries].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="neon-card rounded-xl p-6 mb-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold neon-text text-purple-300">
              Gestion des pointages
            </h1>
            <button
              onClick={() => setShowAddForm(true)}
              className="px-4 py-2 rounded-full text-white font-medium text-sm transition-all transform hover:scale-105 active:scale-95 shadow-lg neon-button bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400"
            >
              <div className="flex items-center space-x-2">
                <Plus size={16} />
                <span>Nouveau pointage</span>
              </div>
            </button>
          </div>

          {abandonedEntryToday && (
            <div className="mb-6 p-4 bg-blue-900/30 border border-blue-500/50 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-300 font-medium">
                    🔄 Pointage du jour disponible
                  </p>
                  <p className="text-blue-200 text-sm">
                    Entrée : {abandonedEntryToday.entryTime} - Sortie : {abandonedEntryToday.exitTime}
                  </p>
                  <p className="text-blue-300 text-xs mt-1">
                    Vous pouvez rouvrir ce pointage pour continuer la journée
                  </p>
                </div>
                <button
                  onClick={handleResumeAbandonedEntry}
                  className="px-4 py-2 rounded-full text-white font-medium text-sm transition-all transform hover:scale-105 active:scale-95 shadow-lg neon-button bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500"
                >
                  <div className="flex items-center space-x-2">
                    <RotateCcw size={16} />
                    <span>Rouvrir ce pointage</span>
                  </div>
                </button>
              </div>
            </div>
          )}

          {editingEntry && (
            <div className="mb-6 p-4 neon-border rounded-lg bg-purple-900/20">
              <h3 className="text-lg font-semibold neon-text text-purple-300 mb-4">
                {showAddForm ? 'Nouveau pointage' : 'Modifier le pointage'}
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={editingEntry.date}
                    onChange={(e) => setEditingEntry({ ...editingEntry, date: e.target.value })}
                    className="w-full px-3 py-2 bg-purple-900/30 border border-purple-500/50 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-purple-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">
                    Heure d'entrée
                  </label>
                  <input
                    type="time"
                    value={editingEntry.entryTime || ''}
                    onChange={(e) => setEditingEntry({ ...editingEntry, entryTime: e.target.value })}
                    className="w-full px-3 py-2 bg-purple-900/30 border border-purple-500/50 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-purple-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">
                    Heure de sortie
                  </label>
                  <input
                    type="time"
                    value={editingEntry.exitTime || ''}
                    onChange={(e) => setEditingEntry({ ...editingEntry, exitTime: e.target.value })}
                    className="w-full px-3 py-2 bg-purple-900/30 border border-purple-500/50 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-purple-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">
                    Pause (minutes)
                  </label>
                  <input
                    type="number"
                    value={editingEntry.pauseTime || 0}
                    onChange={(e) => setEditingEntry({ ...editingEntry, pauseTime: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-purple-900/30 border border-purple-500/50 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-purple-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">
                    Commentaire
                  </label>
                  <input
                    type="text"
                    value={editingEntry.comment || ''}
                    onChange={(e) => setEditingEntry({ ...editingEntry, comment: e.target.value })}
                    placeholder="Optionnel"
                    className="w-full px-3 py-2 bg-purple-900/30 border border-purple-500/50 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-purple-100 placeholder-purple-400"
                  />
                </div>
              </div>
              
              <div className="mt-4 p-3 bg-purple-800/20 rounded-lg border border-purple-500/30">
                <p className="text-sm font-medium text-purple-300 mb-2">⏰ Pause pointée (optionnel)</p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-purple-400 mb-1">
                      Début pause
                    </label>
                    <input
                      type="time"
                      value={editingEntry.pauseStartTime || ''}
                      onChange={(e) => setEditingEntry({ ...editingEntry, pauseStartTime: e.target.value })}
                      className="w-full px-3 py-2 bg-purple-900/30 border border-purple-500/50 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-purple-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-purple-400 mb-1">
                      Fin pause
                    </label>
                    <input
                      type="time"
                      value={editingEntry.pauseEndTime || ''}
                      onChange={(e) => setEditingEntry({ ...editingEntry, pauseEndTime: e.target.value })}
                      className="w-full px-3 py-2 bg-purple-900/30 border border-purple-500/50 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-purple-100"
                    />
                  </div>
                </div>
                <p className="text-xs text-purple-400 mt-2">
                  Si vous remplissez les heures de pause, elles seront utilisées automatiquement au lieu des minutes
                </p>
              </div>
              <div className="flex space-x-2 mt-4">
                <button
                  onClick={handleSave}
                  className="neon-button flex items-center space-x-1 px-4 py-2 text-white rounded-md"
                >
                  <Save size={16} />
                  <span>Enregistrer</span>
                </button>
                <button
                  onClick={() => {
                    setEditingEntry(null);
                    setShowAddForm(false);
                  }}
                  className="flex items-center space-x-1 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
                >
                  <X size={16} />
                  <span>Annuler</span>
                </button>
              </div>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-purple-900/30">
                  <th className="text-left p-3 border-b border-purple-500/30 font-semibold text-purple-300">Date</th>
                  <th className="text-left p-3 border-b border-purple-500/30 font-semibold text-purple-300">Entrée</th>
                  <th className="text-left p-3 border-b border-purple-500/30 font-semibold text-purple-300">Sortie</th>
                  <th className="text-left p-3 border-b border-purple-500/30 font-semibold text-purple-300">Pause</th>
                  <th className="text-left p-3 border-b border-purple-500/30 font-semibold text-purple-300">Temps travaillé</th>
                  <th className="text-left p-3 border-b border-purple-500/30 font-semibold text-purple-300">Attendu</th>
                  <th className="text-left p-3 border-b border-purple-500/30 font-semibold text-purple-300">Écart</th>
                  <th className="text-left p-3 border-b border-purple-500/30 font-semibold text-purple-300">Commentaire</th>
                  <th className="text-left p-3 border-b border-purple-500/30 font-semibold text-purple-300">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sortedEntries.map((entry) => {
                  const worked = entry.entryTime && entry.exitTime 
                    ? calculateWorkedHours(entry.entryTime, entry.exitTime, entry.pauseTime, entry.pauseStartTime, entry.pauseEndTime)
                    : 0;
                  const diff = worked - entry.expectedHours;
                  
                  return (
                    <tr key={entry.id} className="border-b border-purple-500/20 hover:bg-purple-900/20">
                      <td className="p-3 text-purple-200">{new Date(entry.date).toLocaleDateString('fr-FR')}</td>
                      <td className="p-3 text-purple-200">{entry.entryTime || '-'}</td>
                      <td className="p-3 text-purple-200">{entry.exitTime || '-'}</td>
                      <td className="p-3 text-purple-200">
                    {entry.pauseStartTime && entry.pauseEndTime 
                      ? `${entry.pauseStartTime} → ${entry.pauseEndTime}`
                      : entry.pauseTime 
                        ? `${entry.pauseTime} min` 
                        : '-'}
                  </td>
                      <td className="p-3 text-purple-200">{worked > 0 ? formatHours(worked) : '-'}</td>
                      <td className="p-3 text-purple-200">{formatHours(entry.expectedHours)}</td>
                      <td className={`p-3 font-semibold ${isDayComplete(entry) && (worked - entry.expectedHours >= 0 ? 'text-green-400' : 'text-red-400')}`}>
                        {isDayComplete(entry) && worked > 0 ? (worked - entry.expectedHours >= 0 ? '+' : '') + formatHours(worked - entry.expectedHours) : '-'}
                      </td>
                      <td className="p-3 text-sm text-purple-300">{entry.comment || '-'}</td>
                      <td className="p-3">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEdit(entry)}
                            className="p-1 text-purple-400 hover:bg-purple-700/50 rounded"
                            title="Modifier"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(entry.id)}
                            className="p-1 text-red-400 hover:bg-red-900/30 rounded"
                            title="Supprimer"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            
            {entries.length === 0 && (
              <div className="text-center py-8 text-purple-400">
                Aucun pointage enregistré
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManagePage;
