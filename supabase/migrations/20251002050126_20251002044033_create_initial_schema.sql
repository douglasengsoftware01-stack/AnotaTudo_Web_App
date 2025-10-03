/*
  # Schema Inicial - Sistema de Controle de Excursões

  ## 1. Tabelas Criadas
  
  ### `profiles`
  Perfis dos usuários do sistema (empresas de turismo)
  - `id` (uuid, primary key) - referencia auth.users
  - `name` (text) - nome do usuário/empresa
  - `photo_url` (text, nullable) - URL da foto de perfil
  - `created_at` (timestamptz) - data de criação
  - `updated_at` (timestamptz) - data de atualização

  ### `clients`
  Clientes das excursões
  - `id` (uuid, primary key)
  - `user_id` (uuid) - referência ao dono (empresa)
  - `full_name` (text) - nome completo do cliente
  - `phone` (text) - telefone
  - `email` (text, nullable) - e-mail
  - `is_active` (boolean) - status ativo/inativo
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### `excursions`
  Excursões/Passeios cadastrados
  - `id` (uuid, primary key)
  - `user_id` (uuid) - referência ao dono (empresa)
  - `destination` (text) - destino da excursão
  - `description` (text, nullable) - descrição
  - `total_price` (numeric) - valor total por pessoa
  - `departure_date` (date, nullable) - data de partida
  - `return_date` (date, nullable) - data de retorno
  - `is_active` (boolean) - status ativo/inativo
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### `excursion_participants`
  Relacionamento entre excursões e clientes participantes
  - `id` (uuid, primary key)
  - `excursion_id` (uuid) - referência à excursão
  - `client_id` (uuid) - referência ao cliente
  - `total_amount` (numeric) - valor total do cliente nesta excursão
  - `paid_amount` (numeric) - valor já pago
  - `status` (text) - 'pending', 'partial', 'paid'
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### `payments`
  Registro de pagamentos realizados
  - `id` (uuid, primary key)
  - `participant_id` (uuid) - referência ao participante
  - `amount` (numeric) - valor do pagamento
  - `payment_date` (date) - data do pagamento
  - `payment_method` (text, nullable) - forma de pagamento
  - `notes` (text, nullable) - observações
  - `created_at` (timestamptz)

  ## 2. Segurança (RLS)
  
  Todas as tabelas têm RLS habilitado com políticas que garantem:
  - Usuários autenticados só acessam seus próprios dados
  - Perfis são vinculados ao auth.uid()
  - Clientes, excursões e pagamentos são isolados por user_id
  
  ## 3. Índices
  
  Criados índices para otimizar consultas frequentes:
  - Busca por user_id em todas as tabelas
  - Relacionamentos entre tabelas
  - Status de pagamento para relatórios

  ## 4. Triggers
  
  Trigger automático para atualizar o campo updated_at
*/

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  photo_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Clients table
CREATE TABLE IF NOT EXISTS clients (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  phone text NOT NULL,
  email text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE clients ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own clients"
  ON clients FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own clients"
  ON clients FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own clients"
  ON clients FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own clients"
  ON clients FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Excursions table
CREATE TABLE IF NOT EXISTS excursions (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  destination text NOT NULL,
  description text,
  total_price numeric(10, 2) NOT NULL DEFAULT 0,
  departure_date date,
  return_date date,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE excursions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own excursions"
  ON excursions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own excursions"
  ON excursions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own excursions"
  ON excursions FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own excursions"
  ON excursions FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Excursion participants table
CREATE TABLE IF NOT EXISTS excursion_participants (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  excursion_id uuid NOT NULL REFERENCES excursions(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  total_amount numeric(10, 2) NOT NULL DEFAULT 0,
  paid_amount numeric(10, 2) NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'partial', 'paid')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(excursion_id, client_id)
);

ALTER TABLE excursion_participants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view participants of own excursions"
  ON excursion_participants FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM excursions
      WHERE excursions.id = excursion_participants.excursion_id
      AND excursions.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert participants to own excursions"
  ON excursion_participants FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM excursions
      WHERE excursions.id = excursion_participants.excursion_id
      AND excursions.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update participants of own excursions"
  ON excursion_participants FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM excursions
      WHERE excursions.id = excursion_participants.excursion_id
      AND excursions.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM excursions
      WHERE excursions.id = excursion_participants.excursion_id
      AND excursions.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete participants from own excursions"
  ON excursion_participants FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM excursions
      WHERE excursions.id = excursion_participants.excursion_id
      AND excursions.user_id = auth.uid()
    )
  );

-- Payments table
CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  participant_id uuid NOT NULL REFERENCES excursion_participants(id) ON DELETE CASCADE,
  amount numeric(10, 2) NOT NULL,
  payment_date date NOT NULL DEFAULT CURRENT_DATE,
  payment_method text,
  notes text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view payments of own excursions"
  ON payments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM excursion_participants ep
      JOIN excursions e ON e.id = ep.excursion_id
      WHERE ep.id = payments.participant_id
      AND e.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert payments to own excursions"
  ON payments FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM excursion_participants ep
      JOIN excursions e ON e.id = ep.excursion_id
      WHERE ep.id = payments.participant_id
      AND e.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete payments from own excursions"
  ON payments FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM excursion_participants ep
      JOIN excursions e ON e.id = ep.excursion_id
      WHERE ep.id = payments.participant_id
      AND e.user_id = auth.uid()
    )
  );

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_clients_user_id ON clients(user_id);
CREATE INDEX IF NOT EXISTS idx_clients_is_active ON clients(is_active);
CREATE INDEX IF NOT EXISTS idx_excursions_user_id ON excursions(user_id);
CREATE INDEX IF NOT EXISTS idx_excursions_is_active ON excursions(is_active);
CREATE INDEX IF NOT EXISTS idx_excursion_participants_excursion_id ON excursion_participants(excursion_id);
CREATE INDEX IF NOT EXISTS idx_excursion_participants_client_id ON excursion_participants(client_id);
CREATE INDEX IF NOT EXISTS idx_excursion_participants_status ON excursion_participants(status);
CREATE INDEX IF NOT EXISTS idx_payments_participant_id ON payments(participant_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_clients_updated_at
  BEFORE UPDATE ON clients
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_excursions_updated_at
  BEFORE UPDATE ON excursions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_excursion_participants_updated_at
  BEFORE UPDATE ON excursion_participants
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to automatically update participant status and paid_amount
CREATE OR REPLACE FUNCTION update_participant_payment_status()
RETURNS TRIGGER AS $$
DECLARE
  total_paid numeric;
  participant_total numeric;
BEGIN
  -- Calculate total paid for this participant
  SELECT COALESCE(SUM(amount), 0) INTO total_paid
  FROM payments
  WHERE participant_id = COALESCE(NEW.participant_id, OLD.participant_id);

  -- Get participant total amount
  SELECT total_amount INTO participant_total
  FROM excursion_participants
  WHERE id = COALESCE(NEW.participant_id, OLD.participant_id);

  -- Update participant paid_amount and status
  UPDATE excursion_participants
  SET 
    paid_amount = total_paid,
    status = CASE
      WHEN total_paid >= participant_total THEN 'paid'
      WHEN total_paid > 0 THEN 'partial'
      ELSE 'pending'
    END
  WHERE id = COALESCE(NEW.participant_id, OLD.participant_id);

  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Trigger to update payment status automatically
CREATE TRIGGER update_payment_status_on_insert
  AFTER INSERT ON payments
  FOR EACH ROW
  EXECUTE FUNCTION update_participant_payment_status();

CREATE TRIGGER update_payment_status_on_delete
  AFTER DELETE ON payments
  FOR EACH ROW
  EXECUTE FUNCTION update_participant_payment_status();