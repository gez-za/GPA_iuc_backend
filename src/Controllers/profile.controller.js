const profileService = require('../Service/profiles.service');
const chauffeurService = require('../Service/chauffeurs.service');
const technicienService = require('../Service/techniciens.service');
const userService = require('../Service/users.service');

exports.updateProfile = async (req, res) => {
    try {
        const userId = req.user.uuid;
        let currentRole = req.user.role;
        const { role: newRole, ...profileData } = req.body;

        // Gestion de la photo si un fichier est téléchargé
        if (req.file) {
            profileData.photo_url = `/uploads/profiles/${req.file.filename}`;
        }

        if (newRole && newRole !== currentRole) {
            const updatedUser = await userService.updateUser(userId, { role: newRole });
            currentRole = updatedUser.role;
        }

        let profile = await profileService.getProfileByUserId(userId);
        if (!profile) {
            profile = await profileService.createInitialProfile(userId, profileData);
        } else {
            profile = await profileService.updateProfile(userId, profileData);
        }

        let roleSpecificData = null;
        if (currentRole === 'CHAUFFEUR') {
            roleSpecificData = await chauffeurService.upsertChauffeur(userId, req.body);
        } else if (currentRole === 'TECHNICIEN') {
            roleSpecificData = await technicienService.upsertTechnicien(userId, req.body);
        }

        return res.status(200).json({
            success: true,
            message: "Profil mis à jour",
            data: {
                ...profile,
                role: currentRole,
                role_info: roleSpecificData
            }
        });
    } catch (error) {
        console.error("Erreur updateProfile:", error);
        return res.status(500).json({
            success: false,
            message: "Erreur lors de la mise à jour du profil",
            error: error.message
        });
    }
};

exports.getProfile = async (req, res) => {
    try {
        const userId = req.user.uuid;
        const role = req.user.role;
        const profile = await profileService.getProfileByUserId(userId);
        let roleSpecificData = null;
        if (role === 'CHAUFFEUR') roleSpecificData = await chauffeurService.getChauffeurByUserId(userId);
        if (role === 'TECHNICIEN') roleSpecificData = await technicienService.getTechnicienByUserId(userId);

        return res.status(200).json({
            success: true,
            data: { ...profile, role, role_info: roleSpecificData }
        });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};
