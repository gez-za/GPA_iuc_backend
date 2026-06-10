-- ============================================================
-- SCHEMA PostgreSQL — Gestion Parc Automobile
-- Version : 1.1 | Correctif : UUID as primary key for users
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- ENUMS
-- ============================================================

CREATE TYPE user_role AS ENUM (
    'ADMIN',
    'DIRECTEUR',
    'CHEF_ATELIER',
    'TECHNICIEN',
    'CHAUFFEUR',
    'CHEF_CHAUFFEUR'
    );

CREATE TYPE chauffeur_statut AS ENUM (
    'DISPONIBLE',
    'EN_MISSION',
    'CONGE',
    'SUSPENDU'
    );

CREATE TYPE vehicule_categorie AS ENUM (
    'SCOLAIRE',
    'SERVICE',
    'MISSION',
    'UTILITAIRE'
    );

CREATE TYPE vehicule_statut AS ENUM (
    'DISPONIBLE',
    'EN_MISSION',
    'EN_PANNE',
    'EN_ATELIER',
    'HORS_SERVICE'
    );

CREATE TYPE panne_criticite AS ENUM (
    'BLOQUANTE',
    'MAJEURE',
    'MINEURE'
    );

CREATE TYPE panne_statut AS ENUM (
    'DECLAREE',
    'VALIDEE',
    'EN_DIAGNOSTIC',
    'EN_REPARATION',
    'CLOTUREE'
    );

CREATE TYPE ot_statut AS ENUM (
    'OUVERT',
    'EN_COURS',
    'SUSPENDU',
    'CLOTURE'
    );

CREATE TYPE demande_carburant_statut AS ENUM (
    'CREEE',
    'EN_ATTENTE_CHEF_ATELIER',
    'EN_ATTENTE_DIRECTEUR',
    'APPROUVEE',
    'BON_EMIS',
    'BON_REMIS',
    'RAVITAILLEMENT_CONFIRME',
    'CLOTUREE',
    'REJETEE',
    'ANNULEE'
    );

CREATE TYPE notification_type AS ENUM (
    'DEMANDE_CARBURANT',
    'APPROBATION_CARBURANT',
    'PANNE_DECLAREE',
    'ALERTE_STOCK',
    'ALERTE_DOCUMENT',
    'ALERTE_PERMIS',
    'ALERTE_ECART_CARBURANT',
    'OT_ASSIGNE',
    'OT_CLOTURE'
    );

CREATE TYPE materiel_categorie AS ENUM (
    'PIECE_RECHANGE',
    'CONSOMMABLE',
    'OUTILLAGE',
    'EPI'
    );

CREATE TYPE mouvement_stock_type AS ENUM (
    'ENTREE',
    'SORTIE',
    'AJUSTEMENT'
    );

-- ============================================================
-- FONCTION utilitaire : mise à jour automatique de updated_at
-- ============================================================

CREATE OR REPLACE FUNCTION set_updated_at()
    RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- TABLE : users
-- Compte applicatif
-- ============================================================

CREATE TABLE users (
                       uuid         UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
                       email        VARCHAR(255) UNIQUE NOT NULL,
                       password_hash    VARCHAR(255) NOT NULL,               -- bcrypt hash
                       role         user_role   NOT NULL DEFAULT 'CHAUFFEUR',
                       is_active    BOOLEAN     NOT NULL DEFAULT TRUE,
                       created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                       updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);

CREATE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- TABLE : profiles
-- Données personnelles liées à un user (relation 1-1)
-- ============================================================

CREATE TABLE profiles (
                          id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
                          user_id     UUID        NOT NULL REFERENCES users(uuid) ON DELETE CASCADE,
                          nom         VARCHAR(100) NOT NULL,
                          prenom      VARCHAR(100) NOT NULL,
                          telephone   VARCHAR(20),
                          adresse     TEXT,
                          photo_url   TEXT,
                          created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                          updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                          UNIQUE(user_id)
);

CREATE INDEX idx_profiles_user_id ON profiles(user_id);

CREATE TRIGGER trg_profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- TABLE : chauffeurs
-- Données métier spécifiques aux chauffeurs
-- ============================================================

CREATE TABLE chauffeurs (
                            id                      UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
                            user_id                 UUID         NOT NULL REFERENCES users(uuid) ON DELETE CASCADE,
                            numero_permis           VARCHAR(50)  NOT NULL,
                            categorie_permis        VARCHAR(10)  NOT NULL,    -- B, C, D, CE...
                            date_expiration_permis  DATE         NOT NULL,
                            statut                  chauffeur_statut NOT NULL DEFAULT 'DISPONIBLE',
                            km_cumule               INTEGER      NOT NULL DEFAULT 0,
                            created_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
                            updated_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
                            UNIQUE(user_id),
                            UNIQUE(numero_permis)
);

CREATE INDEX idx_chauffeurs_user_id ON chauffeurs(user_id);

CREATE TRIGGER trg_chauffeurs_updated_at
    BEFORE UPDATE ON chauffeurs
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- TABLE : techniciens
-- Données métier spécifiques aux techniciens
-- ============================================================

CREATE TABLE techniciens (
                             id            UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
                             user_id       UUID        NOT NULL REFERENCES users(uuid) ON DELETE CASCADE,
                             specialite    VARCHAR(100),                       -- ex: mécanique, électricité
                             matricule     VARCHAR(50) UNIQUE,
                             date_embauche DATE,
                             created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                             updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                             UNIQUE(user_id)
);

CREATE INDEX idx_techniciens_user_id ON techniciens(user_id);

CREATE TRIGGER trg_techniciens_updated_at
    BEFORE UPDATE ON techniciens
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- TABLE : vehicules
-- ============================================================

CREATE TABLE vehicules (
                           id              UUID               PRIMARY KEY DEFAULT uuid_generate_v4(),
                           immatriculation VARCHAR(20)        UNIQUE NOT NULL,
                           marque          VARCHAR(100)       NOT NULL,
                           modele          VARCHAR(100)       NOT NULL,
                           annee           SMALLINT           NOT NULL,
                           image           TEXT,
                           numero_chassis  VARCHAR(100)       UNIQUE,
                           categorie       vehicule_categorie NOT NULL,
                           statut          vehicule_statut    NOT NULL DEFAULT 'DISPONIBLE',
                           km_actuel       INTEGER            NOT NULL DEFAULT 0,
                           created_at      TIMESTAMPTZ        NOT NULL DEFAULT NOW(),
                           updated_at      TIMESTAMPTZ        NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_vehicules_statut ON vehicules(statut);

CREATE TRIGGER trg_vehicules_updated_at
    BEFORE UPDATE ON vehicules
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- TABLE : affectation_chauffeur
-- ============================================================

CREATE TABLE affectation_chauffeur (
                                       id           UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
                                       chauffeur_id UUID        NOT NULL REFERENCES chauffeurs(id) ON DELETE CASCADE,
                                       vehicule_id  UUID        NOT NULL REFERENCES vehicules(id) ON DELETE CASCADE,
                                       date_debut   DATE        NOT NULL DEFAULT CURRENT_DATE,
                                       date_fin     DATE,
                                       actif        BOOLEAN     NOT NULL DEFAULT TRUE,
                                       created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_affectation_chauffeur_vehicule ON affectation_chauffeur(vehicule_id);
CREATE INDEX idx_affectation_chauffeur_chauffeur ON affectation_chauffeur(chauffeur_id);

-- ============================================================
-- TABLE : pannes
-- ============================================================

CREATE TABLE pannes (
                        id              UUID             PRIMARY KEY DEFAULT uuid_generate_v4(),
                        vehicule_id     UUID             NOT NULL REFERENCES vehicules(id) ON DELETE RESTRICT,
                        declarant_id    UUID             NOT NULL REFERENCES users(uuid) ON DELETE RESTRICT,
                        description     TEXT             NOT NULL,
                        criticite       panne_criticite  NOT NULL DEFAULT 'MINEURE',
                        statut          panne_statut     NOT NULL DEFAULT 'DECLAREE',
                        gps_latitude    DECIMAL(10, 7),
                        gps_longitude   DECIMAL(10, 7),
                        adresse_approx  VARCHAR(255),
                        created_at      TIMESTAMPTZ      NOT NULL DEFAULT NOW(),
                        updated_at      TIMESTAMPTZ      NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_pannes_vehicule ON pannes(vehicule_id);
CREATE INDEX idx_pannes_statut   ON pannes(statut);

CREATE TRIGGER trg_pannes_updated_at
    BEFORE UPDATE ON pannes
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- TABLE : ordres_travail
-- ============================================================

CREATE TABLE ordres_travail (
                                id                UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
                                panne_id          UUID        NOT NULL REFERENCES pannes(id) ON DELETE RESTRICT,
                                technicien_id     UUID        REFERENCES techniciens(id) ON DELETE SET NULL,
                                chef_atelier_id   UUID        REFERENCES users(uuid) ON DELETE SET NULL,
                                statut            ot_statut   NOT NULL DEFAULT 'OUVERT',
                                description_travaux TEXT,
                                cout_total_xaf    DECIMAL(12, 2) DEFAULT 0,
                                date_debut        TIMESTAMPTZ,
                                date_fin          TIMESTAMPTZ,
                                created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                                updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ot_panne       ON ordres_travail(panne_id);
CREATE INDEX idx_ot_technicien  ON ordres_travail(technicien_id);
CREATE INDEX idx_ot_statut      ON ordres_travail(statut);

CREATE TRIGGER trg_ot_updated_at
    BEFORE UPDATE ON ordres_travail
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- TABLE : demandes_carburant
-- ============================================================

CREATE TABLE demandes_carburant (
                                    id                       UUID                    PRIMARY KEY DEFAULT uuid_generate_v4(),
                                    vehicule_id              UUID                    NOT NULL REFERENCES vehicules(id) ON DELETE RESTRICT,
                                    chauffeur_id             UUID                    NOT NULL REFERENCES chauffeurs(id) ON DELETE RESTRICT,
                                    motif                    TEXT                    NOT NULL,
                                    km_actuel                INTEGER                 NOT NULL,
                                    quantite_estimee_litres  DECIMAL(8, 2)           NOT NULL,
                                    statut                   demande_carburant_statut NOT NULL DEFAULT 'CREEE',
                                    validateur_atelier_id    UUID                    REFERENCES users(uuid) ON DELETE SET NULL,
                                    validateur_direction_id  UUID                    REFERENCES users(uuid) ON DELETE SET NULL,
                                    numero_bon               VARCHAR(50)             UNIQUE,
                                    montant_xaf              DECIMAL(12, 2),
                                    quantite_autorisee_litres DECIMAL(8, 2),
                                    station_autorisee        VARCHAR(100),
                                    date_emission_bon        TIMESTAMPTZ,
                                    date_validite_bon        TIMESTAMPTZ,
                                    quantite_reelle_litres   DECIMAL(8, 2),
                                    montant_reel_xaf         DECIMAL(12, 2),
                                    ecart_xaf                DECIMAL(12, 2),
                                    date_ravitaillement      DATE,
                                    created_at               TIMESTAMPTZ             NOT NULL DEFAULT NOW(),
                                    updated_at               TIMESTAMPTZ             NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_carburant_vehicule  ON demandes_carburant(vehicule_id);
CREATE INDEX idx_carburant_chauffeur ON demandes_carburant(chauffeur_id);
CREATE INDEX idx_carburant_statut    ON demandes_carburant(statut);

CREATE TRIGGER trg_carburant_updated_at
    BEFORE UPDATE ON demandes_carburant
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- TABLE : materiels
-- ============================================================

CREATE TABLE materiels (
                           id              UUID               PRIMARY KEY DEFAULT uuid_generate_v4(),
                           reference       VARCHAR(50)        UNIQUE NOT NULL,
                           designation     VARCHAR(255)       NOT NULL,
                           categorie       materiel_categorie NOT NULL,
                           unite           VARCHAR(20)        NOT NULL DEFAULT 'unité',
                           quantite_stock  INTEGER            NOT NULL DEFAULT 0,
                           seuil_alerte    INTEGER            NOT NULL DEFAULT 5,
                           prix_unitaire_xaf DECIMAL(12, 2)   DEFAULT 0,
                           created_at      TIMESTAMPTZ        NOT NULL DEFAULT NOW(),
                           updated_at      TIMESTAMPTZ        NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_materiels_updated_at
    BEFORE UPDATE ON materiels
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- TABLE : mouvements_stock
-- ============================================================

CREATE TABLE mouvements_stock (
                                  id           UUID                 PRIMARY KEY DEFAULT uuid_generate_v4(),
                                  materiel_id  UUID                 NOT NULL REFERENCES materiels(id) ON DELETE RESTRICT,
                                  ot_id        UUID                 REFERENCES ordres_travail(id) ON DELETE SET NULL,
                                  type         mouvement_stock_type NOT NULL,
                                  quantite     INTEGER              NOT NULL CHECK (quantite > 0),
                                  motif        VARCHAR(255),
                                  operateur_id UUID                 NOT NULL REFERENCES users(uuid) ON DELETE RESTRICT,
                                  created_at   TIMESTAMPTZ          NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TABLE : notifications
-- ============================================================

CREATE TABLE notifications (
                               id              UUID              PRIMARY KEY DEFAULT uuid_generate_v4(),
                               destinataire_id UUID              NOT NULL REFERENCES users(uuid) ON DELETE CASCADE,
                               type            notification_type NOT NULL,
                               titre           VARCHAR(255)      NOT NULL,
                               contenu         TEXT              NOT NULL,
                               lu              BOOLEAN           NOT NULL DEFAULT FALSE,
                               created_at      TIMESTAMPTZ       NOT NULL DEFAULT NOW()
);
