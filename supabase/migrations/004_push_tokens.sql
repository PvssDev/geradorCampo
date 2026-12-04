-- Tabela para armazenar tokens de Push Notification (Expo Push / FCM) dos usuários autenticados
CREATE TABLE IF NOT EXISTS public.push_tokens (
  user_id UUID NOT NULL REFERENCES public.perfis(id) ON DELETE CASCADE,
  expo_push_token TEXT NOT NULL,
  plataforma TEXT NOT NULL DEFAULT 'android',
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, expo_push_token)
);

CREATE INDEX IF NOT EXISTS idx_push_tokens_user_id ON public.push_tokens(user_id);

ALTER TABLE public.push_tokens ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "push_tokens_own_all" ON public.push_tokens;
CREATE POLICY "push_tokens_own_all"
  ON public.push_tokens
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());
