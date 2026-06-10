-- Migration : Ajout des colonnes pour la réinitialisation du mot de passe
ALTER TABLE users 
ADD COLUMN reset_token VARCHAR(255),
ADD COLUMN reset_token_expire TIMESTAMPTZ;

CREATE INDEX idx_users_reset_token ON users(reset_token);
