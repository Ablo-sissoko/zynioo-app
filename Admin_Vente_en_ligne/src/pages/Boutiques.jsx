import { useState, useEffect } from 'react'
import { 
  MdAdd, 
  MdStore,
  MdClose
} from 'react-icons/md'
import api from '../api/config/axios'
import { ENDPOINTS } from '../api/config/constants'
import { handleApiError } from '../api/utils/errorHandler'
import './Boutiques.css'

function Boutiques() {
  const [boutiques, setBoutiques] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [formData, setFormData] = useState({ user_id: '', nom_boutique: '', description: '' })

  // Charger les données depuis l'API
  useEffect(() => {
    loadData()
    // Note: Vous devrez charger les utilisateurs depuis votre API
    // Pour l'instant, on utilise un tableau vide
    loadUsers()
  }, [])

  const loadUsers = async () => {
    // TODO: Charger les utilisateurs depuis l'API si disponible
    // Pour l'instant, on utilise des données mock
    setUsers([
      { id: 1, name: 'Utilisateur 1' },
      { id: 2, name: 'Utilisateur 2' }
    ])
  }

  const loadData = async () => {
    setLoading(true)
    setError(null)
    
    try {
      // Note: Si l'API a un endpoint READ pour les boutiques, l'utiliser ici
      // Pour l'instant, on initialise avec un tableau vide
      // const boutiquesData = await api.post(ENDPOINTS.BOUTIQUES.READ, {})
      setBoutiques([])
    } catch (err) {
      const errorMessage = handleApiError(err)
      setError(errorMessage)
      console.error('Erreur lors du chargement des boutiques:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleAddBoutique = () => {
    setFormData({ user_id: '', nom_boutique: '', description: '' })
    setIsModalOpen(true)
  }

  const handleSaveBoutique = async (e) => {
    e.preventDefault()
    
    try {
      // Appel API direct pour créer une boutique
      await api.post(ENDPOINTS.BOUTIQUES.CREATE, {
        user_id: String(formData.user_id),
        nom_boutique: formData.nom_boutique,
        description: formData.description || ''
      })
      
      // Recharger les données
      await loadData()
      setIsModalOpen(false)
      setFormData({ user_id: '', nom_boutique: '', description: '' })
      alert('Boutique créée avec succès!')
    } catch (err) {
      const errorMessage = handleApiError(err)
      alert(`Erreur lors de la création: ${errorMessage}`)
    }
  }

  if (loading) {
    return (
      <div className="boutiques-page">
        <div className="loading-container">
          <p>Chargement des boutiques...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="boutiques-page">
        <div className="error-container">
          <p>Erreur: {error}</p>
          <button onClick={loadData}>Réessayer</button>
        </div>
      </div>
    )
  }

  return (
    <div className="boutiques-page">
      <div className="page-header">
        <div>
          <h1>Boutiques</h1>
          <p>Gérez les boutiques de vos utilisateurs</p>
        </div>
        <button className="add-boutique-btn" onClick={handleAddBoutique}>
          <MdAdd />
          Créer une boutique
        </button>
      </div>

      {/* Liste des boutiques */}
      <div className="boutiques-list">
        {boutiques.length > 0 ? (
          boutiques.map(boutique => (
            <div key={boutique.id} className="boutique-item">
              <div className="boutique-info">
                <MdStore className="boutique-icon" />
                <div>
                  <h3>{boutique.nom_boutique}</h3>
                  <p>{boutique.description || 'Aucune description'}</p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="no-boutiques">
            <MdStore className="no-boutiques-icon" />
            <p>Aucune boutique créée</p>
            <button className="add-first-boutique" onClick={handleAddBoutique}>
              Créer votre première boutique
            </button>
          </div>
        )}
      </div>

      {/* Modal d'ajout */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Créer une boutique</h2>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}>
                <MdClose />
              </button>
            </div>

            <form className="boutique-form" onSubmit={handleSaveBoutique}>
              <div className="form-group">
                <label htmlFor="user_id">
                  Utilisateur <span className="required">*</span>
                </label>
                <select
                  id="user_id"
                  value={formData.user_id}
                  onChange={(e) => setFormData({ ...formData, user_id: e.target.value })}
                  required
                >
                  <option value="">Sélectionner un utilisateur</option>
                  {users.map(user => (
                    <option key={user.id} value={user.id}>
                      {user.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="nom_boutique">
                  Nom de la boutique <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="nom_boutique"
                  value={formData.nom_boutique}
                  onChange={(e) => setFormData({ ...formData, nom_boutique: e.target.value })}
                  placeholder="Nom de la boutique"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows="4"
                  placeholder="Description de la boutique"
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setIsModalOpen(false)}>
                  Annuler
                </button>
                <button type="submit" className="btn-save">
                  Créer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Boutiques

