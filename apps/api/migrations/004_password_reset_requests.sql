ALTER TABLE app_users
  ADD COLUMN must_change_password boolean NOT NULL DEFAULT false;

CREATE TABLE password_reset_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  role_id text NOT NULL REFERENCES app_roles(id),
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'completed', 'dismissed')),
  requested_at timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz,
  resolved_by uuid REFERENCES app_users(id)
);

CREATE UNIQUE INDEX password_reset_requests_pending_user_role_idx
  ON password_reset_requests (email, role_id)
  WHERE status = 'pending';

CREATE INDEX password_reset_requests_pending_requested_at_idx
  ON password_reset_requests (requested_at)
  WHERE status = 'pending';
