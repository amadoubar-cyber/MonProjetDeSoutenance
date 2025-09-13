import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Edit, Trash2, Calendar, X, ChevronLeft, ChevronRight, Grid, List } from 'lucide-react';
import api from '../services/api';
import useNotification from '../hooks/useNotification';
import Notification from '../components/Notification';

const AdminPlanning = () => {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [scheduleToDelete, setScheduleToDelete] = useState(null);
  const [editingSchedule, setEditingSchedule] = useState(null);
  const [viewMode, setViewMode] = useState('calendar'); // 'calendar' ou 'list'
  const [currentDate, setCurrentDate] = useState(new Date());
  const [formData, setFormData] = useState({
    zone: '',
    date: '',
    timeSlot: { start: '', end: '' },
    wasteType: 'general',
    status: 'scheduled'
  });
  const { notification, showSuccess, showError, hideNotification } = useNotification();

  const loadSchedules = useCallback(async () => {
    try {
      const response = await api.get('/collection-schedule');
      setSchedules(response.data.schedules);
    } catch (error) {
      console.error('Erreur lors du chargement des plannings:', error);
      showError('Erreur lors du chargement des plannings');
    } finally {
      setLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    loadSchedules();
  }, [loadSchedules]);


  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingSchedule) {
        await api.put(`/collection-schedule/${editingSchedule._id}`, formData);
        showSuccess('Planning modifié avec succès');
      } else {
        await api.post('/collection-schedule', formData);
        showSuccess('Planning créé avec succès');
      }
      setShowModal(false);
      setEditingSchedule(null);
      setFormData({
        zone: '',
        date: '',
        timeSlot: { start: '', end: '' },
        wasteType: 'general',
        status: 'scheduled'
      });
      loadSchedules();
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
      showError('Erreur lors de la sauvegarde du planning');
    }
  };


  const handleEdit = (schedule) => {
    setEditingSchedule(schedule);
    setFormData({
      zone: schedule.zone?.name || schedule.zone || '',
      date: schedule.date ? new Date(schedule.date).toISOString().split('T')[0] : '',
      timeSlot: schedule.timeSlot || { start: '', end: '' },
      wasteType: schedule.wasteType || 'general',
      status: schedule.status || 'scheduled'
    });
    setShowModal(true);
  };

  const handleDelete = (id) => {
    const schedule = schedules.find(schedule => schedule._id === id);
    setScheduleToDelete(schedule);
    setShowDeleteModal(true);
  };

  const handleCancel = async (schedule) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/collection-schedule/${schedule._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...schedule,
          status: 'cancelled'
        })
      });

      if (response.ok) {
        // Mettre à jour la liste locale
        setSchedules(schedules.map(s => 
          s._id === schedule._id 
            ? { ...s, status: 'cancelled' }
            : s
        ));
      } else {
        console.error('Erreur lors de l\'annulation du planning');
      }
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  const handleReactivate = async (schedule) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/collection-schedule/${schedule._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...schedule,
          status: 'scheduled'
        })
      });

      if (response.ok) {
        // Mettre à jour la liste locale
        setSchedules(schedules.map(s => 
          s._id === schedule._id 
            ? { ...s, status: 'scheduled' }
            : s
        ));
      } else {
        console.error('Erreur lors de la réactivation du planning');
      }
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  const handleStatusChange = async (schedule, newStatus) => {
    try {
      // Mise à jour optimiste de l'interface
      setSchedules(schedules.map(s => 
        s._id === schedule._id 
          ? { ...s, status: newStatus }
          : s
      ));

      const token = localStorage.getItem('token');
      const response = await fetch(`/api/collection-schedule/${schedule._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...schedule,
          status: newStatus
        })
      });

      if (response.ok) {
        // Recharger les données depuis le serveur
        loadSchedules();
        
        // Afficher une notification
        const statusLabels = {
          'scheduled': 'Programmé',
          'in_progress': 'En cours',
          'completed': 'Terminé',
          'cancelled': 'Annulé'
        };
        
        console.log(`✅ Planning ${schedule.zone?.name || schedule.zone} marqué comme "${statusLabels[newStatus]}"`);
      } else {
        const errorData = await response.json();
        console.error('❌ Erreur lors du changement de statut:', errorData.message);
      }
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  const confirmDelete = async () => {
    if (scheduleToDelete) {
      try {
        await api.delete(`/collection-schedule/${scheduleToDelete._id}`);
        showSuccess(`Planning "${scheduleToDelete.zone?.name || scheduleToDelete.zone}" supprimé avec succès`);
        loadSchedules();
        setShowDeleteModal(false);
        setScheduleToDelete(null);
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
        showError('Erreur lors de la suppression du planning');
      }
    }
  };

  const getWasteTypeLabel = (type) => {
    const labels = {
      general: 'Ordures ménagères',
      recyclable: 'Recyclage',
      organic: 'Organique',
      hazardous: 'Dangereux'
    };
    return labels[type] || type;
  };

  const getStatusColor = (status) => {
    const colors = {
      scheduled: 'bg-blue-100 text-blue-800',
      in_progress: 'bg-yellow-100 text-yellow-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
      delayed: 'bg-orange-100 text-orange-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  // Fonctions pour le calendrier
  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    const days = [];
    
    // Jours du mois précédent
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      const prevMonth = new Date(year, month - 1, 0);
      days.push({
        date: prevMonth.getDate() - i,
        isCurrentMonth: false,
        isToday: false,
        schedules: []
      });
    }
    
    // Jours du mois actuel
    for (let day = 1; day <= daysInMonth; day++) {
      const currentDate = new Date(year, month, day);
      const isToday = currentDate.toDateString() === new Date().toDateString();
      const daySchedules = schedules.filter(schedule => {
        const scheduleDate = new Date(schedule.date);
        return scheduleDate.getDate() === day && 
               scheduleDate.getMonth() === month && 
               scheduleDate.getFullYear() === year;
      });
      
      days.push({
        date: day,
        isCurrentMonth: true,
        isToday,
        schedules: daySchedules
      });
    }
    
    // Jours du mois suivant pour compléter la grille
    const remainingDays = 42 - days.length;
    for (let day = 1; day <= remainingDays; day++) {
      days.push({
        date: day,
        isCurrentMonth: false,
        isToday: false,
        schedules: []
      });
    }
    
    return days;
  };

  const navigateMonth = (direction) => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + direction);
      return newDate;
    });
  };

  const getMonthName = (date) => {
    return date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  };

  const getDayName = (dayIndex) => {
    const days = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
    return days[dayIndex];
  };

  const getStatusLabel = (status) => {
    const labels = {
      scheduled: 'Programmé',
      in_progress: 'En cours',
      completed: 'Terminé',
      cancelled: 'Annulé',
      delayed: 'Retardé'
    };
    return labels[status] || status;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-primary-50 via-secondary-50 to-gray-50 min-h-screen">
      <div className="bg-gradient-to-r from-primary-600 via-primary-700 to-secondary-600 shadow-lg border-b-2 border-primary-500">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-4">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-xl font-bold text-white flex items-center drop-shadow-lg">
                  <div className="bg-white/20 backdrop-blur-sm p-2 rounded-lg mr-3 shadow-md">
                    <Calendar className="h-5 w-5 text-white" />
                  </div>
                  Gestion des Plannings
                </h1>
                <p className="mt-1 text-primary-100 text-sm font-medium">
                  Créez et gérez les plannings de collecte des déchets
                </p>
              </div>
              <div className="flex items-center space-x-3">
                {/* Boutons de vue */}
                <div className="flex bg-white/20 backdrop-blur-sm rounded-lg p-1 shadow-md">
                  <button
                    onClick={() => setViewMode('calendar')}
                    className={`p-2 rounded-md transition-all duration-300 ${
                      viewMode === 'calendar' 
                        ? 'bg-white text-primary-700 shadow-md transform scale-105' 
                        : 'text-white hover:text-primary-200 hover:bg-white/10'
                    }`}
                    title="Vue calendrier"
                  >
                    <Grid className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 rounded-md transition-all duration-300 ${
                      viewMode === 'list' 
                        ? 'bg-white text-primary-700 shadow-md transform scale-105' 
                        : 'text-white hover:text-primary-200 hover:bg-white/10'
                    }`}
                    title="Vue liste"
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>
                
              <button
                onClick={() => setShowModal(true)}
                  className="bg-gradient-to-r from-primary-500 to-secondary-500 text-white px-4 py-2 rounded-lg hover:from-primary-600 hover:to-secondary-600 flex items-center shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 font-semibold text-sm"
              >
                  <Plus className="h-4 w-4 mr-2" />
                Nouveau Planning
              </button>
            </div>
          </div>
        </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        {viewMode === 'calendar' ? (
          // Vue Calendrier
          <div className="bg-white shadow-lg rounded-xl overflow-hidden border-2 border-primary-200">
            {/* En-tête du calendrier */}
            <div className="bg-gradient-to-r from-primary-500 via-primary-600 to-secondary-500 px-4 py-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-white flex items-center">
                  <Calendar className="h-5 w-5 mr-2" />
                  {getMonthName(currentDate)}
                </h2>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => navigateMonth(-1)}
                    className="p-2 text-white hover:bg-white/20 rounded-lg transition-all duration-300 hover:scale-110 shadow-md"
                    title="Mois précédent"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setCurrentDate(new Date())}
                    className="px-4 py-2 text-white hover:bg-white/20 rounded-lg transition-all duration-300 hover:scale-105 font-semibold shadow-md bg-white/10 backdrop-blur-sm text-sm"
                  >
                    Aujourd'hui
                  </button>
                  <button
                    onClick={() => navigateMonth(1)}
                    className="p-2 text-white hover:bg-white/20 rounded-lg transition-all duration-300 hover:scale-110 shadow-md"
                    title="Mois suivant"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Légende */}
            <div className="px-4 py-2 bg-gradient-to-r from-primary-50 to-secondary-50 border-b border-primary-200">
              <div className="flex items-center justify-center space-x-4 text-xs font-medium">
                <div className="flex items-center space-x-1 bg-white px-2 py-1 rounded-md shadow-sm border border-primary-200">
                  <div className="w-2 h-2 bg-secondary-500 rounded-full"></div>
                  <span className="text-primary-700 font-semibold">Programmé</span>
                </div>
                <div className="flex items-center space-x-1 bg-white px-2 py-1 rounded-md shadow-sm border border-primary-200">
                  <div className="w-2 h-2 bg-accent-500 rounded-full"></div>
                  <span className="text-primary-700 font-semibold">En cours</span>
                </div>
                <div className="flex items-center space-x-1 bg-white px-2 py-1 rounded-md shadow-sm border border-primary-200">
                  <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
                  <span className="text-primary-700 font-semibold">Terminé</span>
                </div>
                <div className="flex items-center space-x-1 bg-white px-2 py-1 rounded-md shadow-sm border border-primary-200">
                  <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                  <span className="text-primary-700 font-semibold">Annulé</span>
                </div>
              </div>
            </div>

            {/* Grille du calendrier */}
            <div className="p-4">
              {/* En-têtes des jours */}
              <div className="grid grid-cols-7 gap-1 mb-2">
                {Array.from({ length: 7 }, (_, i) => (
                  <div key={i} className="text-center text-xs font-bold text-primary-700 py-2 bg-gradient-to-r from-primary-100 to-secondary-100 rounded-md shadow-sm border border-primary-200">
                    {getDayName(i)}
                  </div>
                ))}
              </div>

              {/* Jours du calendrier */}
              <div className="grid grid-cols-7 gap-1">
                {getDaysInMonth(currentDate).map((day, index) => (
                  <div
                    key={index}
                    className={`min-h-[70px] p-2 border rounded-lg transition-all duration-300 hover:shadow-md ${
                      day.isCurrentMonth 
                        ? 'bg-white hover:bg-primary-50 border-primary-200 hover:border-primary-300' 
                        : 'bg-gray-50 text-gray-400 border-gray-200'
                    } ${day.isToday ? 'ring-1 ring-primary-500 bg-primary-50 border-primary-400 shadow-md' : ''}`}
                  >
                    <div className={`text-xs font-bold mb-1 ${
                      day.isCurrentMonth ? 'text-gray-900' : 'text-gray-400'
                    } ${day.isToday ? 'text-primary-600' : ''}`}>
                      {day.date}
      </div>

                    {/* Collectes du jour */}
                    <div className="space-y-0.5">
                      {day.schedules.slice(0, 1).map((schedule, idx) => (
                        <div
                          key={idx}
                          className={`text-xs p-1 rounded-md cursor-pointer hover:opacity-90 hover:shadow-md transition-all duration-300 border transform hover:scale-105 ${
                            schedule.status === 'completed' ? 'bg-gradient-to-r from-primary-100 to-primary-200 text-primary-800 border-primary-300' :
                            schedule.status === 'in_progress' ? 'bg-gradient-to-r from-accent-100 to-accent-200 text-accent-800 border-accent-300' :
                            schedule.status === 'cancelled' ? 'bg-gradient-to-r from-red-100 to-red-200 text-red-800 border-red-300' :
                            'bg-gradient-to-r from-secondary-100 to-secondary-200 text-secondary-800 border-secondary-300'
                          }`}
                          onClick={() => handleEdit(schedule)}
                          title={`Cliquer pour modifier - ${schedule.zone?.name || schedule.zone} - ${schedule.timeSlot.start}-${schedule.timeSlot.end}`}
                        >
                          <div className="font-bold truncate text-xs flex items-center justify-between">
                            <span className="flex items-center">
                              <span className="ml-1">{schedule.zone?.name || schedule.zone}</span>
                            </span>
                            <span className="text-xs opacity-70 hover:opacity-100">✏️</span>
                          </div>
                          <div className="text-xs font-bold bg-white/50 px-1 py-0.5 rounded-full text-center">
                            {schedule.timeSlot.start}-{schedule.timeSlot.end}
                          </div>
                        </div>
                      ))}
                      {day.schedules.length > 1 && (
                        <div className="text-xs text-primary-600 text-center font-bold bg-primary-100 px-1 py-0.5 rounded-full">
                          +{day.schedules.length - 1}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          // Vue Liste
          <div className="bg-white shadow-lg rounded-xl overflow-hidden border-2 border-primary-200">
            <div className="bg-gradient-to-r from-primary-500 via-primary-600 to-secondary-500 px-4 py-3">
              <h2 className="text-lg font-bold text-white flex items-center">
                <List className="h-5 w-5 mr-2" />
                Liste des Plannings
              </h2>
            </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gradient-to-r from-primary-100 to-secondary-100">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-bold text-primary-800 uppercase tracking-wider">
                    Zone
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-bold text-primary-800 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-bold text-primary-800 uppercase tracking-wider">
                    Horaire
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-bold text-primary-800 uppercase tracking-wider">
                    Type de déchets
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-bold text-primary-800 uppercase tracking-wider">
                    Statut
                  </th>
                  <th className="px-4 py-2 text-right text-xs font-bold text-primary-800 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-primary-100">
                {schedules.map((schedule) => (
                  <tr key={schedule._id} className="hover:bg-gradient-to-r hover:from-primary-50 hover:to-secondary-50 transition-all duration-300">
                      <td className="px-4 py-2 whitespace-nowrap">
                      <div className="flex items-center">
                          <div className="w-2 h-2 bg-gradient-to-r from-primary-500 to-primary-600 rounded-full mr-2"></div>
                          <div className="text-xs font-semibold text-gray-900 truncate max-w-[120px]">
                            {schedule.zone?.name || schedule.zone}
                          </div>
                      </div>
                    </td>
                      <td className="px-4 py-2 whitespace-nowrap">
                      <div className="flex items-center">
                          <div className="w-2 h-2 bg-gradient-to-r from-secondary-500 to-secondary-600 rounded-full mr-2"></div>
                          <div className="text-xs font-medium text-gray-900">
                          {new Date(schedule.date).toLocaleDateString('fr-FR')}
                      </div>
                      </div>
                    </td>
                      <td className="px-4 py-2 whitespace-nowrap">
                      <div className="flex items-center">
                          <div className="w-2 h-2 bg-gradient-to-r from-accent-500 to-accent-600 rounded-full mr-2"></div>
                          <div className="text-xs font-medium text-gray-900">
                            {schedule.timeSlot.start}-{schedule.timeSlot.end}
                        </div>
                      </div>
                    </td>
                      <td className="px-4 py-2 whitespace-nowrap text-xs font-medium text-gray-900">
                        {getWasteTypeLabel(schedule.wasteType)}
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap">
                        <div className="flex flex-col space-y-1">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold shadow-sm ${getStatusColor(schedule.status)}`}>
                        {getStatusLabel(schedule.status)}
                      </span>
                          <select
                            value={schedule.status || 'scheduled'}
                            onChange={(e) => handleStatusChange(schedule, e.target.value)}
                            className="text-xs border border-primary-300 rounded px-1 py-0.5 focus:ring-1 focus:ring-primary-500 focus:border-primary-500 w-full bg-white"
                          >
                            <option value="scheduled">Programmé</option>
                            <option value="in_progress">En cours</option>
                            <option value="completed">Terminé</option>
                            <option value="cancelled">Annulé</option>
                          </select>
                        </div>
                    </td>
                      <td className="px-4 py-2 whitespace-nowrap text-right text-xs font-medium">
                        <div className="flex justify-end space-x-1">
                        <button
                          onClick={() => handleEdit(schedule)}
                            className="text-primary-600 hover:text-primary-900 p-1 rounded hover:bg-primary-100 transition-all duration-300 transform hover:scale-110"
                            title="Modifier"
                          >
                            <Edit className="h-3 w-3" />
                          </button>
                          {schedule.status !== 'cancelled' ? (
                            <button
                              onClick={() => handleCancel(schedule)}
                              className="text-accent-600 hover:text-accent-900 p-1 rounded hover:bg-accent-100 transition-all duration-300 transform hover:scale-110"
                              title="Annuler"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          ) : (
                            <button
                              onClick={() => handleReactivate(schedule)}
                              className="text-primary-600 hover:text-primary-900 p-1 rounded hover:bg-primary-100 transition-all duration-300 transform hover:scale-110"
                              title="Réactiver"
                            >
                              <Calendar className="h-3 w-3" />
                        </button>
                          )}
                        <button
                          onClick={() => handleDelete(schedule._id)}
                            className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-100 transition-all duration-300 transform hover:scale-110"
                            title="Supprimer"
                        >
                            <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        )}
      </div>

      {/* Modal de création/édition */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-4 border-2 border-gradient-to-r from-blue-400 to-purple-400 w-11/12 md:w-1/2 lg:w-1/3 shadow-2xl rounded-xl bg-white relative overflow-hidden">
            {/* Bordure décorative */}
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 rounded-xl p-1">
              <div className="bg-white rounded-lg h-full w-full"></div>
            </div>
            <div className="relative z-10">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900 flex items-center">
                  <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-1 rounded-lg mr-2">
                    <Calendar className="h-4 w-4 text-white" />
                  </div>
                {editingSchedule ? 'Modifier le planning' : 'Nouveau planning'}
              </h3>
              <button
                onClick={() => {
                  setShowModal(false);
                  setEditingSchedule(null);
                  setFormData({
                    zone: '',
                    date: '',
                    timeSlot: { start: '', end: '' },
                    wasteType: 'general',
                    status: 'scheduled'
                  });
                }}
                  className="text-gray-400 hover:text-gray-600 p-1 rounded hover:bg-gray-100 transition-colors"
              >
                  <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <span className="flex items-center">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                    Zone de collecte *
                      </span>
                  </label>
                    <input
                      type="text"
                      name="zone"
                      value={formData.zone}
                      onChange={handleInputChange}
                      required
                      placeholder="Entrez le nom de la zone (ex: Tata, Daka, Pounthioun...)"
                      className="w-full px-4 py-2 border-2 border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <span className="flex items-center">
                        <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                        Date de collecte *
                      </span>
                  </label>
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleInputChange}
                    required
                      className="w-full px-4 py-2 border-2 border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                  />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <span className="flex items-center">
                        <div className="w-2 h-2 bg-purple-500 rounded-full mr-2"></div>
                    Heure de début *
                      </span>
                  </label>
                  <input
                    type="time"
                      name="timeSlot.start"
                    value={formData.timeSlot.start}
                      onChange={handleInputChange}
                    required
                      className="w-full px-4 py-2 border-2 border-purple-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors"
                  />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <span className="flex items-center">
                        <div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>
                    Heure de fin *
                      </span>
                  </label>
                  <input
                    type="time"
                      name="timeSlot.end"
                    value={formData.timeSlot.end}
                      onChange={handleInputChange}
                    required
                      className="w-full px-4 py-2 border-2 border-orange-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors"
                  />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <span className="flex items-center">
                      <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                    Type de déchets *
                    </span>
                  </label>
                  <select
                    name="wasteType"
                    value={formData.wasteType}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 border-2 border-red-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors"
                  >
                    <option value="general">Ordures ménagères</option>
                    <option value="recyclable">Recyclage</option>
                    <option value="organic">Organique</option>
                    <option value="hazardous">Dangereux</option>
                  </select>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingSchedule(null);
                      setFormData({
                        zone: '',
                        date: '',
                        timeSlot: { start: '', end: '' },
                        wasteType: 'general',
                        status: 'scheduled'
                      });
                    }}
                    className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                    className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg hover:from-blue-600 hover:to-purple-600 transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                  {editingSchedule ? 'Modifier' : 'Créer'}
                </button>
              </div>
            </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal de confirmation de suppression */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-48 mx-auto p-2 border-2 border-gradient-to-r from-red-400 to-orange-400 w-11/12 md:w-1/5 lg:w-1/6 shadow-2xl rounded-lg bg-white relative overflow-hidden">
            {/* Bordure décorative */}
            <div className="absolute inset-0 bg-gradient-to-r from-red-400 to-orange-400 rounded-xl p-1">
              <div className="bg-white rounded-lg h-full w-full"></div>
            </div>
            <div className="relative z-10">
              <div className="flex items-center justify-center mb-1">
                <div className="mx-auto flex-shrink-0 flex items-center justify-center h-6 w-6 rounded-full bg-red-100">
                  <svg className="h-3 w-3 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                </div>
              </div>
              
              <div className="text-center">
                <h3 className="text-xs font-medium text-gray-900 mb-1">
                  ⚠️ Supprimer ?
                </h3>
                <div className="mt-1 px-1 py-0.5">
                  <p className="text-xs text-gray-500 mb-0.5">
                    <span className="font-semibold text-red-600">"{scheduleToDelete?.zone?.name || scheduleToDelete?.zone}"</span>
                  </p>
                  <p className="text-xs text-gray-500 mb-0.5">
                    {scheduleToDelete?.date ? new Date(scheduleToDelete.date).toLocaleDateString('fr-FR') : 'N/A'} - {scheduleToDelete?.timeSlot?.start} à {scheduleToDelete?.timeSlot?.end}
                  </p>
                </div>
              </div>
              
              <div className="flex justify-center space-x-1 pt-1">
                <button
                  onClick={() => {
                    setShowDeleteModal(false);
                    setScheduleToDelete(null);
                  }}
                  className="px-2 py-0.5 text-xs text-gray-700 bg-gray-200 rounded hover:bg-gray-300 transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={confirmDelete}
                  className="px-2 py-0.5 text-xs bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
                >
                  Supprimer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <Notification
        type={notification.type}
        message={notification.message}
        isVisible={notification.isVisible}
        onClose={hideNotification}
        duration={5000}
      />
    </div>
  );
};

export default AdminPlanning;

