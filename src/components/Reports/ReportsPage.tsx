import { useState } from 'react';
import { useReports } from '../../hooks/useReports';
import { BarChart3, TrendingUp, AlertCircle, CheckCircle, MapPin, Users, DollarSign } from 'lucide-react';

export function ReportsPage() {
  const { paymentReports, excursionSummaries, loading } = useReports();
  const [filter, setFilter] = useState<'all' | 'pending' | 'partial' | 'paid'>('all');

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const formatDate = (date: string | null) => {
    if (!date) return 'Data não definida';
    return new Date(date).toLocaleDateString('pt-BR');
  };

  const filteredReports = paymentReports.filter((report) => {
    if (filter === 'all') return true;
    return report.status === filter;
  });

  const totalOverview = {
    totalRevenue: excursionSummaries.reduce((sum, e) => sum + e.total_revenue, 0),
    totalPaid: excursionSummaries.reduce((sum, e) => sum + e.total_paid, 0),
    totalPending: excursionSummaries.reduce((sum, e) => sum + e.total_pending, 0),
    totalParticipants: excursionSummaries.reduce((sum, e) => sum + e.total_participants, 0),
  };

  const statusCounts = {
    pending: paymentReports.filter((r) => r.status === 'pending').length,
    partial: paymentReports.filter((r) => r.status === 'partial').length,
    paid: paymentReports.filter((r) => r.status === 'paid').length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Carregando relatórios...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <BarChart3 className="w-8 h-8 text-blue-600" />
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Relatórios</h1>
          <p className="text-sm text-gray-600">Visão geral financeira e de pagamentos</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-600">Receita Total</p>
            <DollarSign className="w-5 h-5 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-blue-600">
            {formatCurrency(totalOverview.totalRevenue)}
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-600">Total Recebido</p>
            <CheckCircle className="w-5 h-5 text-green-600" />
          </div>
          <p className="text-2xl font-bold text-green-600">
            {formatCurrency(totalOverview.totalPaid)}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {totalOverview.totalRevenue > 0
              ? `${((totalOverview.totalPaid / totalOverview.totalRevenue) * 100).toFixed(1)}%`
              : '0%'}
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-600">Total Pendente</p>
            <AlertCircle className="w-5 h-5 text-red-600" />
          </div>
          <p className="text-2xl font-bold text-red-600">
            {formatCurrency(totalOverview.totalPending)}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {totalOverview.totalRevenue > 0
              ? `${((totalOverview.totalPending / totalOverview.totalRevenue) * 100).toFixed(1)}%`
              : '0%'}
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-600">Total de Participantes</p>
            <Users className="w-5 h-5 text-gray-600" />
          </div>
          <p className="text-2xl font-bold text-gray-800">
            {totalOverview.totalParticipants}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-bold text-gray-800 mb-4">Resumo por Excursão</h2>
        {excursionSummaries.length === 0 ? (
          <p className="text-center text-gray-500 py-8">Nenhuma excursão ativa</p>
        ) : (
          <div className="space-y-3">
            {excursionSummaries.map((summary) => (
              <div
                key={summary.excursion_id}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-blue-600" />
                    <h3 className="font-semibold text-gray-800">{summary.destination}</h3>
                  </div>
                  {summary.departure_date && (
                    <span className="text-sm text-gray-600">{formatDate(summary.departure_date)}</span>
                  )}
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-xs text-gray-500">Participantes</p>
                    <p className="text-lg font-semibold text-gray-800">{summary.total_participants}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Receita Total</p>
                    <p className="text-lg font-semibold text-blue-600">
                      {formatCurrency(summary.total_revenue)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Recebido</p>
                    <p className="text-lg font-semibold text-green-600">
                      {formatCurrency(summary.total_paid)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Pendente</p>
                    <p className="text-lg font-semibold text-red-600">
                      {formatCurrency(summary.total_pending)}
                    </p>
                  </div>
                </div>
                <div className="mt-3">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-600 h-2 rounded-full transition-all"
                      style={{
                        width: `${summary.total_revenue > 0 ? (summary.total_paid / summary.total_revenue) * 100 : 0}%`,
                      }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {summary.total_revenue > 0
                      ? `${((summary.total_paid / summary.total_revenue) * 100).toFixed(1)}% recebido`
                      : 'Sem pagamentos'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold text-gray-800">Pagamentos por Cliente</h2>
          <div className="flex gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1 rounded text-sm ${
                filter === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Todos ({paymentReports.length})
            </button>
            <button
              onClick={() => setFilter('pending')}
              className={`px-3 py-1 rounded text-sm ${
                filter === 'pending'
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Pendentes ({statusCounts.pending})
            </button>
            <button
              onClick={() => setFilter('partial')}
              className={`px-3 py-1 rounded text-sm ${
                filter === 'partial'
                  ? 'bg-yellow-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Parciais ({statusCounts.partial})
            </button>
            <button
              onClick={() => setFilter('paid')}
              className={`px-3 py-1 rounded text-sm ${
                filter === 'paid'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Pagos ({statusCounts.paid})
            </button>
          </div>
        </div>

        {filteredReports.length === 0 ? (
          <p className="text-center text-gray-500 py-8">Nenhum registro encontrado</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                    Cliente
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                    Excursão
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-600 uppercase">
                    Valor Total
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-600 uppercase">
                    Pago
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-600 uppercase">
                    Pendente
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-600 uppercase">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredReports.map((report, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div>
                        <p className="text-sm font-medium text-gray-800">{report.client_name}</p>
                        <p className="text-xs text-gray-500">{report.client_phone}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <p className="text-sm text-gray-800">{report.excursion_destination}</p>
                        {report.departure_date && (
                          <p className="text-xs text-gray-500">{formatDate(report.departure_date)}</p>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right text-sm text-gray-800">
                      {formatCurrency(report.total_amount)}
                    </td>
                    <td className="px-4 py-3 text-right text-sm text-green-600 font-medium">
                      {formatCurrency(report.paid_amount)}
                    </td>
                    <td className="px-4 py-3 text-right text-sm text-red-600 font-medium">
                      {formatCurrency(report.pending_amount)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                          report.status === 'paid'
                            ? 'bg-green-100 text-green-700'
                            : report.status === 'partial'
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {report.status === 'paid'
                          ? 'Pago'
                          : report.status === 'partial'
                          ? 'Parcial'
                          : 'Pendente'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
