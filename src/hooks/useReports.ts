import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export interface PaymentReport {
  excursion_id: string;
  excursion_destination: string;
  client_id: string;
  client_name: string;
  client_phone: string;
  total_amount: number;
  paid_amount: number;
  pending_amount: number;
  status: string;
  departure_date: string | null;
}

export interface ExcursionSummary {
  excursion_id: string;
  destination: string;
  total_participants: number;
  total_revenue: number;
  total_paid: number;
  total_pending: number;
  departure_date: string | null;
}

export function useReports() {
  const [paymentReports, setPaymentReports] = useState<PaymentReport[]>([]);
  const [excursionSummaries, setExcursionSummaries] = useState<ExcursionSummary[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPaymentReports = async () => {
    try {
      const { data, error } = await supabase
        .from('excursion_participants')
        .select(`
          id,
          total_amount,
          paid_amount,
          status,
          excursion:excursions(id, destination, departure_date),
          client:clients(id, full_name, phone)
        `)
        .order('status');

      if (error) throw error;

      const reports: PaymentReport[] = (data || []).map((item: any) => ({
        excursion_id: item.excursion.id,
        excursion_destination: item.excursion.destination,
        client_id: item.client.id,
        client_name: item.client.full_name,
        client_phone: item.client.phone,
        total_amount: item.total_amount,
        paid_amount: item.paid_amount,
        pending_amount: item.total_amount - item.paid_amount,
        status: item.status,
        departure_date: item.excursion.departure_date,
      }));

      setPaymentReports(reports);
    } catch (err) {
      console.error('Erro ao carregar relatórios de pagamento:', err);
    }
  };

  const fetchExcursionSummaries = async () => {
    try {
      const { data, error } = await supabase
        .from('excursions')
        .select(`
          id,
          destination,
          departure_date,
          excursion_participants(total_amount, paid_amount)
        `)
        .eq('is_active', true)
        .order('departure_date', { ascending: false, nullsFirst: false });

      if (error) throw error;

      const summaries: ExcursionSummary[] = (data || []).map((excursion: any) => {
        const participants = excursion.excursion_participants || [];
        const totalRevenue = participants.reduce((sum: number, p: any) => sum + p.total_amount, 0);
        const totalPaid = participants.reduce((sum: number, p: any) => sum + p.paid_amount, 0);

        return {
          excursion_id: excursion.id,
          destination: excursion.destination,
          total_participants: participants.length,
          total_revenue: totalRevenue,
          total_paid: totalPaid,
          total_pending: totalRevenue - totalPaid,
          departure_date: excursion.departure_date,
        };
      });

      setExcursionSummaries(summaries);
    } catch (err) {
      console.error('Erro ao carregar resumos de excursões:', err);
    }
  };

  const fetchAll = async () => {
    setLoading(true);
    await Promise.all([fetchPaymentReports(), fetchExcursionSummaries()]);
    setLoading(false);
  };

  useEffect(() => {
    fetchAll();
  }, []);

  return {
    paymentReports,
    excursionSummaries,
    loading,
    refresh: fetchAll,
  };
}
