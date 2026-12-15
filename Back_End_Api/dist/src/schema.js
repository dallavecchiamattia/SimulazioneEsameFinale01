"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.schemaSql = void 0;
// Schema del database PostgreSQL/Neon.
// Gli id sono UUID generati dal database (gen_random_uuid, disponibile da PostgreSQL 13).
// Lo script e' idempotente: puo' essere rieseguito senza perdere i dati.
exports.schemaSql = `
CREATE TABLE IF NOT EXISTS users (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name  TEXT NOT NULL,
  last_name   TEXT NOT NULL,
  picture     TEXT,
  role        TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS user_identities (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider         TEXT NOT NULL DEFAULT 'local',
  username         TEXT NOT NULL UNIQUE,
  hashed_password  TEXT NOT NULL,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS courses (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title           TEXT NOT NULL,
  description     TEXT NOT NULL DEFAULT '',
  category        TEXT NOT NULL,
  duration_hours  NUMERIC(6, 2) NOT NULL CHECK (duration_hours > 0),
  mandatory       BOOLEAN NOT NULL DEFAULT FALSE,
  active          BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Storico delle assegnazioni: il riferimento al corso e' nullable con
-- ON DELETE SET NULL, mentre titolo e categoria del corso vengono copiati
-- nell'assegnazione per conservarne lo storico dopo la cancellazione del corso.
-- Il riferimento al dipendente e' obbligatorio con ON DELETE RESTRICT per
-- impedire la cancellazione di utenti con assegnazioni ancora collegate.
CREATE TABLE IF NOT EXISTS course_assignments (
  id                         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id                  UUID REFERENCES courses(id) ON DELETE SET NULL,
  employee_id                UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  assigned_at                DATE NOT NULL DEFAULT CURRENT_DATE,
  due_date                   DATE NOT NULL,
  status                     TEXT NOT NULL DEFAULT 'Assegnato'
                               CHECK (status IN ('Assegnato', 'Completato', 'Scaduto', 'Annullato')),
  completed_at               DATE,
  course_title_snapshot      TEXT NOT NULL,
  course_category_snapshot   TEXT NOT NULL,
  created_at                 TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (due_date >= assigned_at),
  CHECK (completed_at IS NULL OR completed_at >= assigned_at),
  CHECK (status <> 'Completato' OR completed_at IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS idx_courses_category
  ON courses (category);

CREATE INDEX IF NOT EXISTS idx_courses_active
  ON courses (active);

CREATE INDEX IF NOT EXISTS idx_course_assignments_employee_id
  ON course_assignments (employee_id);

CREATE INDEX IF NOT EXISTS idx_course_assignments_course_id
  ON course_assignments (course_id);

CREATE INDEX IF NOT EXISTS idx_course_assignments_status
  ON course_assignments (status);

CREATE INDEX IF NOT EXISTS idx_course_assignments_assigned_at
  ON course_assignments (assigned_at);

CREATE INDEX IF NOT EXISTS idx_course_assignments_due_date
  ON course_assignments (due_date);
`;
