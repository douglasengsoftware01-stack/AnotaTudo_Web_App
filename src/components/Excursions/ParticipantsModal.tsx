import { useState, useEffect } from 'react';
import { X, UserPlus, Trash2, DollarSign, CreditCard } from 'lucide-react';
import { Excursion, ExcursionParticipant } from '../../hooks/useExcursions';
import { useClients } from '../../hooks/useClients';

interface ParticipantsModalProps {
  excursion: Excursion;
  participants: ExcursionParticipant[];
  onClose: () => void;
  onAddParticipant: (clientId: string, totalAmount: number) => Promise<void>;
  onRemoveParticipant: (participantId: string) => Promise<void>;
  onManagePayments: (participant: ExcursionParticipant) => void;
  onRefresh: () => void;
}

export function ParticipantsModal({
  excursion,
  participants,
  onClose,
  onAddParticipant,
  onRemoveParticipant,
  onManagePayments,
  onRefresh,
}: ParticipantsModalProps) {
  const { clients } = useClients();
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [customAmount, setCustomAmount] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setCustomAmount(excursion.total_price.toString());
  }, [excursion.total_price]);

  const availableClients = clients.filter(
    (client) =>
      client.is_active &&
      !participants.some((p) => p.client_id === client.id)
  );

  const handleAddParticipant = async () => {
    if (!selectedClientId) return;

    setLoading(true);
    const amount = parseFloat(customAmount) || excursion.total_price;
    await onAddParticipant(selectedClientId, amount);
    setLoading(false);
    setShowAddForm(false);
    setSelectedClientId('');
    setCustomAmount(excursion.total_price.toString());
    onRefresh();
  };

  const handleRemove = async (participantId: string) => {
    if (confirm('Tem certeza que deseja remover este participante?')) {
      await onRemoveParticipant(participantId);
      onRefresh();
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-700';
      case 'partial':
        return 'bg-yellow-100 text-yellow-700';
      default:
        return 'bg-red-100 text-red-700';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'paid':
        return 'Pago';
      case 'partial':
        return 'Parcial';
      default:
        return 'Pendente';
    }
  };

  const totalAmount = participants.reduce((sum, p) => sum + p.total_amount, 0);
  const totalPaid = participants.reduce((sum, p) => sum + p.paid_amount, 0);
  const totalPending = totalAmount - totalPaid;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex justify-between items-center p-6 border-b">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Participantes</h2>
            <p className="text-sm text-gray-600">{excursion.destination}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 border-b bg-gray-50">
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <p className="text-sm text-gray-600 mb-1">Total a Receber</p>
              <p className="text-xl font-bold text-blue-600">{formatCurrency(totalAmount)}</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <p className="text-sm text-gray-600 mb-1">Total Recebido</p>
              <p className="text-xl font-bold text-green-600">{formatCurrency(totalPaid)}</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <p className="text-sm text-gray-600 mb-1">Total Pendente</p>
              <p className="text-xl font-bold text-red-600">{formatCurrency(totalPending)}</p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-gray-800">
              {participants.length} Participante{participants.length !== 1 ? 's' : ''}
            </h3>
            {!showAddForm && availableClients.length > 0 && (
              <button
                onClick={() => setShowAddForm(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <UserPlus className="w-4 h-4" />
                Adicionar Participante
              </button>
            )}
          </div>

          {showAddForm && (
            <div className="bg-blue-50 p-4 rounded-lg mb-4">
              <h4 className="font-medium text-gray-800 mb-3">Adicionar Participante</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <select
                  value={selectedClientId}
                  onChange={(e) => setSelectedClientId(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Selecione um cliente</option>
                  {availableClients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.full_name}
                    </option>
                  ))}
                </select>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-gray-500">R$</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Valor"
                  />
                </div>
              </div>
              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleAddParticipant}
                  disabled={!selectedClientId || loading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:bg-blue-400"
                >
                  {loading ? 'Adicionando...' : 'Adicionar'}
                </button>
              </div>
            </div>
          )}

          {participants.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              Nenhum participante adicionado ainda.
            </div>
          ) : (
            <div className="space-y-3">
              {participants.map((participant) => (
                <div
                  key={participant.id}
                  className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-800 mb-1">
                        {participant.client?.full_name}
                      </h4>
                      <p className="text-sm text-gray-600">{participant.client?.phone}</p>
                      <div className="flex items-center gap-4 mt-3">
                        <div>
                          <p className="text-xs text-gray-500">Valor Total</p>
                          <p className="font-semibold text-gray-800">
                            {formatCurrency(participant.total_amount)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Pago</p>
                          <p className="font-semibold text-green-600">
                            {formatCurrency(participant.paid_amount)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Pendente</p>
                          <p className="font-semibold text-red-600">
                            {formatCurrency(participant.total_amount - participant.paid_amount)}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs px-2 py-1 rounded ${getStatusColor(
                          participant.status
                        )}`}
                      >
                        {getStatusText(participant.status)}
                      </span>
                      <button
                        onClick={() => onManagePayments(participant)}
                        className="flex items-center justify-center p-2 bg-green-50 text-green-600 rounded hover:bg-green-100 transition-colors"
                        title="Gerenciar pagamentos"
                      >
                        <CreditCard className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleRemove(participant.id)}
                        className="flex items-center justify-center p-2 bg-red-50 text-red-600 rounded hover:bg-red-100 transition-colors"
                        title="Remover participante"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-6 border-t">
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
