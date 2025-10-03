import { useState } from 'react';
import { Client } from '../../hooks/useClients';
import { Pencil, Trash2, ToggleLeft, ToggleRight, Phone, Mail } from 'lucide-react';

interface ClientListProps {
  clients: Client[];
  onEdit: (client: Client) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (id: string, isActive: boolean) => void;
}

export function ClientList({ clients, onEdit, onDelete, onToggleStatus }: ClientListProps) {
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const handleDeleteClick = (id: string) => {
    if (deleteConfirm === id) {
      onDelete(id);
      setDeleteConfirm(null);
    } else {
      setDeleteConfirm(id);
      setTimeout(() => setDeleteConfirm(null), 3000);
    }
  };

  if (clients.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-lg shadow">
        <p className="text-gray-500">Nenhum cliente cadastrado ainda.</p>
        <p className="text-sm text-gray-400 mt-2">Clique em "Novo Cliente" para começar.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {clients.map((client) => (
        <div
          key={client.id}
          className={`bg-white rounded-lg shadow p-4 border-l-4 ${
            client.is_active ? 'border-green-500' : 'border-gray-300'
          }`}
        >
          <div className="flex justify-between items-start mb-3">
            <h3 className="font-semibold text-lg text-gray-800">{client.full_name}</h3>
            <span
              className={`text-xs px-2 py-1 rounded ${
                client.is_active
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              {client.is_active ? 'Ativo' : 'Inativo'}
            </span>
          </div>

          <div className="space-y-2 mb-4">
            <div className="flex items-center text-sm text-gray-600">
              <Phone className="w-4 h-4 mr-2" />
              <span>{client.phone}</span>
            </div>
            {client.email && (
              <div className="flex items-center text-sm text-gray-600">
                <Mail className="w-4 h-4 mr-2" />
                <span className="truncate">{client.email}</span>
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => onEdit(client)}
              className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-blue-50 text-blue-600 rounded hover:bg-blue-100 transition-colors text-sm"
            >
              <Pencil className="w-4 h-4" />
              Editar
            </button>
            <button
              onClick={() => onToggleStatus(client.id, !client.is_active)}
              className="flex items-center justify-center px-3 py-2 bg-gray-50 text-gray-600 rounded hover:bg-gray-100 transition-colors"
              title={client.is_active ? 'Desativar' : 'Ativar'}
            >
              {client.is_active ? (
                <ToggleRight className="w-5 h-5" />
              ) : (
                <ToggleLeft className="w-5 h-5" />
              )}
            </button>
            <button
              onClick={() => handleDeleteClick(client.id)}
              className={`flex items-center justify-center px-3 py-2 rounded transition-colors ${
                deleteConfirm === client.id
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : 'bg-red-50 text-red-600 hover:bg-red-100'
              }`}
              title={deleteConfirm === client.id ? 'Confirmar exclusão' : 'Excluir'}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
