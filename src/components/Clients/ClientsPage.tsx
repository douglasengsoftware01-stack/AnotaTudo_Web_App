import { useState } from 'react';
import { useClients, Client } from '../../hooks/useClients';
import { ClientList } from './ClientList';
import { ClientForm } from './ClientForm';
import { UserPlus, Users } from 'lucide-react';

export function ClientsPage() {
  const { clients, loading, addClient, updateClient, deleteClient, toggleClientStatus } = useClients();
  const [showForm, setShowForm] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all');

  const handleEdit = (client: Client) => {
    setEditingClient(client);
    setShowForm(true);
  };

  const handleSave = async (clientData: Omit<Client, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
    if (editingClient) {
      await updateClient(editingClient.id, clientData);
    } else {
      await addClient(clientData);
    }
    setShowForm(false);
    setEditingClient(null);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingClient(null);
  };

  const filteredClients = clients.filter((client) => {
    if (filter === 'active') return client.is_active;
    if (filter === 'inactive') return !client.is_active;
    return true;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Carregando clientes...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Users className="w-8 h-8 text-blue-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Clientes</h1>
            <p className="text-sm text-gray-600">
              {filteredClients.length} cliente{filteredClients.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <UserPlus className="w-5 h-5" />
          Novo Cliente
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
          Todos ({clients.length})
        </button>
        <button
          onClick={() => setFilter('active')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            filter === 'active'
              ? 'bg-green-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          Ativos ({clients.filter((c) => c.is_active).length})
        </button>
        <button
          onClick={() => setFilter('inactive')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            filter === 'inactive'
              ? 'bg-gray-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          Inativos ({clients.filter((c) => !c.is_active).length})
        </button>
      </div>

      <ClientList
        clients={filteredClients}
        onEdit={handleEdit}
        onDelete={deleteClient}
        onToggleStatus={toggleClientStatus}
      />

      {showForm && (
        <ClientForm
          client={editingClient}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      )}
    </div>
  );
}
