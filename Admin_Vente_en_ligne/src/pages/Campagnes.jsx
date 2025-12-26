import { useState, useMemo, useEffect } from 'react'
import { 
  MdAdd, 
  MdSearch, 
  MdEdit, 
  MdDelete,
  MdCampaign,
  MdClose,
  MdCheckCircle,
  MdCancel,
  MdSchedule,
  MdPeople,
  MdTrendingUp
} from 'react-icons/md'
import api from '../api/config/axios'
import { ENDPOINTS } from '../api/config/constants'
import { handleApiError } from '../api/utils/errorHandler'
import './Campagnes.css'

function Campagnes() {
  const CLE_PUBLIC = "b1730891-d486-11f0-81dd-00163e6e7997"
  
  const [campagnes, setCampagnes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingCampagne, setEditingCampagne] = useState(null)
  const [formData, setFormData] = useState({ 
    name: '', 
    code_campaign: ''
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    setError(null)
    
    try {
      console.log('Envoi requête campagnes avec cle_public:', CLE_PUBLIC)
      const response = await api.post(ENDPOINTS.CAMPAGNES.READ, { cle_public: CLE_PUBLIC })
      
      console.log('Réponse API campagnes (complète):', response)
      
      // Gérer différentes structures de réponse
      let campagnesList = []
      
      // Si c'est directement un tableau
      if (Array.isArray(response)) {
        campagnesList = response
        console.log('✓ Campagnes trouvées directement (array):', campagnesList.length)
      }
      // Si c'est un objet avec une propriété data
      else if (response && typeof response === 'object') {
        // Essayer data (array)
        if (Array.isArray(response.data)) {
          campagnesList = response.data
          console.log('✓ Campagnes trouvées dans data (array):', campagnesList.length)
        }
        // Essayer data.campagnes
        else if (Array.isArray(response.data?.campagnes)) {
          campagnesList = response.data.campagnes
          console.log('✓ Campagnes trouvées dans data.campagnes:', campagnesList.length)
        }
        // Essayer campagnes directement
        else if (Array.isArray(response.campagnes)) {
          campagnesList = response.campagnes
          console.log('✓ Campagnes trouvées dans campagnes:', campagnesList.length)
        }
        // Essayer result
        else if (Array.isArray(response.result)) {
          campagnesList = response.result
          console.log('✓ Campagnes trouvées dans result:', campagnesList.length)
        }
        // Parcourir toutes les propriétés pour trouver un tableau
        else {
          for (const key in response) {
            const value = response[key]
            if (Array.isArray(value) && value.length > 0) {
              const firstItem = value[0]
              if (firstItem && typeof firstItem === 'object' && (firstItem.name || firstItem.code_campaign || firstItem.id)) {
                campagnesList = value
                console.log(`✓ Campagnes trouvées dans ${key}:`, campagnesList.length)
                break
              }
            }
          }
        }
      }
      
      console.log('Liste finale des campagnes:', campagnesList)
      console.log('Nombre de campagnes:', campagnesList.length)
      
      const transformedCampagnes = campagnesList.map((item, index) => ({
        id: item.id || item.campagne_id || index + 1,
        name: item.name || item.nom || item.title || '',
        code_campaign: item.code_campaign || item.code || '',
        description: item.description || item.desc || '',
        type: item.type || item.campaign_type || 'email',
        target_audience: item.target_audience || item.cible || item.target || '',
        start_date: item.start_date || item.date_debut || item.start || item.date_start || '',
        end_date: item.end_date || item.date_fin || item.end || item.date_end || '',
        budget: parseFloat(item.budget || item.budget_amount) || 0,
        spent: parseFloat(item.spent || item.depense || item.amount_spent || item.spent_amount) || 0,
        status: item.status || item.state || 'draft',
        impressions: parseInt(item.impressions || item.views || item.view_count || item.visits) || 0,
        clicks: parseInt(item.clicks || item.click_count) || 0,
        conversions: parseInt(item.conversions || item.conversion_count || item.sales) || 0,
        createdAt: item.created_at || item.createdAt || item.created || new Date().toISOString().split('T')[0]
      }))
      
      console.log('Campagnes transformées:', transformedCampagnes)
      setCampagnes(transformedCampagnes)
    } catch (err) {
      // Si l'endpoint n'existe pas (404), on initialise avec un tableau vide
      if (err?.status === 404 || err?.response?.status === 404) {
        console.warn('Endpoint campagnes non disponible, initialisation avec un tableau vide')
        setCampagnes([])
        setError(null) // Pas d'erreur, juste l'endpoint n'existe pas encore
      } else {
        const errorMessage = handleApiError(err)
        setError(errorMessage)
        console.error('Erreur lors du chargement des campagnes:', err)
      }
    } finally {
      setLoading(false)
    }
  }

  const filteredCampagnes = useMemo(() => {
    return campagnes.filter(campagne => {
      const matchesSearch = 
        campagne.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        campagne.description.toLowerCase().includes(searchTerm.toLowerCase())
      
      const matchesStatus = filterStatus === 'all' || campagne.status === filterStatus
      
      return matchesSearch && matchesStatus
    })
  }, [campagnes, searchTerm, filterStatus])

  const handleAddCampagne = () => {
    setEditingCampagne(null)
    setFormData({ 
      name: '', 
      code_campaign: ''
    })
    setIsModalOpen(true)
  }

  const handleEditCampagne = (campagne) => {
    setEditingCampagne(campagne)
    setFormData({
      name: campagne.name || '',
      code_campaign: campagne.code_campaign || ''
    })
    setIsModalOpen(true)
  }

  const handleDeleteCampagne = async (campagneId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette campagne ?')) {
      try {
        await api.post(ENDPOINTS.CAMPAGNES.DELETE, { 
          id: String(campagneId),
          cle_public: CLE_PUBLIC 
        })
        await loadData()
      } catch (err) {
        const errorMessage = handleApiError(err)
        alert(`Erreur lors de la suppression: ${errorMessage}`)
      }
    }
  }

  const handleSaveCampagne = async (e) => {
    e.preventDefault()
    
    try {
      const campagneData = {
        cle_public: CLE_PUBLIC,
        user_id: '1', // À récupérer depuis le contexte auth si disponible
        name: formData.name,
        code_campaign: formData.code_campaign || '' // Optionnel, généré auto si vide
      }

      if (editingCampagne) {
        campagneData.id = String(editingCampagne.id)
        await api.post(ENDPOINTS.CAMPAGNES.UPDATE, campagneData)
      } else {
        await api.post(ENDPOINTS.CAMPAGNES.CREATE, campagneData)
      }
      
      await loadData()
      setIsModalOpen(false)
      setEditingCampagne(null)
      setFormData({ 
        name: '', 
        code_campaign: ''
      })
    } catch (err) {
      const errorMessage = handleApiError(err)
      alert(`Erreur lors de la sauvegarde: ${errorMessage}`)
    }
  }

  const getStatusBadge = (status) => {
    const badges = {
      active: { label: 'Active', icon: MdCheckCircle, className: 'active' },
      draft: { label: 'Brouillon', icon: MdSchedule, className: 'draft' },
      completed: { label: 'Terminée', icon: MdCheckCircle, className: 'completed' },
      paused: { label: 'En pause', icon: MdCancel, className: 'paused' }
    }
    const badge = badges[status] || badges.draft
    const Icon = badge.icon
    
    return (
      <span className={`status-badge ${badge.className}`}>
        <Icon /> {badge.label}
      </span>
    )
  }

  if (loading) {
    return (
      <div className="campagnes-page">
        <div className="loading-container">
          <p>Chargement des campagnes...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="campagnes-page">
        <div className="error-container">
          <p>Erreur: {error}</p>
          <button onClick={loadData}>Réessayer</button>
        </div>
      </div>
    )
  }

  return (
    <div className="campagnes-page">
      <div className="page-header">
        <div>
          <h1>Campagnes marketing</h1>
          <p>Gérez vos campagnes publicitaires et marketing</p>
        </div>
        <button className="add-campagne-btn" onClick={handleAddCampagne}>
          <MdAdd />
          Créer une campagne
        </button>
      </div>

      {/* Barre de recherche */}
      <div className="campagnes-toolbar">
        <div className="search-section">
          <div className="search-input-wrapper">
            <MdSearch className="search-icon" />
            <input
              type="text"
              placeholder="Rechercher une campagne..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            {searchTerm && (
              <button 
                className="clear-search"
                onClick={() => setSearchTerm('')}
              >
                <MdClose />
              </button>
            )}
          </div>
        </div>

        <div className="filter-section">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="filter-select"
          >
            <option value="all">Tous les statuts</option>
            <option value="active">Actives</option>
            <option value="draft">Brouillons</option>
            <option value="completed">Terminées</option>
            <option value="paused">En pause</option>
          </select>
        </div>
      </div>

      {/* Statistiques */}
      <div className="campagnes-stats">
        <div className="stat-item">
          <span className="stat-label">Total campagnes:</span>
          <span className="stat-value">{campagnes.length}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Visites totales:</span>
          <span className="stat-value">
            {campagnes.reduce((sum, c) => sum + c.impressions, 0).toLocaleString('fr-FR')}
          </span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Clics totaux:</span>
          <span className="stat-value">
            {campagnes.reduce((sum, c) => sum + c.clicks, 0).toLocaleString('fr-FR')}
          </span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Conversions totales:</span>
          <span className="stat-value">
            {campagnes.reduce((sum, c) => sum + c.conversions, 0).toLocaleString('fr-FR')}
          </span>
        </div>
      </div>

      {/* Tableau des campagnes */}
      <div className="campagnes-table-container">
        <table className="campagnes-table">
          <thead>
            <tr>
              <th>Campagne</th>
              <th>Code</th>
              <th>Visites</th>
              <th>Clics</th>
              <th>Conversions</th>
              <th>Date de création</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredCampagnes.length > 0 ? (
              filteredCampagnes.map(campagne => (
                <tr key={campagne.id}>
                  <td>
                    <div className="campagne-name-cell">
                      <div className="campagne-name">{campagne.name}</div>
                      {campagne.description && (
                        <div className="campagne-description-cell">{campagne.description}</div>
                      )}
                    </div>
                  </td>
                  <td>
                    <div className="campagne-code-cell">
                      {campagne.code_campaign || 'N/A'}
                    </div>
                  </td>
                  <td>
                    <div className="campagne-metric-cell">
                      <MdTrendingUp className="metric-icon-small" />
                      <span className="metric-value-cell">{campagne.impressions.toLocaleString('fr-FR')}</span>
                    </div>
                  </td>
                  <td>
                    <div className="campagne-metric-cell">
                      <MdPeople className="metric-icon-small" />
                      <span className="metric-value-cell">{campagne.clicks.toLocaleString('fr-FR')}</span>
                    </div>
                  </td>
                  <td>
                    <div className="campagne-metric-cell">
                      <MdCheckCircle className="metric-icon-small" />
                      <span className="metric-value-cell">{campagne.conversions.toLocaleString('fr-FR')}</span>
                    </div>
                  </td>
                  <td>
                    <div className="campagne-date-cell">
                      {campagne.createdAt 
                        ? new Date(campagne.createdAt).toLocaleDateString('fr-FR')
                        : 'N/A'}
                    </div>
                  </td>
                  <td>
                    {getStatusBadge(campagne.status)}
                  </td>
                  <td>
                    <div className="campagne-actions-cell">
                      <button 
                        className="action-btn edit"
                        onClick={() => handleEditCampagne(campagne)}
                        title="Modifier"
                      >
                        <MdEdit />
                      </button>
                      <button 
                        className="action-btn delete"
                        onClick={() => handleDeleteCampagne(campagne.id)}
                        title="Supprimer"
                      >
                        <MdDelete />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="no-campagnes">
                  <MdCampaign className="no-campagnes-icon" />
                  <p>Aucune campagne trouvée</p>
                  <button className="add-first-campagne" onClick={handleAddCampagne}>
                    Créer votre première campagne
                  </button>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal d'ajout/modification */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingCampagne ? 'Modifier la campagne' : 'Créer une campagne'}</h2>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}>
                <MdClose />
              </button>
            </div>

            <form className="campagne-form" onSubmit={handleSaveCampagne}>
              <div className="form-group">
                <label htmlFor="name">
                  Nom de la campagne <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ex: FACEBOOK, GOOGLE ADS, etc."
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="code_campaign">Code de campagne (optionnel)</label>
                <input
                  type="text"
                  id="code_campaign"
                  value={formData.code_campaign}
                  onChange={(e) => setFormData({ ...formData, code_campaign: e.target.value })}
                  placeholder="Laissez vide pour génération auto"
                />
                <small className="form-hint">Si laissé vide, un code sera généré automatiquement</small>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setIsModalOpen(false)}>
                  Annuler
                </button>
                <button type="submit" className="btn-save">
                  {editingCampagne ? 'Modifier' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Campagnes

