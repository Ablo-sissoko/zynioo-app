import { useState, useMemo, useEffect } from 'react'
import { 
  MdAdd, 
  MdSearch, 
  MdEdit, 
  MdDelete,
  MdLocalOffer,
  MdClose,
  MdCheckCircle,
  MdCancel,
  MdContentCopy
} from 'react-icons/md'
import api from '../api/config/axios'
import { ENDPOINTS } from '../api/config/constants'
import { handleApiError } from '../api/utils/errorHandler'
import './Coupons.css'

function Coupons() {
  const CLE_PUBLIC = "b1730891-d486-11f0-81dd-00163e6e7997"
  
  const [coupons, setCoupons] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingCoupon, setEditingCoupon] = useState(null)
  const [formData, setFormData] = useState({ 
    code_coupon: '', 
    type: 'percent', 
    value_coupon: '', 
    min_amount: '',
    max_use: '',
    expire_at: '',
    status: 'active'
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    setError(null)
    
    try {
      console.log('Envoi requête coupons avec cle_public:', CLE_PUBLIC)
      const response = await api.post(ENDPOINTS.COUPONS.READ, { cle_public: CLE_PUBLIC })
      
      console.log('Réponse API coupons (complète):', response)
      
      // La réponse est: {status: 1, message: '...', nombreTotal: 7, page: 1, size: 20, data: [...]}
      let couponsList = []
      
      // Si c'est directement un tableau
      if (Array.isArray(response)) {
        couponsList = response
        console.log('✓ Coupons trouvés directement (array):', couponsList.length)
      }
      // Si c'est un objet avec une propriété data
      else if (response && typeof response === 'object') {
        // Essayer data (array)
        if (Array.isArray(response.data)) {
          couponsList = response.data
          console.log('✓ Coupons trouvés dans data (array):', couponsList.length)
        }
        // Essayer data.coupons
        else if (Array.isArray(response.data?.coupons)) {
          couponsList = response.data.coupons
          console.log('✓ Coupons trouvés dans data.coupons:', couponsList.length)
        }
        // Essayer coupons directement
        else if (Array.isArray(response.coupons)) {
          couponsList = response.coupons
          console.log('✓ Coupons trouvés dans coupons:', couponsList.length)
        }
        // Essayer result
        else if (Array.isArray(response.result)) {
          couponsList = response.result
          console.log('✓ Coupons trouvés dans result:', couponsList.length)
        }
        // Parcourir toutes les propriétés pour trouver un tableau
        else {
          for (const key in response) {
            const value = response[key]
            if (Array.isArray(value) && value.length > 0) {
              const firstItem = value[0]
              if (firstItem && typeof firstItem === 'object' && (firstItem.code_coupon || firstItem.code || firstItem.id)) {
                couponsList = value
                console.log(`✓ Coupons trouvés dans ${key}:`, couponsList.length)
                break
              }
            }
          }
        }
      }
      
      console.log('Liste finale des coupons:', couponsList)
      console.log('Nombre de coupons:', couponsList.length)
      
      // Transformer les coupons au format attendu
      const transformedCoupons = couponsList.map((item, index) => ({
        id: item.id || item.coupon_id || index + 1,
        code: item.code_coupon || item.code || '',
        discount_type: item.type === 'fixed' ? 'fixed' : (item.type === 'percent' ? 'percentage' : 'percentage'),
        discount_value: parseFloat(item.value_coupon || item.value || item.discount_value || 0) || 0,
        min_purchase: parseFloat(item.min_amount || item.min_purchase || item.minimum_purchase || 0) || 0,
        max_discount: parseFloat(item.max_discount || item.maximum_discount || 0) || null,
        usage_limit: parseInt(item.max_use || item.usage_limit || item.limit || 0) || null,
        usage_count: parseInt(item.used_count || item.usage_count || item.used || 0) || 0,
        valid_from: item.created_at || item.createdAt || '',
        valid_until: item.expire_at || item.valid_until || item.expires_at || '',
        status: item.status || (item.is_active !== undefined ? (item.is_active ? 'active' : 'inactive') : 'active'),
        createdAt: item.created_at || item.createdAt || item.created || new Date().toISOString().split('T')[0]
      }))
      
      console.log('Coupons transformés:', transformedCoupons)
      setCoupons(transformedCoupons)
    } catch (err) {
      console.error('Erreur lors du chargement des coupons:', err)
      if (err?.status === 404 || err?.response?.status === 404) {
        console.warn('Endpoint non disponible (404)')
        setCoupons([])
        setError(null)
      } else {
        const errorMessage = handleApiError(err)
        setError(errorMessage)
      }
    } finally {
      setLoading(false)
    }
  }

  const filteredCoupons = useMemo(() => {
    return coupons.filter(coupon => {
      const matchesSearch = coupon.code.toLowerCase().includes(searchTerm.toLowerCase())
      return matchesSearch
    })
  }, [coupons, searchTerm])

  const handleAddCoupon = () => {
    setEditingCoupon(null)
    setFormData({ 
      code_coupon: '', 
      type: 'percent', 
      value_coupon: '', 
      min_amount: '',
      max_use: '',
      expire_at: '',
      status: 'active'
    })
    setIsModalOpen(true)
  }

  const handleEditCoupon = (coupon) => {
    setEditingCoupon(coupon)
    setFormData({
      code_coupon: coupon.code || '',
      type: coupon.discount_type === 'fixed' ? 'fixed' : 'percent',
      value_coupon: String(coupon.discount_value || ''),
      min_amount: String(coupon.min_purchase || ''),
      max_use: String(coupon.usage_limit || ''),
      expire_at: coupon.valid_until ? coupon.valid_until.split('T')[0] : '',
      status: coupon.status
    })
    setIsModalOpen(true)
  }

  const handleDeleteCoupon = async (couponId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce coupon ?')) {
      try {
        await api.post(ENDPOINTS.COUPONS.DELETE, { 
          id: String(couponId),
          cle_public: CLE_PUBLIC 
        })
        await loadData()
      } catch (err) {
        const errorMessage = handleApiError(err)
        alert(`Erreur lors de la suppression: ${errorMessage}`)
      }
    }
  }

  const handleSaveCoupon = async (e) => {
    e.preventDefault()
    
    try {
      const couponData = {
        cle_public: CLE_PUBLIC,
        user_id: '1', // À récupérer depuis l'authentification
        code_coupon: formData.code_coupon || '', // Si vide, l'API génère automatiquement
        type: formData.type, // 'percent' ou 'fixed'
        value_coupon: String(formData.value_coupon || '0'),
        min_amount: formData.min_amount ? parseFloat(formData.min_amount) : 0,
        max_use: formData.max_use ? parseInt(formData.max_use) : undefined,
        expire_at: formData.expire_at || ''
      }
      
      console.log('Données envoyées à l\'API:', couponData)

      if (editingCoupon) {
        couponData.id = String(editingCoupon.id)
        await api.post(ENDPOINTS.COUPONS.UPDATE, couponData)
      } else {
        await api.post(ENDPOINTS.COUPONS.CREATE, couponData)
      }
      
      // Recharger les données après création/modification
      await loadData()
      
      setIsModalOpen(false)
      setEditingCoupon(null)
      setFormData({ 
        code_coupon: '', 
        type: 'percent', 
        value_coupon: '', 
        min_amount: '',
        max_use: '',
        expire_at: '',
        status: 'active'
      })
      
      alert(editingCoupon ? 'Coupon modifié avec succès!' : 'Coupon créé avec succès!')
    } catch (err) {
      const errorMessage = handleApiError(err)
      console.error('Erreur détaillée:', err)
      alert(`Erreur lors de la sauvegarde: ${errorMessage}`)
    }
  }

  const isCouponValid = (coupon) => {
    if (coupon.status !== 'active') return false
    
    const now = new Date()
    
    // Vérifier la date d'expiration
    if (coupon.valid_until) {
      const validUntil = new Date(coupon.valid_until)
      if (now > validUntil) return false
    }
    
    // Vérifier la limite d'utilisation
    if (coupon.usage_limit > 0 && coupon.usage_count >= coupon.usage_limit) return false
    
    return true
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
    alert('Code copié dans le presse-papier!')
  }

  if (loading) {
    return (
      <div className="coupons-page">
        <div className="loading-container">
          <p>Chargement des coupons...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="coupons-page">
        <div className="error-container">
          <p>Erreur: {error}</p>
          <button onClick={loadData}>Réessayer</button>
        </div>
      </div>
    )
  }

  return (
    <div className="coupons-page">
      <div className="page-header">
        <div>
          <h1>Coupons</h1>
          <p>Gérez les codes promo et réductions</p>
        </div>
        <button className="add-coupon-btn" onClick={handleAddCoupon}>
          <MdAdd />
          Ajouter un coupon
        </button>
      </div>

      {/* Statistiques */}
      <div className="coupons-stats">
        <div className="stat-item">
          <span className="stat-label">Total coupons</span>
          <span className="stat-value">{coupons.length}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Coupons actifs</span>
          <span className="stat-value">
            {coupons.filter(c => isCouponValid(c)).length}
          </span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Utilisations totales</span>
          <span className="stat-value">
            {coupons.reduce((sum, c) => sum + (c.usage_count || 0), 0)}
          </span>
        </div>
      </div>

      {/* Barre de recherche */}
      <div className="coupons-toolbar">
        <div className="search-section">
          <div className="search-input-wrapper">
            <MdSearch className="search-icon" />
            <input
              type="text"
              placeholder="Rechercher un coupon par code..."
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
      </div>

      {/* Tableau des coupons */}
      <div className="coupons-table-container">
        <table className="coupons-table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Type / Valeur</th>
              <th>Achat minimum</th>
              <th>Limite d'utilisation</th>
              <th>Utilisations</th>
              <th>Date d'expiration</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredCoupons.length > 0 ? (
              filteredCoupons.map(coupon => {
                const isValid = isCouponValid(coupon)
                
                return (
                  <tr key={coupon.id}>
                    <td>
                      <div className="coupon-code-cell">
                        <div className="coupon-code-row">
                          <span className="coupon-code">{coupon.code || 'Sans code'}</span>
                          {coupon.code && (
                            <button 
                              className="copy-btn"
                              onClick={() => copyToClipboard(coupon.code)}
                              title="Copier le code"
                            >
                              <MdContentCopy />
                            </button>
                          )}
                        </div>
                        {coupon.createdAt && (
                          <div className="coupon-created">
                            Créé le {new Date(coupon.createdAt).toLocaleDateString('fr-FR')}
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="coupon-discount-cell">
                        <span className={`coupon-discount ${coupon.discount_type}`}>
                          {coupon.discount_type === 'percent' 
                            ? `${coupon.discount_value}%` 
                            : `${coupon.discount_value} XOF`}
                        </span>
                        <div className="coupon-type-label">
                          {coupon.discount_type === 'percent' ? 'Pourcentage' : 'Montant fixe'}
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="coupon-min-cell">
                        {coupon.min_purchase > 0 
                          ? `${coupon.min_purchase.toLocaleString('fr-FR')} XOF`
                          : 'Aucun minimum'}
                      </div>
                    </td>
                    <td>
                      <div className="coupon-limit-cell">
                        {coupon.usage_limit > 0 
                          ? `${coupon.usage_limit} utilisations`
                          : 'Illimité'}
                      </div>
                    </td>
                    <td>
                      <div className="coupon-usage-cell">
                        <span className="usage-count">{coupon.usage_count || 0}</span>
                        {coupon.usage_limit > 0 && (
                          <span className="usage-limit"> / {coupon.usage_limit}</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="coupon-expiry-cell">
                        {coupon.valid_until 
                          ? new Date(coupon.valid_until).toLocaleDateString('fr-FR')
                          : 'Sans expiration'}
                      </div>
                    </td>
                    <td>
                      {isValid ? (
                        <span className="status-badge active">
                          <MdCheckCircle /> Actif
                        </span>
                      ) : (
                        <span className="status-badge inactive">
                          <MdCancel /> Inactif
                        </span>
                      )}
                    </td>
                    <td>
                      <div className="coupon-actions-cell">
                        <button 
                          className="action-btn edit"
                          onClick={() => handleEditCoupon(coupon)}
                          title="Modifier"
                        >
                          <MdEdit />
                        </button>
                        <button 
                          className="action-btn delete"
                          onClick={() => handleDeleteCoupon(coupon.id)}
                          title="Supprimer"
                        >
                          <MdDelete />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })
            ) : (
              <tr>
                <td colSpan="8" className="no-coupons">
                  <MdLocalOffer className="no-coupons-icon" />
                  <p>Aucun coupon trouvé</p>
                  <button className="add-first-coupon" onClick={handleAddCoupon}>
                    Ajouter votre premier coupon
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
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingCoupon ? 'Modifier le coupon' : 'Ajouter un coupon'}</h2>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}>
                <MdClose />
              </button>
            </div>

            <form className="coupon-form" onSubmit={handleSaveCoupon}>
              <div className="form-group">
                <label htmlFor="code_coupon">
                  Code du coupon (optionnel - généré automatiquement si vide)
                </label>
                <input
                  type="text"
                  id="code_coupon"
                  value={formData.code_coupon}
                  onChange={(e) => setFormData({ ...formData, code_coupon: e.target.value.toUpperCase() })}
                  placeholder="Laissez vide pour génération auto"
                  maxLength={20}
                />
                <small className="form-hint">Si laissé vide, un code sera généré automatiquement</small>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="type">
                    Type de réduction <span className="required">*</span>
                  </label>
                  <select
                    id="type"
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    required
                  >
                    <option value="percent">Pourcentage (%)</option>
                    <option value="fixed">Montant fixe (XOF)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="value_coupon">
                    Valeur <span className="required">*</span>
                  </label>
                  <input
                    type="number"
                    id="value_coupon"
                    value={formData.value_coupon}
                    onChange={(e) => setFormData({ ...formData, value_coupon: e.target.value })}
                    placeholder={formData.type === 'percent' ? '10' : '1000'}
                    min="0"
                    step={formData.type === 'percent' ? '1' : '100'}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="min_amount">Achat minimum (XOF)</label>
                  <input
                    type="number"
                    id="min_amount"
                    value={formData.min_amount}
                    onChange={(e) => setFormData({ ...formData, min_amount: e.target.value })}
                    placeholder="0"
                    min="0"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="max_use">Limite d'utilisation</label>
                  <input
                    type="number"
                    id="max_use"
                    value={formData.max_use}
                    onChange={(e) => setFormData({ ...formData, max_use: e.target.value })}
                    placeholder="Illimité"
                    min="1"
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="expire_at">Date d'expiration</label>
                <input
                  type="date"
                  id="expire_at"
                  value={formData.expire_at}
                  onChange={(e) => setFormData({ ...formData, expire_at: e.target.value })}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setIsModalOpen(false)}>
                  Annuler
                </button>
                <button type="submit" className="btn-save">
                  {editingCoupon ? 'Modifier' : 'Ajouter'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Coupons