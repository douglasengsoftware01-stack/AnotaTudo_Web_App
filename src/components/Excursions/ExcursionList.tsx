import { Excursion } from '../../hooks/useExcursions';
import { MapPin, Calendar, DollarSign, Users, Pencil, Trash2, Eye } from 'lucide-react';

interface ExcursionListProps {
  excursions: Excursion[];
  onView: (excursion: Excursion) => void;
  onEdit: (excursion: Excursion) => void;
  onDelete: (id: string) => void;
}

export function ExcursionList({ excursions, onView, onEdit, onDelete }: ExcursionListProps) {
  const formatDate = (date: string | null) => {
    if (!date) return 'Data não definida';
    return new Date(date).toLocaleDateString('pt-BR');
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  if (excursions.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-lg shadow">
        <p className="text-gray-500">Nenhuma excursão cadastrada ainda.</p>
        <p className="text-sm text-gray-400 mt-2">Clique em "Nova Excursão" para começar.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {excursions.map((excursion) => (
        <div
          key={excursion.id}
          className={`bg-white rounded-lg shadow p-6 border-l-4 ${
            excursion.is_active ? 'border-blue-500' : 'border-gray-300'
          }`}
        >
          <div className="flex justify-between items-start mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-lg text-gray-800">{excursion.destination}</h3>
              </div>
              {excursion.description && (
                <p className="text-sm text-gray-600 mb-3">{excursion.description}</p>
              )}
            </div>
            <span
              className={`text-xs px-2 py-1 rounded ${
                excursion.is_active
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              {excursion.is_active ? 'Ativa' : 'Inativa'}
            </span>
          </div>

          <div className="space-y-2 mb-4">
            <div className="flex items-center text-sm text-gray-600">
              <Calendar className="w-4 h-4 mr-2" />
              <span>
                {formatDate(excursion.departure_date)}
                {excursion.return_date && ` - ${formatDate(excursion.return_date)}`}
              </span>
            </div>
            <div className="flex items-center text-sm text-gray-600">
              <DollarSign className="w-4 h-4 mr-2" />
              <span className="font-medium">{formatCurrency(excursion.total_price)}</span>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => onView(excursion)}
              className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-green-50 text-green-600 rounded hover:bg-green-100 transition-colors text-sm font-medium"
            >
              <Users className="w-4 h-4" />
              Participantes
            </button>
            <button
              onClick={() => onEdit(excursion)}
              className="flex items-center justify-center px-3 py-2 bg-blue-50 text-blue-600 rounded hover:bg-blue-100 transition-colors"
              title="Editar"
            >
              <Pencil className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete(excursion.id)}
              className="flex items-center justify-center px-3 py-2 bg-red-50 text-red-600 rounded hover:bg-red-100 transition-colors"
              title="Excluir"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
