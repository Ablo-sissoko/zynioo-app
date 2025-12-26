import { useState, useMemo, useEffect } from 'react'
import { 
  MdSearch, 
  MdEdit, 
  MdDelete,
  MdStar,
  MdClose,
  MdCheckCircle,
  MdCancel,
  MdFilterList,
  MdPerson
} from 'react-icons/md'
import api from '../api/config/axios'
import { ENDPOINTS } from '../api/config/constants'
import { handleApiError } from '../api/utils/errorHandler'
import './Avis.css'

function Avis() {
  const [avis, setAvis] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterRating, setFilterRating] = useState('all')
  const [showFilters, setShowFilters] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingAvis, setEditingAvis] = useState(null)
  const [formData, setFormData] = useState({ 
    product_id: '', 
    rating: 5, 
    comment: '',
    status: 'approved'
  })
  

  useEffect(() => {
    loadProducts()
  }, [])

  useEffect(() => {
    if (products.length > 0) {
      loadData()
    }
  }, [products])

  const loadProducts = async () => {
    try {
      const productsData = await api.post(ENDPOINTS.PRODUCTS.READ, { cle_public: '348uhjsfdbjheeb2039' })
      
      // Gérer différentes structures de réponse
      let productsList = []
      
      if (Array.isArray(productsData)) {
        productsList = productsData
      } else if (productsData && typeof productsData === 'object') {
        if (Array.isArray(productsData.data)) {
          productsList = productsData.data
        } else if (Array.isArray(productsData.products)) {
          productsList = productsData.products
        } else if (Array.isArray(productsData.result)) {
          productsList = productsData.result
        }
      }
      
      setProducts(productsList.map(item => ({
        id: item.id || item.product_id,
        name: item.name || item.title || 'Produit sans nom'
      })))
    } catch (err) {
      console.error('Erreur lors du chargement des produits:', err)
      setProducts([])
    }
  }

  const loadData = async () => {
    setLoading(true)
    setError(null)
    
    try {
      // Si aucun produit, initialiser avec un tableau vide
      if (!products || products.length === 0) {
        console.log('Aucun produit disponible, initialisation avec un tableau vide')
        setAvis([])
        setLoading(false)
        return
      }
      
      console.log('Chargement des avis pour tous les produits...')
      console.log('Nombre de produits:', products.length)
      
      // L'endpoint /avis/read nécessite un product_id, donc on doit récupérer les avis pour chaque produit
      // Fonction helper pour parser la réponse d'un produit
      const parseAvisResponse = (response, productId) => {
        let productAvis = []
        
        // Si c'est directement un tableau
        if (Array.isArray(response)) {
          productAvis = response
        }
        // Si c'est un objet avec data
        else if (response && typeof response === 'object') {
          if (Array.isArray(response.data)) {
            productAvis = response.data
          } else if (Array.isArray(response.data?.avis)) {
            productAvis = response.data.avis
          } else if (Array.isArray(response.avis)) {
            productAvis = response.avis
          } else if (Array.isArray(response.result)) {
            productAvis = response.result
          } else if (response.data && typeof response.data === 'object' && !Array.isArray(response.data)) {
            // Parcourir les propriétés de response.data
            const dataValues = Object.values(response.data)
            if (dataValues.length > 0) {
              if (Array.isArray(dataValues[0])) {
                productAvis = dataValues[0]
              } else {
                productAvis = dataValues.filter(item => 
                  item && typeof item === 'object' && (item.rating || item.comment || item.product_id || item.id)
                )
              }
            }
          }
        }
        
        // S'assurer que chaque avis a le product_id
        return productAvis.map(avis => ({
          ...avis,
          product_id: avis.product_id || productId
        }))
      }
      
      // Récupérer les avis pour tous les produits en parallèle
      const avisPromises = products.map(async (product) => {
        try {
          const productId = String(product.id)
          console.log(`Récupération des avis pour le produit ${productId} (${product.name})...`)
          
          const response = await api.post(ENDPOINTS.AVIS.READ, { product_id: productId })
          const productAvis = parseAvisResponse(response, productId)
          
          if (productAvis.length > 0) {
            console.log(`✓ ${productAvis.length} avis trouvés pour le produit ${productId}`)
          }
          
          return productAvis
        } catch (err) {
          // Continuer même si un produit échoue
          console.warn(`Erreur lors de la récupération des avis pour le produit ${product.id}:`, err)
          return []
        }
      })
      
      // Attendre que tous les appels soient terminés
      const allAvisArrays = await Promise.all(avisPromises)
      const allAvis = allAvisArrays.flat()
      
      console.log(`Total de ${allAvis.length} avis récupérés pour ${products.length} produits`)
      
      // Transformer les avis au format attendu
      const transformedAvis = allAvis.map((item, index) => ({
        id: item.id || item.avis_id || index + 1,
        product_id: item.product_id || null,
        product_name: item.product_id 
          ? (products.find(p => String(p.id) === String(item.product_id))?.name || item.product_name || 'Produit inconnu')
          : (item.product_name || 'Produit inconnu'),
        customer_name: item.user_name || item.customer_name || item.name || item.userName || 'Client anonyme',
        customer_email: item.customer_email || item.email || item.user_email || '',
        rating: parseInt(item.rating) || 5,
        comment: item.comment || item.commentaire || '',
        status: item.status || 'pending',
        response: item.response || item.reponse || '',
        createdAt: item.created_at || item.createdAt || item.created || new Date().toISOString().split('T')[0]
      }))
      
      console.log('Avis transformés:', transformedAvis)
      setAvis(transformedAvis)
    } catch (err) {
      // Si l'endpoint n'existe pas (404), on initialise avec un tableau vide
      if (err?.status === 404 || err?.response?.status === 404) {
        console.warn('Endpoint avis non disponible (404), initialisation avec un tableau vide')
        setAvis([])
        setError(null) // Pas d'erreur, juste l'endpoint n'existe pas encore
      } else {
        const errorMessage = handleApiError(err)
        setError(errorMessage)
        console.error('Erreur lors du chargement des avis:', err)
      }
    } finally {
      setLoading(false)
    }
  }

  const filteredAvis = useMemo(() => {
    return avis.filter(avisItem => {
      const matchesSearch = 
        avisItem.comment.toLowerCase().includes(searchTerm.toLowerCase()) ||
        avisItem.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        avisItem.product_name.toLowerCase().includes(searchTerm.toLowerCase())
      
      const matchesStatus = filterStatus === 'all' || avisItem.status === filterStatus
      const matchesRating = filterRating === 'all' || avisItem.rating === parseInt(filterRating)
      
      return matchesSearch && matchesStatus && matchesRating
    })
  }, [avis, searchTerm, filterStatus, filterRating])

  const handleEditAvis = (avisItem) => {
    setEditingAvis(avisItem)
    setFormData({
      product_id: String(avisItem.product_id || ''),
      rating: avisItem.rating,
      comment: avisItem.comment,
      status: avisItem.status
    })
    setIsModalOpen(true)
  }

  const handleDeleteAvis = async (avisId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet avis ?')) {
      try {
        await api.post(ENDPOINTS.AVIS.DELETE, { id: String(avisId) })
        await loadData()
      } catch (err) {
        const errorMessage = handleApiError(err)
        alert(`Erreur lors de la suppression: ${errorMessage}`)
      }
    }
  }

  const handleModerateAvis = async (avisId, newStatus) => {
    try {
      await api.post(ENDPOINTS.AVIS.MODERATE, { 
        id: String(avisId),
        status: newStatus
      })
      await loadData()
    } catch (err) {
      const errorMessage = handleApiError(err)
      alert(`Erreur lors de la modération: ${errorMessage}`)
    }
  }

  const handleSaveAvis = async (e) => {
    e.preventDefault()
    
    try {
      const avisData = {
        product_id: String(formData.product_id),
        rating: String(formData.rating),
        comment: formData.comment,
        status: formData.status
      }

      if (editingAvis) {
        avisData.id = String(editingAvis.id)
        await api.post(ENDPOINTS.AVIS.UPDATE, avisData)
      }
      
      await loadData()
      setIsModalOpen(false)
      setEditingAvis(null)
      setFormData({ 
        product_id: '', 
        rating: 5, 
        comment: '',
        status: 'approved'
      })
    } catch (err) {
      const errorMessage = handleApiError(err)
      alert(`Erreur lors de la sauvegarde: ${errorMessage}`)
    }
  }

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <MdStar 
        key={i} 
        className={i < rating ? 'star filled' : 'star empty'} 
      />
    ))
  }

  const getStatusBadge = (status) => {
    const badges = {
      approved: { label: 'Approuvé', icon: MdCheckCircle, className: 'approved' },
      pending: { label: 'En attente', icon: MdCancel, className: 'pending' },
      rejected: { label: 'Rejeté', icon: MdCancel, className: 'rejected' }
    }
    const badge = badges[status] || badges.pending
    const Icon = badge.icon
    
    return (
      <span className={`status-badge ${badge.className}`}>
        <Icon /> {badge.label}
      </span>
    )
  }

  if (loading) {
    return (
      <div className="avis-page">
        <div className="loading-container">
          <p>Chargement des avis...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="avis-page">
        <div className="error-container">
          <p>Erreur: {error}</p>
          <button onClick={loadData}>Réessayer</button>
        </div>
      </div>
    )
  }

  return (
    <div className="avis-page">
      <div className="page-header">
        <div>
          <h1>Avis clients</h1>
          <p>Gérez et modérez les avis de vos clients</p>
        </div>
      </div>

      {/* Barre de recherche et filtres */}
      <div className="avis-toolbar">
        <div className="search-section">
          <div className="search-input-wrapper">
            <MdSearch className="search-icon" />
            <input
              type="text"
              placeholder="Rechercher un avis..."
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

        <div className="filters-section">
          <button 
            className={`filter-toggle ${showFilters ? 'active' : ''}`}
            onClick={() => setShowFilters(!showFilters)}
          >
            <MdFilterList />
            Filtres
          </button>

          {showFilters && (
            <div className="filters-dropdown">
              <div className="filter-group">
                <label>Statut</label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="filter-select"
                >
                  <option value="all">Tous</option>
                  <option value="approved">Approuvés</option>
                  <option value="pending">En attente</option>
                  <option value="rejected">Rejetés</option>
                </select>
              </div>

              <div className="filter-group">
                <label>Note</label>
                <select
                  value={filterRating}
                  onChange={(e) => setFilterRating(e.target.value)}
                  className="filter-select"
                >
                  <option value="all">Toutes</option>
                  <option value="5">5 étoiles</option>
                  <option value="4">4 étoiles</option>
                  <option value="3">3 étoiles</option>
                  <option value="2">2 étoiles</option>
                  <option value="1">1 étoile</option>
                </select>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Statistiques */}
      <div className="avis-stats">
        <div className="stat-item">
          <span className="stat-label">Total avis:</span>
          <span className="stat-value">{avis.length}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Approuvés:</span>
          <span className="stat-value">{avis.filter(a => a.status === 'approved').length}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">En attente:</span>
          <span className="stat-value">{avis.filter(a => a.status === 'pending').length}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Note moyenne:</span>
          <span className="stat-value">
            {avis.length > 0 
              ? (avis.reduce((sum, a) => sum + a.rating, 0) / avis.length).toFixed(1)
              : '0.0'}
          </span>
        </div>
      </div>

      {/* Liste des avis */}
      <div className="avis-list">
        {filteredAvis.length > 0 ? (
          filteredAvis.map(avisItem => (
            <div key={avisItem.id} className="avis-item">
              <div className="avis-header">
                <div className="avis-user">
                  <MdPerson className="user-icon" />
                  <div>
                    <h3>{avisItem.customer_name}</h3>
                    <p className="avis-product">{avisItem.product_name}</p>
                  </div>
                </div>
                <div className="avis-rating">
                  {renderStars(avisItem.rating)}
                  <span className="rating-value">{avisItem.rating}/5</span>
                </div>
              </div>
              
              <div className="avis-content">
                <p className="avis-comment">{avisItem.comment}</p>
                {avisItem.response && (
                  <div className="avis-response">
                    <strong>Réponse:</strong>
                    <p>{avisItem.response}</p>
                  </div>
                )}
              </div>

              <div className="avis-footer">
                <div className="avis-meta">
                  {getStatusBadge(avisItem.status)}
                  <span className="avis-date">
                    {new Date(avisItem.createdAt).toLocaleDateString('fr-FR', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                </div>
                <div className="avis-actions">
                  {avisItem.status === 'pending' && (
                    <>
                      <button 
                        className="action-btn approve"
                        onClick={() => handleModerateAvis(avisItem.id, 'approved')}
                        title="Approuver"
                      >
                        <MdCheckCircle />
                      </button>
                      <button 
                        className="action-btn reject"
                        onClick={() => handleModerateAvis(avisItem.id, 'rejected')}
                        title="Rejeter"
                      >
                        <MdCancel />
                      </button>
                    </>
                  )}
                  <button 
                    className="action-btn edit"
                    onClick={() => handleEditAvis(avisItem)}
                    title="Modifier"
                  >
                    <MdEdit />
                  </button>
                  <button 
                    className="action-btn delete"
                    onClick={() => handleDeleteAvis(avisItem.id)}
                    title="Supprimer"
                  >
                    <MdDelete />
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="no-avis">
            <MdStar className="no-avis-icon" />
            <p>Aucun avis trouvé</p>
          </div>
        )}
      </div>

      {/* Modal d'édition */}
      {isModalOpen && editingAvis && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Modifier l'avis</h2>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}>
                <MdClose />
              </button>
            </div>

            <form className="avis-form" onSubmit={handleSaveAvis}>
              <div className="form-group">
                <label htmlFor="product_id">
                  Produit <span className="required">*</span>
                </label>
                <select
                  id="product_id"
                  value={formData.product_id}
                  onChange={(e) => setFormData({ ...formData, product_id: e.target.value })}
                  required
                >
                  <option value="">Sélectionner un produit</option>
                  {products.map(product => (
                    <option key={product.id} value={product.id}>
                      {product.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="rating">
                  Note <span className="required">*</span>
                </label>
                <div className="rating-input">
                  {[1, 2, 3, 4, 5].map(rating => (
                    <button
                      key={rating}
                      type="button"
                      className={`star-btn ${formData.rating >= rating ? 'active' : ''}`}
                      onClick={() => setFormData({ ...formData, rating })}
                    >
                      <MdStar />
                    </button>
                  ))}
                  <span className="rating-display">{formData.rating}/5</span>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="comment">
                  Commentaire <span className="required">*</span>
                </label>
                <textarea
                  id="comment"
                  value={formData.comment}
                  onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                  rows="6"
                  placeholder="Commentaire"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="status">Statut</label>
                <select
                  id="status"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <option value="approved">Approuvé</option>
                  <option value="pending">En attente</option>
                  <option value="rejected">Rejeté</option>
                </select>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setIsModalOpen(false)}>
                  Annuler
                </button>
                <button type="submit" className="btn-save">
                  Modifier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Avis

