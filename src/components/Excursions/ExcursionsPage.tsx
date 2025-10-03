import { useState, useEffect } from 'react';
import { useExcursions, Excursion, ExcursionParticipant } from '../../hooks/useExcursions';
import { ExcursionList } from './ExcursionList';
import { ExcursionForm } from './ExcursionForm';
import { ParticipantsModal } from './ParticipantsModal';
import { PaymentsModal } from '../Payments/PaymentsModal';
import { Plus, Plane } from 'lucide-react';

export function ExcursionsPage() {
  const {
    excursions,
    loading,
    addExcursion,
    updateExcursion,
    deleteExcursion,
    getExcursionParticipants,
    addParticipant,
    removeParticipant,
  } = useExcursions();

  const [showForm, setShowForm] = useState(false);
  const [editingExcursion, setEditingExcursion] = useState<Excursion | null>(null);
  const [viewingExcursion, setViewingExcursion] = useState<Excursion | null>(null);
  const [participants, setParticipants] = useState<ExcursionParticipant[]>([]);
  const [selectedParticipant, setSelectedParticipant] = useState<ExcursionParticipant | null>(null);
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('active');

  const loadParticipants = async (excursionId: string) => {
    const data = await getExcursionParticipants(excursionId);
    setParticipants(data);
  };

  const handleView = async (excursion: Excursion) => {
    setViewingExcursion(excursion);
    await loadParticipants(excursion.id);
  };

  const handleEdit = (excursion: Excursion) => {
    setEditingExcursion(excursion);
    setShowForm(true);
  };

  const handleSave = async (excursionData: Omit<Excursion, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
    if (editingExcursion) {
      await updateExcursion(editingExcursion.id, excursionData);
    } else {
      await addExcursion(excursionData);
    }
    setShowForm(false);
    setEditingExcursion(null);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingExcursion(null);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta excursão?')) {
      await deleteExcursion(id);
    }
  };

  const handleAddParticipant = async (clientId: string, totalAmount: number) => {
    if (viewingExcursion) {
      await addParticipant(viewingExcursion.id, clientId, totalAmount);
    }
  };

  const handleRemoveParticipant = async (participantId: string) => {
    await removeParticipant(participantId);
  };

  const handleManagePayments = (participant: ExcursionParticipant) => {
    setSelectedParticipant(participant);
  };

  const handleCloseParticipants = () => {
    setViewingExcursion(null);
    setParticipants([]);
  };

  const handleClosePayments = () => {
    setSelectedParticipant(null);
    if (viewingExcursion) {
      loadParticipants(viewingExcursion.id);
    }
  };

  const filteredExcursions = excursions.filter((excursion) => {
    if (filter === 'active') return excursion.is_active;
    if (filter === 'inactive') return !excursion.is_active;
    return true;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Carregando excursões...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Plane className="w-8 h-8 text-blue-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Excursões</h1>
            <p className="text-sm text-gray-600">
              {filteredExcursions.length} excurs{filteredExcursions.length !== 1 ? 'ões' : 'ão'}
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Nova Excursão
        </button>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            filter === 'all'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          Todas ({excursions.length})
        </button>
        <button
          onClick={() => setFilter('active')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            filter === 'active'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          Ativas ({excursions.filter((e) => e.is_active).length})
        </button>
        <button
          onClick={() => setFilter('inactive')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            filter === 'inactive'
              ? 'bg-gray-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          Inativas ({excursions.filter((e) => !e.is_active).length})
        </button>
      </div>

      <ExcursionList
        excursions={filteredExcursions}
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {showForm && (
        <ExcursionForm
          excursion={editingExcursion}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      )}

      {viewingExcursion && (
        <ParticipantsModal
          excursion={viewingExcursion}
          participants={participants}
          onClose={handleCloseParticipants}
          onAddParticipant={handleAddParticipant}
          onRemoveParticipant={handleRemoveParticipant}
          onManagePayments={handleManagePayments}
          onRefresh={() => loadParticipants(viewingExcursion.id)}
        />
      )}

      {selectedParticipant && (
        <PaymentsModal
          participant={selectedParticipant}
          onClose={handleClosePayments}
        />
      )}
    </div>
  );
}
