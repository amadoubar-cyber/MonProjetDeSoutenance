import React, { useState, useEffect } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday, addMonths, subMonths } from 'date-fns';
import { fr } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Calendar, Clock, MapPin, Trash2, RefreshCw, Flag } from 'lucide-react';
import api from '../services/api';
import useNotification from '../hooks/useNotification';
import Notification from '../components/Notification';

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
  
  // Hook pour les notifications
  const { notification, showSuccess, showError, hideNotification } = useNotification();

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

  // Recharger les plannings toutes les 30 secondes pour voir les nouveaux plannings
  useEffect(() => {
    const interval = setInterval(() => {
      loadSchedules();
    }, 30000); // 30 secondes

    return () => clearInterval(interval);
  }, []);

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
        showSuccess('Signalement envoyé avec succès !');
        setShowReportModal(false);
        setSelectedSchedule(null);
        setReportData({ issue: '', description: '' });
      } else {
        showError('Erreur lors de l\'envoi du signalement');
      }
    } catch (error) {
      console.error('Erreur:', error);
      showError('Erreur lors de l\'envoi du signalement');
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Composant de notification */}
      <Notification
        type={notification.type}
        message={notification.message}
        isVisible={notification.isVisible}
        onClose={hideNotification}
        duration={notification.duration}
      />
      
      {/* Header amélioré */}
      <div className="bg-white shadow-xl border border-gray-200 rounded-b-3xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-green-500 rounded-2xl flex items-center justify-center mr-4 shadow-lg">
                  <Calendar className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                    Calendrier de Collecte
                    <span className="ml-3 px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">
                      En temps réel
                    </span>
                  </h1>
                  <p className="mt-2 text-lg text-gray-600">
                    Consultez les dates et horaires de collecte des déchets
                  </p>
                </div>
              </div>
              
              {/* Statistiques rapides */}
              <div className="hidden lg:flex space-x-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{schedules.length}</div>
                  <div className="text-sm text-gray-500">Collectes</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {schedules.filter(s => s.status === 'completed').length}
                  </div>
                  <div className="text-sm text-gray-500">Terminées</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600">
                    {schedules.filter(s => s.status === 'scheduled').length}
                  </div>
                  <div className="text-sm text-gray-500">Programmées</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Navigation et contrôles avec contour amélioré */}
        <div className="relative bg-white rounded-2xl shadow-xl border border-gray-200 p-6 mb-6 group hover:shadow-2xl transition-all duration-300">
          {/* Contour décoratif pour la navigation */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-green-500/5 to-blue-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          
          {/* Bordure animée pour la navigation */}
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500 via-green-500 to-blue-500 p-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="w-full h-full bg-white rounded-2xl"></div>
          </div>
          
          {/* Contenu de la navigation */}
          <div className="relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0">
            {/* Navigation du mois */}
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigateMonth('prev')}
                className="p-3 hover:bg-blue-50 rounded-xl transition-all duration-200 border border-gray-200 hover:border-blue-300 hover:shadow-md group"
              >
                <ChevronLeft className="h-5 w-5 text-gray-600 group-hover:text-blue-600" />
              </button>
              
              <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-900 bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
                  {getMonthName(currentDate)}
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  {schedules.length} collecte{schedules.length > 1 ? 's' : ''} programmée{schedules.length > 1 ? 's' : ''}
                </p>
              </div>
              
              <button
                onClick={() => navigateMonth('next')}
                className="p-3 hover:bg-blue-50 rounded-xl transition-all duration-200 border border-gray-200 hover:border-blue-300 hover:shadow-md group"
              >
                <ChevronRight className="h-5 w-5 text-gray-600 group-hover:text-blue-600" />
              </button>
            </div>
            
            {/* Boutons d'action */}
            <div className="flex items-center space-x-3">
              <button
                onClick={goToToday}
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl font-semibold text-sm"
              >
                Aujourd'hui
              </button>
              
              <button
                onClick={loadSchedules}
                className="p-3 hover:bg-green-50 rounded-xl transition-all duration-200 border border-gray-200 hover:border-green-300 hover:shadow-md group"
                title="Actualiser"
              >
                <RefreshCw className="h-5 w-5 text-gray-600 group-hover:text-green-600" />
              </button>
            </div>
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

        {/* Calendrier principal avec contour amélioré */}
        <div className="relative bg-white rounded-3xl shadow-2xl border-2 border-gray-200 overflow-hidden group hover:shadow-3xl transition-all duration-500">
          {/* Contour décoratif */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-green-500/10 to-blue-500/10 rounded-3xl"></div>
          
          {/* Bordure animée */}
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-blue-500 via-green-500 to-blue-500 p-0.5 group-hover:from-blue-600 group-hover:via-green-600 group-hover:to-blue-600 transition-all duration-500">
            <div className="w-full h-full bg-white rounded-3xl"></div>
          </div>
          
          {/* Contenu du calendrier */}
          <div className="relative z-10 p-8">
            {/* En-têtes des jours améliorés */}
            <div className="grid grid-cols-7 gap-2 mb-4">
              {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(day => (
                <div key={day} className="p-3 text-center text-sm font-bold text-gray-700 bg-gradient-to-r from-blue-50 to-green-50 rounded-xl border border-gray-200">
                  {day}
                </div>
              ))}
            </div>

              {/* Grille du calendrier */}
            <div className="grid grid-cols-7 gap-2">
              {getDaysInMonth().map((day, index) => {
                const isCurrentMonth = day.getMonth() === currentDate.getMonth();
                const isCurrentDay = isToday(day);
                const isSelected = selectedDate && isSameDay(day, selectedDate);
                const daySchedules = getSchedulesForDay(day);

                return (
                  <div
                    key={index}
                    className={`min-h-[80px] border-2 p-2 cursor-pointer transition-all duration-300 rounded-xl group ${
                      !isCurrentMonth 
                        ? 'bg-gray-50 text-gray-400 border-gray-200' 
                        : 'bg-white border-gray-200 hover:border-blue-300 hover:shadow-md'
                    } ${
                      isSelected 
                        ? 'bg-blue-50 border-blue-400 shadow-lg ring-2 ring-blue-200' 
                        : ''
                    } ${
                      isCurrentDay 
                        ? 'bg-gradient-to-br from-blue-100 to-green-100 border-blue-400 shadow-lg ring-2 ring-blue-300' 
                        : ''
                    }`}
                    onClick={() => {
                      setSelectedDate(day);
                      setFilter('all');
                    }}
                  >
                    {/* Numéro du jour */}
                    <div className="text-sm font-bold mb-2 flex items-center justify-between">
                      <span className={`${isCurrentDay ? 'text-blue-600' : 'text-gray-900'}`}>
                        {format(day, 'd')}
                      </span>
                      {isCurrentDay && (
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      )}
                    </div>
                    
                    {/* Événements du jour */}
                    <div className="space-y-1">
                      {daySchedules.slice(0, 2).map((schedule, idx) => {
                        const icon = getWasteTypeIcon(schedule.wasteType);
                        const isPast = new Date(schedule.date) < new Date();
                        const isCancelled = schedule.status === 'cancelled';
                        const isCompleted = schedule.status === 'completed';
                        const isInProgress = schedule.status === 'in_progress';
                        
                        return (
                          <div
                            key={idx}
                            className={`text-xs p-2 rounded-lg cursor-pointer hover:opacity-90 hover:shadow-md transition-all duration-300 border transform hover:scale-105 ${
                              isCompleted
                                ? 'bg-gradient-to-r from-green-100 to-green-200 text-green-800 border-green-300' :
                              isInProgress
                                ? 'bg-gradient-to-r from-blue-100 to-blue-200 text-blue-800 border-blue-300' :
                              isCancelled 
                                ? 'bg-gradient-to-r from-red-100 to-red-200 text-red-800 border-red-300' 
                                : `bg-gradient-to-r from-orange-100 to-orange-200 text-orange-800 border-orange-300 ${isPast ? 'opacity-60' : ''}`
                            } font-medium`}
                            title={`Zone: ${schedule.zone?.name || 'N/A'} | Type: ${schedule.wasteType} | Heure: ${schedule.timeSlot?.start || ''} - ${schedule.timeSlot?.end || ''}${isPast ? ' (Passé)' : ''}${isCancelled ? ' (Annulé)' : ''}`}
                            onClick={() => {
                              setSelectedSchedule(schedule);
                              setShowReportModal(true);
                            }}
                          >
                            <div className="flex items-center space-x-1 mb-1">
                              <MapPin className="h-3 w-3" />
                              <span className="truncate font-semibold">
                                {schedule.zone?.name || 'Zone'}
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-xs">
                              <span className="flex items-center space-x-1">
                                <span>{icon}</span>
                                <span className="font-medium">{schedule.wasteType}</span>
                              </span>
                              <span className="bg-white/60 px-2 py-0.5 rounded-full text-xs font-bold">
                                {schedule.timeSlot?.start || ''}-{schedule.timeSlot?.end || ''}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                      
                      {daySchedules.length > 2 && (
                        <div className="text-xs text-gray-600 text-center bg-gray-100 rounded-lg px-2 py-1 font-medium">
                          +{daySchedules.length - 2} autres
                        </div>
                      )}
                    </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Détails du jour sélectionné avec contour amélioré */}
            {selectedDate && (
            <div className="relative border-t-2 border-gray-200 bg-gradient-to-r from-blue-50 to-green-50 p-6 rounded-b-3xl overflow-hidden group">
              {/* Contour décoratif pour la section détails */}
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-green-500/5 to-blue-500/5"></div>
              
              {/* Bordure animée pour la section détails */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-green-500 to-blue-500 group-hover:from-blue-600 group-hover:via-green-600 group-hover:to-blue-600 transition-all duration-500"></div>
              
              {/* Contenu de la section détails */}
              <div className="relative z-10">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-6 space-y-4 lg:space-y-0">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-green-500 rounded-xl flex items-center justify-center shadow-lg">
                    <Trash2 className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">
                      Collectes du {format(selectedDate, 'dd MMMM yyyy', { locale: fr })}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {getFilteredSchedules().length} collecte{getFilteredSchedules().length > 1 ? 's' : ''} programmée{getFilteredSchedules().length > 1 ? 's' : ''}
                    </p>
                  </div>
                </div>
                
                <div className="flex flex-wrap items-center gap-3">
                  <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-xl bg-white text-gray-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none transition-all duration-200"
                  >
                    <option value="all">Tous les types</option>
                    {wasteTypes.map(type => (
                      <option key={type} value={type}>{getWasteTypeLabel(type)}</option>
                    ))}
                  </select>
                  
                  <select
                    value={zoneFilter}
                    onChange={(e) => setZoneFilter(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-xl bg-white text-gray-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none transition-all duration-200"
                  >
                    <option value="all">Toutes les zones</option>
                    {getUniqueZones().map(zone => (
                      <option key={zone} value={zone}>{zone}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-4">
                {getFilteredSchedules().map((schedule, index) => (
                  <div key={index} className="relative bg-white rounded-2xl p-6 shadow-xl border border-gray-200 hover:border-blue-400 hover:shadow-2xl transition-all duration-300 transform hover:scale-[1.02] group">
                    {/* Contour décoratif pour chaque carte */}
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-green-500/5 to-blue-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    
                    {/* Bordure animée pour chaque carte */}
                    <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500 via-green-500 to-blue-500 p-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <div className="w-full h-full bg-white rounded-2xl"></div>
                    </div>
                    
                    {/* Contenu de la carte */}
                    <div className="relative z-10">
                    {/* En-tête avec zone et statut */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-green-500 rounded-xl flex items-center justify-center shadow-lg">
                          <MapPin className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-gray-900">
                            {schedule.zone?.name || schedule.zone || 'Zone non spécifiée'}
                          </h3>
                          <p className="text-sm text-gray-600">
                            {getWasteTypeLabel(schedule.wasteType)}
                          </p>
                        </div>
                      </div>
                      <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(schedule.status)}`}>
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
                  </div>
                ))}
              </div>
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