import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export interface Excursion {
  id: string;
  user_id: string;
  destination: string;
  description: string | null;
  total_price: number;
  departure_date: string | null;
  return_date: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ExcursionParticipant {
  id: string;
  excursion_id: string;
  client_id: string;
  total_amount: number;
  paid_amount: number;
  status: 'pending' | 'partial' | 'paid';
  created_at: string;
  updated_at: string;
  client?: {
    full_name: string;
    phone: string;
    email: string | null;
  };
}

export function useExcursions() {
  const [excursions, setExcursions] = useState<Excursion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchExcursions = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('excursions')
        .select('*')
        .order('departure_date', { ascending: false, nullsFirst: false });

      if (error) throw error;
      setExcursions(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar excursões');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExcursions();
  }, []);

  const addExcursion = async (excursion: Omit<Excursion, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      const { data, error } = await supabase
        .from('excursions')
        .insert({
          user_id: user.id,
          ...excursion,
        })
        .select()
        .single();

      if (error) throw error;
      await fetchExcursions();
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err instanceof Error ? err.message : 'Erro ao adicionar excursão' };
    }
  };

  const updateExcursion = async (id: string, updates: Partial<Excursion>) => {
    try {
      const { error } = await supabase
        .from('excursions')
        .update(updates)
        .eq('id', id);

      if (error) throw error;
      await fetchExcursions();
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Erro ao atualizar excursão' };
    }
  };

  const deleteExcursion = async (id: string) => {
    try {
      const { error } = await supabase
        .from('excursions')
        .delete()
        .eq('id', id);

      if (error) throw error;
      await fetchExcursions();
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Erro ao excluir excursão' };
    }
  };

  const getExcursionParticipants = async (excursionId: string): Promise<ExcursionParticipant[]> => {
    try {
      const { data, error } = await supabase
        .from('excursion_participants')
        .select(`
          *,
          client:clients(full_name, phone, email)
        `)
        .eq('excursion_id', excursionId);

      if (error) throw error;
      return data || [];
    } catch (err) {
      console.error('Erro ao buscar participantes:', err);
      return [];
    }
  };

  const addParticipant = async (excursionId: string, clientId: string, totalAmount: number) => {
    try {
      const { data, error } = await supabase
        .from('excursion_participants')
        .insert({
          excursion_id: excursionId,
          client_id: clientId,
          total_amount: totalAmount,
          paid_amount: 0,
          status: 'pending',
        })
        .select()
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err instanceof Error ? err.message : 'Erro ao adicionar participante' };
    }
  };

  const removeParticipant = async (participantId: string) => {
    try {
      const { error } = await supabase
        .from('excursion_participants')
        .delete()
        .eq('id', participantId);

      if (error) throw error;
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Erro ao remover participante' };
    }
  };

  return {
    excursions,
    loading,
    error,
    addExcursion,
    updateExcursion,
    deleteExcursion,
    getExcursionParticipants,
    addParticipant,
    removeParticipant,
    refresh: fetchExcursions,
  };
}
