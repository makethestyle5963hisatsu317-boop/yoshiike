CREATE TABLE IF NOT EXISTS clients (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  company_name TEXT NOT NULL,
  contact_name TEXT,
  title TEXT,
  phone TEXT,
  email TEXT,
  address TEXT,
  print_purpose TEXT,
  preferred_paper TEXT,
  common_specs TEXT,
  budget_range TEXT,
  printing_machines TEXT,
  notes TEXT,
  started_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS client_photos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  photo_type TEXT NOT NULL DEFAULT 'general',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_clients_company ON clients(company_name);
CREATE INDEX IF NOT EXISTS idx_photos_client ON client_photos(client_id);

CREATE TABLE IF NOT EXISTS client_consumables (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  maker TEXT,
  model_number TEXT NOT NULL,
  machine_name TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_consumables_client ON client_consumables(client_id);

CREATE TABLE IF NOT EXISTS toner_levels (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  machine_name TEXT,
  black_pct INTEGER,
  magenta_pct INTEGER,
  cyan_pct INTEGER,
  yellow_pct INTEGER,
  photo_filename TEXT,
  notes TEXT,
  scanned_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_toner_client ON toner_levels(client_id);
