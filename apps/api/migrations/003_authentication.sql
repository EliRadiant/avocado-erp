CREATE TABLE app_roles (
  id text PRIMARY KEY,
  name text NOT NULL UNIQUE
);

INSERT INTO app_roles (id, name) VALUES
  ('admin', 'Admin'),
  ('production_manager', 'Production Manager'),
  ('finance', 'Finance'),
  ('operations_manager', 'Operations Manager');

CREATE TABLE app_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  full_name text NOT NULL,
  password_hash text NOT NULL,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app_user_roles (
  user_id uuid NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  role_id text NOT NULL REFERENCES app_roles(id),
  PRIMARY KEY (user_id, role_id)
);

CREATE TABLE app_sessions (
  token_hash text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  csrf_token text NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX app_sessions_expiry_idx ON app_sessions (expires_at);
