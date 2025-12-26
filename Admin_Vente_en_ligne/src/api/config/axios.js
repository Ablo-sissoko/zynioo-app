import axios from 'axios';

const BaseURL = "https://deegipay.com/backend_zynioo/api/v1/zynioo";

const api = axios.create({
    baseURL: BaseURL,
    timeout: 30000,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    }
});

// Intercepteur de requête
api.interceptors.request.use(
    (config) => {
        // Ajouter le token si disponible
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Intercepteur de réponse
api.interceptors.response.use(
    (response) => {
        // Retourner directement les données
        return response.data;
    },
    (error) => {
        // Gestion des erreurs
        const message = error.response?.data?.message || 
                       error.response?.statusText || 
                       error.message || 
                       'Une erreur est survenue';
        
        console.error('API Error:', message);
        
        return Promise.reject({
            message,
            status: error.response?.status,
            data: error.response?.data
        });
    }
);

export default api;

