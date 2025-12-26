/**
 * Gestion centralisée des erreurs API
 * @param {Object} error - Objet d'erreur
 * @returns {string} Message d'erreur formaté
 */
export const handleApiError = (error) => {
    if (typeof error === 'string') {
        return error;
    }
    
    if (error?.message) {
        return error.message;
    }
    
    if (error?.response) {
        const status = error.response.status;
        const message = error.response.data?.message || error.response.statusText;
        
        switch (status) {
            case 400:
                return message || "Requête invalide. Veuillez vérifier les données envoyées.";
            case 401:
                return message || "Non autorisé. Veuillez vous connecter.";
            case 403:
                return message || "Accès interdit.";
            case 404:
                return message || "Ressource non trouvée.";
            case 500:
                return message || "Erreur serveur. Veuillez réessayer plus tard.";
            default:
                return message || "Une erreur est survenue.";
        }
    }
    
    if (error?.message) {
        return error.message;
    }
    
    return "Une erreur inattendue est survenue. Veuillez réessayer.";
};

