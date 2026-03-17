/*
  # Add WhatsApp support and notifications table

  1. New columns on users
    - `whatsapp_notifications_enabled` (boolean, default true)

  2. New Tables
    - `notifications` - Log of sent notifications
      - `id` (uuid, primary key)
      - `user_id` (uuid, references users)
      - `channel` (text, default whatsapp)
      - `template_key` (text)
      - `payload_json` (jsonb)
      - `status` (text: sent, failed, skipped)
      - `error_message` (text, nullable)
      - `created_at` (timestamptz)

  3. Security
    - RLS enabled on notifications
    - Users can view own notifications
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'whatsapp_notifications_enabled'
  ) THEN
    ALTER TABLE users ADD COLUMN whatsapp_notifications_enabled boolean DEFAULT true;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);

CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  channel text NOT NULL DEFAULT 'whatsapp',
  template_key text NOT NULL,
  payload_json jsonb DEFAULT '{}',
  status text NOT NULL DEFAULT 'sent' CHECK (status IN ('sent', 'failed', 'skipped')),
  error_message text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at DESC);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notifications" ON notifications 
  FOR SELECT 
  TO authenticated 
  USING (auth.uid() = user_id);

CREATE POLICY "Service role can insert notifications" ON notifications 
  FOR INSERT 
  WITH CHECK (true);
