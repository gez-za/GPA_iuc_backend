-- ============================================================
-- GPA_IUC - Schéma de base de données complet (Synchronisé)
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Types ENUM
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('ADMIN', 'DIRECTEUR', 'CHEF_ATELIER', 'TECHNICIEN', 'CHAUFFEUR');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE ot_statut AS ENUM ('OUVERT', 'EN_COURS', 'TERMINE', 'ANNULE');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE carburant_statut AS ENUM ('BROUILLON', 'ATTENTE_ATELIER', 'ATTENTE_DIRECTION', 'AUTORISE', 'BON_EMIS', 'RAVITAILLE', 'REFUSE');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE notif_type AS ENUM ('INFO', 'ALERTE', 'URGENT');
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- Table USERS
CREATE TABLE IF NOT EXISTS users (
  uuid UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role user_role DEFAULT 'CHAUFFEUR',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table PROFILES
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(uuid) ON DELETE CASCADE,
  nom VARCHAR(255),
  prenom VARCHAR(255),
  telephone VARCHAR(50),
  adresse TEXT,
  photo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table VEHICULES
CREATE TABLE IF NOT EXISTS vehicules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  immatriculation VARCHAR(50) UNIQUE,
  marque VARCHAR(100),
  modele VARCHAR(100),
  categorie VARCHAR(100),
  statut VARCHAR(50),
  km_actuel INTEGER,
  annee INTEGER,
  numero_chassis VARCHAR(100),
  couleur VARCHAR(50),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table PANNES
CREATE TABLE IF NOT EXISTS pannes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicule_id UUID REFERENCES vehicules(id) ON DELETE SET NULL,
  declarant_id UUID REFERENCES users(uuid) ON DELETE SET NULL,
  description TEXT,
  criticite VARCHAR(50),
  statut VARCHAR(50),
  adresse_approx TEXT,
  gps_latitude DOUBLE PRECISION,
  gps_longitude DOUBLE PRECISION,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table ORDRES_TRAVAIL
CREATE TABLE IF NOT EXISTS ordres_travail (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  panne_id UUID REFERENCES pannes(id) ON DELETE SET NULL,
  technicien_id UUID REFERENCES users(uuid) ON DELETE SET NULL,
  chef_atelier_id UUID REFERENCES users(uuid) ON DELETE SET NULL,
  statut ot_statut DEFAULT 'OUVERT',
  description_travaux TEXT,
  cout_total_xaf NUMERIC(15, 2),
  date_debut TIMESTAMPTZ,
  date_fin TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table DEMANDES_CARBURANT
CREATE TABLE IF NOT EXISTS demandes_carburant (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicule_id UUID REFERENCES vehicules(id) ON DELETE SET NULL,
  chauffeur_id UUID REFERENCES users(uuid) ON DELETE SET NULL,
  validateur_atelier_id UUID REFERENCES users(uuid) ON DELETE SET NULL,
  validateur_direction_id UUID REFERENCES users(uuid) ON DELETE SET NULL,
  statut carburant_statut DEFAULT 'BROUILLON',
  km_actuel INTEGER,
  quantite_estimee_litres NUMERIC(10, 2),
  quantite_autorisee_litres NUMERIC(10, 2),
  quantite_reelle_litres NUMERIC(10, 2),
  montant_xaf NUMERIC(15, 2),
  montant_reel_xaf NUMERIC(15, 2),
  ecart_xaf NUMERIC(15, 2),
  date_ravitaillement DATE,
  numero_bon VARCHAR(50),
  station_autorisee VARCHAR(100),
  motif TEXT,
  date_emission_bon TIMESTAMPTZ,
  date_validite_bon TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table NOTIFICATIONS
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  destinataire_id UUID REFERENCES users(uuid) ON DELETE CASCADE,
  type notif_type DEFAULT 'INFO',
  titre VARCHAR(255),
  contenu TEXT,
  lu BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table TECHNICIENS
CREATE TABLE IF NOT EXISTS techniciens (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE REFERENCES users(uuid) ON DELETE CASCADE,
  matricule VARCHAR(50),
  specialite VARCHAR(100),
  date_embauche DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table CHAUFFEURS
CREATE TABLE IF NOT EXISTS chauffeurs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE REFERENCES users(uuid) ON DELETE CASCADE,
  numero_permis VARCHAR(50),
  categorie_permis VARCHAR(50),
  date_expiration_permis DATE,
  km_cumule INTEGER DEFAULT 0,
  statut VARCHAR(50),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
