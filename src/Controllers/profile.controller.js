const profileService = require('../Service/profiles.service');
const chauffeurService = require('../Service/chauffeurs.service');
const technicienService = require('../Service/techniciens.service');
const userService = require('../Service/users.service');
const { sendError } = require("../Utils/apiResponse");

exports.updateProfile = async (req, res, next) => {
    try {
        const userId = req.user.uuid;
        const userRole = req.user.role;
        let currentRole = userRole;
        const { role: newRole, ...profileData } = req.body;

        // Gestion de la photo si un fichier est téléchargé
        if (req.file) {
            profileData.photo_url = `/uploads/profiles/${req.file.filename}`;
        }

        // Fix Point 1: Seul l'ADMIN peut changer les rôles
        if (newRole && newRole !== currentRole) {
            if (userRole !== 'ADMIN') {
                console.warn(`[Security] Tentative de changement de rôle non autorisée par ${req.user.email}`);
                // On continue sans changer le rôle, ou on pourrait renvoyer une erreur 403
                // Pour l'instant, on ignore simplement le changement de rôle demandé par un non-admin
            } else {
                const updatedUser = await userService.updateUser(userId, { role: newRole });
                currentRole = updatedUser.role;
            }
        }

        let profile = await profileService.getProfileByUserId(userId);
        if (!profile) {
            profile = await profileService.createInitialProfile(userId, profileData);
        } else {
            profile = await profileService.updateProfile(userId, profileData);
        }

        let roleSpecificData = null;
        if (currentRole === 'CHAUFFEUR' || currentRole === 'CHEF_CHAUFFEUR') {
            if (userRole === 'ADMIN') {
                roleSpecificData = await chauffeurService.upsertChauffeur(userId, req.body);
            } else {
                roleSpecificData = await chauffeurService.getChauffeurByUserId(userId);
            }
        } else if (currentRole === 'TECHNICIEN') {
            if (userRole === 'ADMIN') {
                roleSpecificData = await technicienService.upsertTechnicien(userId, req.body);
            } else {
                roleSpecificData = await technicienService.getTechnicienByUserId(userId);
            }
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
        next(error);
    }
};

exports.getProfile = async (req, res, next) => {
    try {
        const userId = req.user.uuid;
        const role = req.user.role;
        const profile = await profileService.getProfileByUserId(userId);
        let roleSpecificData = null;
        if (role === 'CHAUFFEUR' || role === 'CHEF_CHAUFFEUR') roleSpecificData = await chauffeurService.getChauffeurByUserId(userId);
        if (role === 'TECHNICIEN') roleSpecificData = await technicienService.getTechnicienByUserId(userId);

        return res.status(200).json({
            success: true,
            data: { ...profile, role, role_info: roleSpecificData }
        });
    } catch (error) {
        next(error);
    }
};
