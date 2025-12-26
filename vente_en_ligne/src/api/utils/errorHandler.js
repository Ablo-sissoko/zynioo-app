/**
 * Gestion centralisée des erreurs API
 * @param {Object} error - Objet d'erreur
 * @returns {string} Message d'erreur formaté
 */
export const handleApiError = (error) => {
    // Si c'est déjà un message formaté depuis l'intercepteur
    if (typeof error === 'string') {
        return error;
    }
    
    // Si c'est un objet d'erreur avec message
    if (error?.message) {
        return error.message;
    }
    
    // Si c'est une erreur axios avec response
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
    
    // Erreur réseau ou autre
    if (error?.message) {
        return error.message;
    }
    
    return "Une erreur inattendue est survenue. Veuillez réessayer.";
};

