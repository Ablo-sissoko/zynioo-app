import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  MdStore,
  MdClose,
  MdCheckCircle
} from 'react-icons/md'
import api from '../api/config/axios'
import { ENDPOINTS } from '../api/config/constants'
import { handleApiError } from '../api/utils/errorHandler'
import { useAuth } from '../context/AuthContext'
import './CreateBoutique.css'

function CreateBoutique() {
  const navigate = useNavigate()
  const { user, updateUserBoutique } = useAuth()
  const [formData, setFormData] = useState({ nom_boutique: '', description: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    if (error) setError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      // Appel API direct pour créer une boutique
      const response = await api.post(ENDPOINTS.BOUTIQUES.CREATE, {
        user_id: String(user?.id || localStorage.getItem('user_id') || '1'),
        nom_boutique: formData.nom_boutique,
        description: formData.description || ''
      })

      // Mettre à jour le contexte avec la boutique créée
      const boutiqueData = {
        id: response?.data?.id || response?.id || response?.boutique_id,
        nom_boutique: formData.nom_boutique,
        description: formData.description,
        cle_public: response?.data?.cle_public || response?.cle_public || response?.data?.clePublic || response?.clePublic
      }

      // Sauvegarder dans localStorage
      localStorage.setItem('user_boutique', JSON.stringify(boutiqueData))
      
      // Mettre à jour le contexte
      if (updateUserBoutique) {
        updateUserBoutique(boutiqueData)
      }

      // Rediriger vers le dashboard
      navigate('/dashboard')
    } catch (err) {
      const errorMessage = handleApiError(err)
      setError(errorMessage)
      console.error('Erreur lors de la création de la boutique:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="create-boutique-page">
      <div className="create-boutique-container">
        <div className="create-boutique-header">
          <div className="header-icon">
            <MdStore />
          </div>
          <h1>Créer votre boutique</h1>
          <p className="header-subtitle">
            Pour commencer à vendre vos produits, vous devez d'abord créer votre boutique.
            C'est rapide et simple !
          </p>
        </div>

        <div className="create-boutique-form-wrapper">
          <form className="create-boutique-form" onSubmit={handleSubmit}>
            {error && (
              <div className="error-message">
                <MdClose />
                <span>{error}</span>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="nom_boutique">
                Nom de la boutique <span className="required">*</span>
              </label>
              <input
                type="text"
                id="nom_boutique"
                name="nom_boutique"
                value={formData.nom_boutique}
                onChange={handleChange}
                placeholder="Ex: Ma Boutique Digitale"
                required
                minLength={3}
                maxLength={100}
              />
              <small className="form-hint">
                Le nom de votre boutique sera visible par vos clients
              </small>
            </div>

            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="5"
                placeholder="Décrivez votre boutique, vos produits, votre vision..."
                maxLength={500}
              />
              <small className="form-hint">
                {formData.description.length}/500 caractères
              </small>
            </div>

            <div className="form-actions">
              <button 
                type="submit" 
                className="btn-create-boutique"
                disabled={loading || !formData.nom_boutique.trim()}
              >
                {loading ? (
                  <>
                    <span className="spinner"></span>
                    Création en cours...
                  </>
                ) : (
                  <>
                    <MdCheckCircle />
                    Créer ma boutique
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="info-box">
            <h3>Pourquoi créer une boutique ?</h3>
            <ul>
              <li>Gérez tous vos produits en un seul endroit</li>
              <li>Suivez vos ventes et vos statistiques</li>
              <li>Créez et organisez vos catégories</li>
              <li>Gérez vos formations et contenus</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CreateBoutique

