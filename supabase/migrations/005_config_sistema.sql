-- Tabela de configurações compartilhadas do sistema (Responsáveis, Coordenadores, etc.)
CREATE TABLE IF NOT EXISTS public.config_sistema (
  chave TEXT PRIMARY KEY,
  valor JSONB NOT NULL,
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.config_sistema ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "config_sistema_read_authenticated" ON public.config_sistema;
CREATE POLICY "config_sistema_read_authenticated"
  ON public.config_sistema
  FOR SELECT
  TO authenticated
  USING (true);
