import React, { useState, useEffect } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday, addMonths, subMonths } from 'date-fns';
import { fr } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Calendar, Clock, MapPin, Trash2, RefreshCw, Flag } from 'lucide-react';
import api from '../services/api';

const CollectionCalendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(null);
  const [filter, setFilter] = useState('all');
  const [zoneFilter, setZoneFilter] = useState('all');
  const [showReportModal, setShowReportModal] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [reportData, setReportData] = useState({ issue: '', description: '' });

  // Fonction pour obtenir le label du type de déchet
  const getWasteTypeLabel = (wasteType) => {
    const wasteTypeLabels = {
      'Ordures ménagères': 'Ordures ménagères',
      'Recyclage': 'Recyclage',
      'Verre': 'Verre',
      'Déchets verts': 'Déchets verts',
      'organic': 'Déchets organiques',
      'recyclable': 'Recyclage',
      'glass': 'Verre',
      'general': 'Ordures ménagères'
    };
    return wasteTypeLabels[wasteType] || wasteType || 'Non spécifié';
  };

  useEffect(() => {
    loadSchedules();
  }, [currentDate]);

  const loadSchedules = async () => {
    try {
      setLoading(true);
      
      // Utiliser le service API configuré
      const response = await api.get('/collection-schedule');
      const data = response.data;
      
      // console.log('📊 Données reçues dans CollectionCalendar:', data);
      
      if (data.schedules && Array.isArray(data.schedules)) {
        setSchedules(data.schedules);
        // console.log('✅ Plannings chargés:', data.schedules.length);
      } else {
        // console.log('⚠️ Pas de plannings trouvés');
        setSchedules([]);
      }
    } catch (error) {
      console.error('❌ Erreur lors du chargement des plannings:', error);
      setSchedules([]);
    } finally {
      setLoading(false);
    }
  };

  const navigateMonth = (direction) => {
    setCurrentDate(prev => direction === 'prev' ? subMonths(prev, 1) : addMonths(prev, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
    setSelectedDate(new Date());
  };

  const getDaysInMonth = () => {
    const start = startOfMonth(currentDate);
    const end = endOfMonth(currentDate);
    const days = eachDayOfInterval({ start, end });
    
    // Ajouter les jours du mois précédent pour compléter la première semaine
    const firstDay = start.getDay();
    const prevMonthDays = [];
    for (let i = firstDay - 1; i >= 0; i--) {
      const prevDay = new Date(start);
      prevDay.setDate(prevDay.getDate() - (i + 1));
      prevMonthDays.push(prevDay);
    }
    
    // Ajouter les jours du mois suivant pour compléter la dernière semaine
    const lastDay = end.getDay();
    const nextMonthDays = [];
    for (let i = 1; i <= (6 - lastDay); i++) {
      const nextDay = new Date(end);
      nextDay.setDate(nextDay.getDate() + i);
      nextMonthDays.push(nextDay);
    }
    
    return [...prevMonthDays, ...days, ...nextMonthDays];
  };

  const getMonthName = (date) => {
    return format(date, 'MMMM yyyy', { locale: fr });
  };


  const getSchedulesForDay = (day) => {
    return schedules.filter(schedule => {
      const scheduleDate = new Date(schedule.date);
      return isSameDay(scheduleDate, day);
    });
  };

  const getFilteredSchedules = () => {
    if (!selectedDate) return [];
    
    let daySchedules = getSchedulesForDay(selectedDate);
    
    if (filter !== 'all') {
      daySchedules = daySchedules.filter(schedule => schedule.wasteType === filter);
    }
    
    if (zoneFilter !== 'all') {
      daySchedules = daySchedules.filter(schedule => 
        (schedule.zone?.name || 'Zone non spécifiée') === zoneFilter
      );
    }
    
    return daySchedules;
  };

  const getUniqueZones = () => {
    const zones = schedules.map(schedule => schedule.zone?.name || 'Zone non spécifiée');
    return [...new Set(zones)].sort();
  };

  const getStatusColor = (status) => {
    const colors = {
      'scheduled': 'bg-blue-100 text-blue-800',
      'in_progress': 'bg-yellow-100 text-yellow-800',
      'completed': 'bg-green-100 text-green-800',
      'cancelled': 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusText = (status) => {
    const texts = {
      'scheduled': 'Programmé',
      'in_progress': 'En cours',
      'completed': 'Terminé',
      'cancelled': 'Annulé'
    };
    return texts[status] || status;
  };

  const getWasteTypeIcon = (wasteType) => {
    const icons = {
      'Ordures ménagères': '🗑️',
      'Recyclage': '♻️',
      'Verre': '🍾',
      'Déchets verts': '🌿',
      'organic': '🌿',
      'recyclable': '♻️',
      'glass': '🍾',
      'general': '🗑️'
    };
    return icons[wasteType] || '🗑️';
  };


  const handleSubmitReport = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/reports', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...reportData,
          scheduleId: selectedSchedule?._id,
          location: selectedSchedule?.zone?.name || selectedSchedule?.zone || 'N/A',
          wasteType: selectedSchedule?.wasteType || 'N/A'
        })
      });

      if (response.ok) {
      alert('Signalement envoyé avec succès !');
      setShowReportModal(false);
        setSelectedSchedule(null);
      setReportData({ issue: '', description: '' });
      } else {
        alert('Erreur lors de l\'envoi du signalement');
      }
    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur lors de l\'envoi du signalement');
    }
  };

  const wasteTypes = [...new Set(schedules.map(s => s.wasteType))];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement des plannings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-lg border-2 border-gray-300">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-4 border-b-2 border-gray-200">
            <h1 className="text-lg font-bold text-gray-800 flex items-center">
              <div className="w-8 h-8 bg-gray-200 rounded-lg flex items-center justify-center mr-3">
                <Calendar className="w-5 h-5 text-gray-600" />
              </div>
              Calendrier de Collecte
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              Consultez les dates et horaires de collecte des déchets
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        {/* Navigation et contrôles */}
        <div className="bg-white rounded-lg shadow-md border-2 border-gray-300 p-4 mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
                <button
                onClick={() => navigateMonth('prev')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors border border-gray-300"
                >
                <ChevronLeft className="h-4 w-4 text-gray-600" />
                </button>
              <h2 className="text-sm font-semibold text-gray-800 bg-gray-100 px-3 py-1 rounded-lg">
                {getMonthName(currentDate)}
              </h2>
                <button
                onClick={() => navigateMonth('next')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors border border-gray-300"
                >
                <ChevronRight className="h-4 w-4 text-gray-600" />
                </button>
              </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={goToToday}
                className="px-3 py-1 text-xs bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-all shadow-sm"
              >
                Aujourd'hui
              </button>
                <button
                  onClick={loadSchedules}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors border border-gray-300"
                title="Actualiser"
                >
                <RefreshCw className="h-4 w-4 text-gray-600" />
                </button>
              </div>
                </div>
                    </div>

        {/* Filtres compacts */}
        {selectedDate && (
          <div className="bg-gray-100 rounded-lg shadow-md border-2 border-gray-300 p-3 mb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-gray-500 rounded-lg flex items-center justify-center">
                  <Calendar className="h-3 w-3 text-white" />
                </div>
                <span className="text-xs font-semibold text-gray-800 bg-white px-2 py-1 rounded-lg">
                  {format(selectedDate, 'dd MMMM yyyy', { locale: fr })}
                </span>
                <span className="text-xs text-gray-600 bg-gray-200 px-2 py-1 rounded-lg">
                  {getFilteredSchedules().length} collecte(s) trouvée(s)
                </span>
              </div>
              </div>
          </div>
        )}

        {/* Calendrier principal */}
        <div className="bg-white rounded-lg shadow-lg border-2 border-gray-300 overflow-hidden">
          <div className="p-4">
              {/* En-têtes des jours */}
            <div className="grid grid-cols-7 gap-1 mb-2">
              {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(day => (
                <div key={day} className="p-2 text-center text-xs font-semibold text-gray-800 bg-gray-200 rounded-lg">
                    {day}
                  </div>
                ))}
              </div>

              {/* Grille du calendrier */}
            <div className="grid grid-cols-7 gap-1">
              {getDaysInMonth().map((day, index) => {
                  const isCurrentMonth = day.getMonth() === currentDate.getMonth();
                const isCurrentDay = isToday(day);
                  const isSelected = selectedDate && isSameDay(day, selectedDate);
                const daySchedules = getSchedulesForDay(day);

                  return (
                    <div
                      key={index}
                    className={`min-h-[60px] border-2 border-gray-300 p-1 cursor-pointer hover:bg-gray-50 transition-all duration-200 rounded-lg ${
                      !isCurrentMonth ? 'bg-gray-100 text-gray-400' : 'bg-white'
                    } ${isSelected ? 'bg-gray-200 border-gray-400 shadow-md' : ''} ${isCurrentDay ? 'ring-2 ring-gray-400 bg-gray-100 border-gray-400' : ''}`}
                      onClick={() => {
                        setSelectedDate(day);
                        setFilter('all');
                      }}
                    >
                    <div className="text-xs font-medium mb-1">
                        {format(day, 'd')}
                      </div>
                      
                    <div className="space-y-0.5">
                      {daySchedules.slice(0, 1).map((schedule, idx) => {
                          const icon = getWasteTypeIcon(schedule.wasteType);
                          const isPast = new Date(schedule.date) < new Date();
                          const isCancelled = schedule.status === 'cancelled';
                        
                          return (
                            <div
                              key={idx}
                            className={`text-xs p-1 rounded border ${
                              isCancelled 
                                ? 'bg-orange-100 text-orange-800 border-orange-300' 
                                : `bg-blue-100 text-blue-800 border-blue-300 ${isPast ? 'opacity-60' : ''}`
                            } font-medium`}
                              title={`Zone: ${schedule.zone?.name || 'N/A'} | Type: ${schedule.wasteType} | Heure: ${schedule.timeSlot?.start || ''} - ${schedule.timeSlot?.end || ''}${isPast ? ' (Passé)' : ''}${isCancelled ? ' (Annulé)' : ''}`}
                            >
                              <div className="flex items-center space-x-1">
                                <MapPin className="h-2 w-2" />
                                <span className="truncate">
                                  {schedule.zone?.name || 'Zone'}
                                </span>
                              </div>
                              <div className="flex items-center space-x-1 text-xs">
                                <span>{icon}</span>
                                <span>{schedule.timeSlot?.start || ''}-{schedule.timeSlot?.end || ''}</span>
                              </div>
                            </div>
                          );
                        })}
                      
                      {daySchedules.length > 1 && (
                        <div className="text-xs text-gray-500 text-center">
                          +{daySchedules.length - 1}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Détails du jour sélectionné */}
            {selectedDate && (
            <div className="border-t-2 border-gray-300 bg-gray-100 p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 bg-gray-500 rounded-lg flex items-center justify-center">
                    <Trash2 className="h-3 w-3 text-white" />
                  </div>
                  <h3 className="text-xs font-semibold text-gray-800">
                  Collectes du {format(selectedDate, 'dd MMMM yyyy', { locale: fr })}
                  </h3>
                </div>
                <div className="flex space-x-2">
                  <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="text-xs border border-gray-300 rounded px-2 py-1 bg-white text-gray-700 focus:border-gray-500 focus:outline-none"
                  >
                    <option value="all">Tous les types</option>
                    {wasteTypes.map(type => (
                      <option key={type} value={type}>{getWasteTypeLabel(type)}</option>
                    ))}
                  </select>
                  
                  <select
                    value={zoneFilter}
                    onChange={(e) => setZoneFilter(e.target.value)}
                    className="text-xs border border-gray-300 rounded px-2 py-1 bg-white text-gray-700 focus:border-gray-500 focus:outline-none"
                  >
                    <option value="all">Toutes les zones</option>
                    {getUniqueZones().map(zone => (
                      <option key={zone} value={zone}>{zone}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                {getFilteredSchedules().map((schedule, index) => (
                  <div key={index} className="bg-white rounded-lg p-4 shadow-md border-2 border-gray-300 hover:border-blue-400 transition-all duration-200">
                    {/* En-tête avec zone et statut */}
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                        <MapPin className="h-4 w-4 text-blue-600" />
                        <h3 className="text-sm font-bold text-blue-800">
                          {schedule.zone?.name || schedule.zone || 'Zone non spécifiée'}
                              </h3>
                            </div>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(schedule.status)}`}>
                                  {getStatusText(schedule.status)}
                                </span>
                      </div>
                      
                    {/* Détails du planning */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-gray-500 rounded-lg flex items-center justify-center">
                          <span className="text-sm">{getWasteTypeIcon(schedule.wasteType)}</span>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-gray-800">
                            {getWasteTypeLabel(schedule.wasteType)}
                          </p>
                          <p className="text-xs text-gray-600">
                            Type de déchet
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Clock className="h-4 w-4 text-gray-600" />
                        <div>
                          <p className="text-xs font-medium text-gray-800">
                            {schedule.timeSlot?.start || ''} - {schedule.timeSlot?.end || ''}
                          </p>
                          <p className="text-xs text-gray-600">
                            Heure de collecte
                          </p>
                        </div>
                              </div>
                            </div>
                            
                    {/* Bouton de signalement pour les citoyens */}
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      {(schedule.status === 'scheduled' && new Date(schedule.date) >= new Date()) || schedule.status === 'cancelled' ? (
                        <div className="flex items-center">
                          <button
                            onClick={() => {
                              setSelectedSchedule(schedule);
                              setShowReportModal(true);
                            }}
                            className={`text-xs px-2 py-1 rounded transition-colors flex items-center ${
                              schedule.status === 'cancelled' 
                                ? 'bg-orange-100 text-orange-700 hover:bg-orange-200' 
                                : 'bg-red-100 text-red-700 hover:bg-red-200'
                            }`}
                          >
                            <Flag className="h-3 w-3 mr-1" />
                            {schedule.status === 'cancelled' ? 'Signaler l\'annulation' : 'Signaler un problème'}
                          </button>
                        </div>
                      ) : schedule.status === 'scheduled' && new Date(schedule.date) < new Date() ? (
                        <div className="flex items-center">
                          <span className="text-xs text-gray-500 italic">
                            Planning passé
                          </span>
                        </div>
                      ) : null}
                    </div>
                  </div>
                    ))}
                  </div>
              </div>
            )}
      </div>

      {/* Modal de signalement */}
      {showReportModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-1/2 shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">
                Signaler un problème
              </h3>
              <button
                onClick={() => {
                  setShowReportModal(false);
                  setSelectedSchedule(null);
                  setReportData({ issue: '', description: '' });
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            {selectedSchedule && (
              <div className="mb-4 p-3 bg-gray-50 rounded-md">
                <p className="text-sm text-gray-600">
                  <strong>Planning concerné :</strong> {selectedSchedule.zone?.name} - {getWasteTypeLabel(selectedSchedule.wasteType)}
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Date :</strong> {new Date(selectedSchedule.date).toLocaleDateString('fr-FR')}
                </p>
              </div>
            )}

            <form onSubmit={(e) => { e.preventDefault(); handleSubmitReport(); }} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Type de problème *
                </label>
                <select
                  value={reportData.issue}
                  onChange={(e) => setReportData({ ...reportData, issue: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Sélectionner un type de problème</option>
                  <option value="not_passed">Le camion n'est pas passé</option>
                  <option value="late">Le camion est en retard</option>
                  <option value="incomplete">Collecte incomplète</option>
                  <option value="damage">Dommage causé</option>
                  <option value="other">Autre problème</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description du problème *
                </label>
                <textarea
                  value={reportData.description}
                  onChange={(e) => setReportData({ ...reportData, description: e.target.value })}
                  required
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Décrivez le problème observé..."
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowReportModal(false);
                    setSelectedSchedule(null);
                    setReportData({ issue: '', description: '' });
                  }}
                  className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 flex items-center"
                >
                  <Flag className="h-4 w-4 mr-2" />
                  Envoyer le signalement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default CollectionCalendar;