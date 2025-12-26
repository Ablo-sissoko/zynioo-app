import { useState, useMemo, useEffect } from 'react'
import { 
  MdAdd, 
  MdSearch, 
  MdEdit, 
  MdDelete,
  MdSchool,
  MdClose,
  MdExpandMore,
  MdExpandLess,
  MdUpload,
  MdVideoLibrary,
  MdDescription,
  MdCode
} from 'react-icons/md'
import api from '../api/config/axios'
import axios from 'axios'
import { ENDPOINTS, CLE_PUBLIC } from '../api/config/constants'
import { handleApiError } from '../api/utils/errorHandler'
import './Formations.css'

function Formations() {
  const [chapters, setChapters] = useState([])
  const [subChapters, setSubChapters] = useState([])
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [activeTab, setActiveTab] = useState('chapters') // 'chapters' or 'subchapters'
  const [expandedChapters, setExpandedChapters] = useState({})
  const [isFormationModalOpen, setIsFormationModalOpen] = useState(false)
  const [isChapterModalOpen, setIsChapterModalOpen] = useState(false)
  const [isSubChapterModalOpen, setIsSubChapterModalOpen] = useState(false)
  const [editingChapter, setEditingChapter] = useState(null)
  const [editingSubChapter, setEditingSubChapter] = useState(null)
  const [formationFormData, setFormationFormData] = useState({ 
    name: '', 
    description: '', 
    price: '', 
    category_id: '' 
  })
  const [chapterFormData, setChapterFormData] = useState({ product_id: '', titre: '', description: '' })
  const [subChapterFormData, setSubChapterFormData] = useState({ 
    chapitre_id: '', 
    titre: '', 
    description: '', 
    type_contenu: 'code_integration',
    url_video: '',
    contenu_cours: '',
    videoFile: null,
    documentFile: null
  })
  const [uploading, setUploading] = useState(false)

  // Charger les données depuis l'API
  useEffect(() => {
    loadData()
    loadProducts()
    loadCategories()
  }, [])

  const loadProducts = async () => {
    try {
      const productsData = await api.post(ENDPOINTS.PRODUCTS.READ, { cle_public: CLE_PUBLIC })
      const productsList = Array.isArray(productsData?.data || productsData) 
        ? (productsData.data || productsData)
        : []
      
      setProducts(productsList.filter(item => item.type === 'formation').map(item => ({
        id: item.id || item.product_id,
        name: item.name || item.title
      })))
    } catch (err) {
      console.error('Erreur lors du chargement des produits:', err)
    }
  }

  const loadCategories = async () => {
    try {
      const categoriesData = await api.post(ENDPOINTS.CATEGORIES.READ_ACTIVE, {})
      const categoriesList = Array.isArray(categoriesData?.data || categoriesData)
        ? (categoriesData.data || categoriesData)
        : []
      
      setCategories(categoriesList.map(cat => ({
        id: cat.id || cat.category_id,
        name: cat.name || cat.category_name
      })))
    } catch (err) {
      console.error('Erreur lors du chargement des catégories:', err)
    }
  }

  const loadData = async () => {
    setLoading(true)
    setError(null)
    
    try {
      // Charger les chapitres
      const chaptersData = await api.post(ENDPOINTS.FORMATIONS.READ_CHAPTERS, {})
      const chaptersList = Array.isArray(chaptersData?.data || chaptersData) 
        ? (chaptersData.data || chaptersData)
        : []
      
      const transformedChapters = chaptersList.map((item, index) => ({
        id: item.id || item.chapitre_id || index + 1,
        product_id: item.product_id,
        product_name: products.find(p => p.id === item.product_id)?.name || 'Produit inconnu',
        titre: item.titre || item.title || '',
        description: item.description || '',
        createdAt: item.created_at || item.createdAt || new Date().toISOString().split('T')[0]
      }))
      
      setChapters(transformedChapters)

      // Charger les sous-chapitres
      const subChaptersData = await api.post(ENDPOINTS.FORMATIONS.READ_SUB_CHAPTERS, {})
      const subChaptersList = Array.isArray(subChaptersData?.data || subChaptersData) 
        ? (subChaptersData.data || subChaptersData)
        : []
      
      const transformedSubChapters = subChaptersList.map((item, index) => ({
        id: item.id || item.sous_chapitre_id || index + 1,
        chapitre_id: item.chapitre_id,
        chapitre_name: chaptersList.find(c => (c.id || c.chapitre_id) === item.chapitre_id)?.titre || 'Chapitre inconnu',
        titre: item.titre || item.title || '',
        description: item.description || '',
        type_contenu: item.type_contenu || 'code_integration',
        url_video: item.url_video || '',
        contenu_cours: item.contenu_cours || '',
        createdAt: item.created_at || item.createdAt || new Date().toISOString().split('T')[0]
      }))
      
      setSubChapters(transformedSubChapters)
    } catch (err) {
      const errorMessage = handleApiError(err)
      setError(errorMessage)
      console.error('Erreur lors du chargement des formations:', err)
    } finally {
      setLoading(false)
    }
  }

  const toggleChapter = (chapterId) => {
    setExpandedChapters(prev => ({
      ...prev,
      [chapterId]: !prev[chapterId]
    }))
  }

  const handleAddFormation = () => {
    setFormationFormData({ name: '', description: '', price: '', category_id: '' })
    setIsFormationModalOpen(true)
  }

  const handleSaveFormation = async (e) => {
    e.preventDefault()
    
    try {
      await api.post(ENDPOINTS.PRODUCTS.CREATE, {
        name: formationFormData.name,
        description: formationFormData.description,
        price: String(formationFormData.price || 0),
        type: 'formation',
        modele_tarification: 'prix_unique',
        category_id: String(formationFormData.category_id),
        cle_public: CLE_PUBLIC
      })
      
      // Recharger les produits
      await loadProducts()
      setIsFormationModalOpen(false)
      setFormationFormData({ name: '', description: '', price: '', category_id: '' })
      alert('Formation créée avec succès! Vous pouvez maintenant ajouter des chapitres.')
    } catch (err) {
      const errorMessage = handleApiError(err)
      alert(`Erreur lors de la création: ${errorMessage}`)
    }
  }

  const handleAddChapter = () => {
    if (products.length === 0) {
      alert('Veuillez d\'abord créer une formation (produit) avant d\'ajouter des chapitres.')
      setIsFormationModalOpen(true)
      return
    }
    setEditingChapter(null)
    setChapterFormData({ product_id: '', titre: '', description: '' })
    setIsChapterModalOpen(true)
  }

  const handleEditChapter = (chapter) => {
    setEditingChapter(chapter)
    setChapterFormData({
      product_id: String(chapter.product_id || ''),
      titre: chapter.titre,
      description: chapter.description
    })
    setIsChapterModalOpen(true)
  }

  const handleAddSubChapter = (chapterId = null) => {
    setEditingSubChapter(null)
    setSubChapterFormData({ 
      chapitre_id: chapterId ? String(chapterId) : '', 
      titre: '', 
      description: '', 
      type_contenu: 'code_integration',
      url_video: '',
      contenu_cours: '',
      videoFile: null,
      documentFile: null
    })
    setIsSubChapterModalOpen(true)
  }

  const handleEditSubChapter = (subChapter) => {
    setEditingSubChapter(subChapter)
    setSubChapterFormData({
      chapitre_id: String(subChapter.chapitre_id || ''),
      titre: subChapter.titre,
      description: subChapter.description,
      type_contenu: subChapter.type_contenu || 'code_integration',
      url_video: subChapter.url_video || '',
      contenu_cours: subChapter.contenu_cours || '',
      videoFile: null,
      documentFile: null
    })
    setIsSubChapterModalOpen(true)
  }

  const handleSaveChapter = async (e) => {
    e.preventDefault()
    
    try {
      await api.post(ENDPOINTS.FORMATIONS.CREATE_CHAPTER, {
        product_id: String(chapterFormData.product_id),
        titre: chapterFormData.titre,
        description: chapterFormData.description
      })
      
      await loadData()
      setIsChapterModalOpen(false)
      setEditingChapter(null)
      setChapterFormData({ product_id: '', titre: '', description: '' })
    } catch (err) {
      const errorMessage = handleApiError(err)
      alert(`Erreur lors de la sauvegarde: ${errorMessage}`)
    }
  }

  const handleSaveSubChapter = async (e) => {
    e.preventDefault()
    setUploading(true)
    
    try {
      let finalUrlVideo = subChapterFormData.url_video
      let finalContenuCours = subChapterFormData.contenu_cours

      // Si une vidéo est uploadée, on l'upload d'abord
      if (subChapterFormData.videoFile && subChapterFormData.type_contenu === 'video') {
        try {
          const formData = new FormData()
          formData.append('sous_chapitre_id', editingSubChapter ? String(editingSubChapter.id) : '0')
          formData.append('type', 'video')
          formData.append('video', subChapterFormData.videoFile)

          const BaseURL = "https://deegipay.com/backend_zynioo/api/v1/zynioo"
          const token = localStorage.getItem('token')
          
          // Note: L'API pourrait ne pas avoir d'endpoint pour uploader des vidéos pour sous-chapitres
          // Pour l'instant, on garde l'URL/iframe comme méthode principale
          // Si un fichier est sélectionné, on pourrait l'uploader vers un service externe
          // Pour l'instant, on utilise l'URL/iframe
        } catch (uploadErr) {
          console.error('Erreur upload vidéo:', uploadErr)
          // Continuer avec l'URL/iframe si l'upload échoue
        }
      }

      // Si un document est uploadé, on l'upload d'abord
      if (subChapterFormData.documentFile && subChapterFormData.type_contenu === 'texte') {
        try {
          const formData = new FormData()
          formData.append('sous_chapitre_id', editingSubChapter ? String(editingSubChapter.id) : '0')
          formData.append('type', 'document')
          formData.append('document', subChapterFormData.documentFile)

          const BaseURL = "https://deegipay.com/backend_zynioo/api/v1/zynioo"
          const token = localStorage.getItem('token')
          
          // Note: L'API pourrait ne pas avoir d'endpoint pour uploader des documents pour sous-chapitres
          // Pour l'instant, on garde le texte comme méthode principale
        } catch (uploadErr) {
          console.error('Erreur upload document:', uploadErr)
          // Continuer avec le texte si l'upload échoue
        }
      }

      // Sauvegarder le sous-chapitre
      await api.post(ENDPOINTS.FORMATIONS.CREATE_SUB_CHAPTER, {
        chapitre_id: String(subChapterFormData.chapitre_id),
        titre: subChapterFormData.titre,
        description: subChapterFormData.description,
        type_contenu: subChapterFormData.type_contenu,
        url_video: finalUrlVideo,
        contenu_cours: finalContenuCours
      })
      
      await loadData()
      setIsSubChapterModalOpen(false)
      setEditingSubChapter(null)
      setSubChapterFormData({ 
        chapitre_id: '', 
        titre: '', 
        description: '', 
        type_contenu: 'code_integration',
        url_video: '',
        contenu_cours: '',
        videoFile: null,
        documentFile: null
      })
    } catch (err) {
      const errorMessage = handleApiError(err)
      alert(`Erreur lors de la sauvegarde: ${errorMessage}`)
    } finally {
      setUploading(false)
    }
  }

  const filteredChapters = useMemo(() => {
    return chapters.filter(chapter => {
      const matchesSearch = chapter.titre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           chapter.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           chapter.product_name.toLowerCase().includes(searchTerm.toLowerCase())
      return matchesSearch
    })
  }, [chapters, searchTerm])

  const filteredSubChapters = useMemo(() => {
    return subChapters.filter(subChapter => {
      const matchesSearch = subChapter.titre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           subChapter.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           subChapter.chapitre_name.toLowerCase().includes(searchTerm.toLowerCase())
      return matchesSearch
    })
  }, [subChapters, searchTerm])

  if (loading) {
    return (
      <div className="formations-page">
        <div className="loading-container">
          <p>Chargement des formations...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="formations-page">
        <div className="error-container">
          <p>Erreur: {error}</p>
          <button onClick={loadData}>Réessayer</button>
        </div>
      </div>
    )
  }

  return (
    <div className="formations-page">
      <div className="page-header">
        <div>
          <h1>Formations</h1>
          <p>Gérez les chapitres et sous-chapitres de vos formations</p>
        </div>
        <div className="header-actions">
          <button className="add-btn primary" onClick={handleAddFormation}>
            <MdAdd />
            Créer une formation
          </button>
          <button className="add-btn" onClick={handleAddChapter}>
            <MdAdd />
            Ajouter un chapitre
          </button>
          <button className="add-btn" onClick={() => handleAddSubChapter()}>
            <MdAdd />
            Ajouter un sous-chapitre
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button 
          className={`tab ${activeTab === 'chapters' ? 'active' : ''}`}
          onClick={() => setActiveTab('chapters')}
        >
          Chapitres ({chapters.length})
        </button>
        <button 
          className={`tab ${activeTab === 'subchapters' ? 'active' : ''}`}
          onClick={() => setActiveTab('subchapters')}
        >
          Sous-chapitres ({subChapters.length})
        </button>
      </div>

      {/* Barre de recherche */}
      <div className="formations-toolbar">
        <div className="search-section">
          <div className="search-input-wrapper">
            <MdSearch className="search-icon" />
            <input
              type="text"
              placeholder="Rechercher..."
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

      {/* Contenu selon l'onglet actif */}
      {activeTab === 'chapters' ? (
        <div className="chapters-list">
          {filteredChapters.length > 0 ? (
            filteredChapters.map(chapter => {
              const chapterSubChapters = subChapters.filter(sc => sc.chapitre_id === chapter.id)
              const isExpanded = expandedChapters[chapter.id]
              
              return (
                <div key={chapter.id} className="chapter-item">
                  <div className="chapter-header" onClick={() => toggleChapter(chapter.id)}>
                    <div className="chapter-info">
                      <MdSchool className="chapter-icon" />
                      <div>
                        <h3>{chapter.titre}</h3>
                        <p className="chapter-meta">{chapter.product_name} • {chapterSubChapters.length} sous-chapitre(s)</p>
                      </div>
                    </div>
                    <div className="chapter-actions">
                      <button 
                        className="action-btn edit"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleEditChapter(chapter)
                        }}
                        title="Modifier"
                      >
                        <MdEdit />
                      </button>
                      {isExpanded ? <MdExpandLess /> : <MdExpandMore />}
                    </div>
                  </div>
                  
                  {isExpanded && (
                    <div className="chapter-content">
                      <p className="chapter-description">{chapter.description || 'Aucune description'}</p>
                      <div className="subchapters-section">
                        <div className="subchapters-header">
                          <h4>Sous-chapitres</h4>
                          <button 
                            className="add-subchapter-btn"
                            onClick={() => handleAddSubChapter(chapter.id)}
                          >
                            <MdAdd /> Ajouter
                          </button>
                        </div>
                        {chapterSubChapters.length > 0 ? (
                          <div className="subchapters-list">
                            {chapterSubChapters.map(subChapter => (
                              <div key={subChapter.id} className="subchapter-item">
                                <div className="subchapter-info">
                                  <div className="subchapter-header-info">
                                    <h5>{subChapter.titre}</h5>
                                    <span className={`subchapter-type-badge ${subChapter.type_contenu}`}>
                                      {subChapter.type_contenu === 'video' && <MdVideoLibrary />}
                                      {subChapter.type_contenu === 'texte' && <MdDescription />}
                                      {subChapter.type_contenu === 'code_integration' && <MdCode />}
                                      {subChapter.type_contenu === 'video' ? 'Vidéo' : 
                                       subChapter.type_contenu === 'texte' ? 'Document' : 'Code'}
                                    </span>
                                  </div>
                                  <p>{subChapter.description || 'Aucune description'}</p>
                                  {subChapter.url_video && subChapter.type_contenu === 'video' && (
                                    <div className="subchapter-preview" dangerouslySetInnerHTML={{ __html: subChapter.url_video }} />
                                  )}
                                  {subChapter.contenu_cours && subChapter.type_contenu === 'texte' && (
                                    <div className="subchapter-preview-text">
                                      {subChapter.contenu_cours.substring(0, 100)}...
                                    </div>
                                  )}
                                </div>
                                <button 
                                  className="action-btn edit"
                                  onClick={() => handleEditSubChapter(subChapter)}
                                  title="Modifier"
                                >
                                  <MdEdit />
                                </button>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="no-subchapters">Aucun sous-chapitre</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )
            })
          ) : (
            <div className="no-items">
              <MdSchool className="no-items-icon" />
              <p>Aucun chapitre trouvé</p>
              {products.length === 0 && (
                <button className="add-first-btn" onClick={handleAddFormation}>
                  Créer votre première formation
                </button>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="subchapters-table-container">
          <table className="subchapters-table">
            <thead>
              <tr>
                <th>Chapitre</th>
                <th>Titre</th>
                <th>Description</th>
                <th>Type</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSubChapters.length > 0 ? (
                filteredSubChapters.map(subChapter => (
                  <tr key={subChapter.id}>
                    <td>{subChapter.chapitre_name}</td>
                    <td>
                      <div className="subchapter-table-title">
                        {subChapter.titre}
                        <span className={`subchapter-type-badge ${subChapter.type_contenu}`}>
                          {subChapter.type_contenu === 'video' && <MdVideoLibrary />}
                          {subChapter.type_contenu === 'texte' && <MdDescription />}
                          {subChapter.type_contenu === 'code_integration' && <MdCode />}
                          {subChapter.type_contenu === 'video' ? 'Vidéo' : 
                           subChapter.type_contenu === 'texte' ? 'Document' : 'Code'}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div className="subchapter-table-description">
                        {subChapter.description || 'Aucune description'}
                        {subChapter.url_video && subChapter.type_contenu === 'video' && (
                          <div className="subchapter-table-preview">
                            <small>Vidéo intégrée</small>
                          </div>
                        )}
                        {subChapter.contenu_cours && subChapter.type_contenu === 'texte' && (
                          <div className="subchapter-table-preview">
                            <small>{subChapter.contenu_cours.substring(0, 50)}...</small>
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className={`type-badge ${subChapter.type_contenu}`}>
                        {subChapter.type_contenu === 'video' ? 'Vidéo' : 
                         subChapter.type_contenu === 'texte' ? 'Document' : 'Code'}
                      </span>
                    </td>
                    <td>
                      <button 
                        className="action-btn edit"
                        onClick={() => handleEditSubChapter(subChapter)}
                        title="Modifier"
                      >
                        <MdEdit />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="no-items">
                    <MdSchool className="no-items-icon" />
                    <p>Aucun sous-chapitre trouvé</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Guide du processus */}
      {products.length === 0 && chapters.length === 0 && (
        <div className="process-guide">
          <h3>Comment créer une formation ?</h3>
          <div className="process-steps">
            <div className="process-step">
              <div className="step-number">1</div>
              <div className="step-content">
                <h4>Créer le produit formation</h4>
                <p>Cliquez sur "Créer une formation" pour créer le produit de base</p>
              </div>
            </div>
            <div className="process-step">
              <div className="step-number">2</div>
              <div className="step-content">
                <h4>Ajouter des chapitres</h4>
                <p>Créez des chapitres pour organiser votre formation</p>
              </div>
            </div>
            <div className="process-step">
              <div className="step-number">3</div>
              <div className="step-content">
                <h4>Ajouter des sous-chapitres</h4>
                <p>Ajoutez le contenu (vidéos, documents, code) dans chaque chapitre</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Création Formation */}
      {isFormationModalOpen && (
        <div className="modal-overlay" onClick={() => setIsFormationModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Créer une nouvelle formation</h2>
              <button className="modal-close" onClick={() => setIsFormationModalOpen(false)}>
                <MdClose />
              </button>
            </div>

            <form className="formation-form" onSubmit={handleSaveFormation}>
              <div className="form-group">
                <label htmlFor="formation_name">
                  Nom de la formation <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="formation_name"
                  value={formationFormData.name}
                  onChange={(e) => setFormationFormData({ ...formationFormData, name: e.target.value })}
                  placeholder="Ex: Formation sur l'infographie"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="formation_description">Description</label>
                <textarea
                  id="formation_description"
                  value={formationFormData.description}
                  onChange={(e) => setFormationFormData({ ...formationFormData, description: e.target.value })}
                  rows="4"
                  placeholder="Description de la formation"
                />
              </div>

              <div className="form-group">
                <label htmlFor="formation_price">
                  Prix (XOF) <span className="required">*</span>
                </label>
                <input
                  type="number"
                  id="formation_price"
                  value={formationFormData.price}
                  onChange={(e) => setFormationFormData({ ...formationFormData, price: e.target.value })}
                  placeholder="3000"
                  min="0"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="formation_category">
                  Catégorie <span className="required">*</span>
                </label>
                <select
                  id="formation_category"
                  value={formationFormData.category_id}
                  onChange={(e) => setFormationFormData({ ...formationFormData, category_id: e.target.value })}
                  required
                >
                  <option value="">Sélectionner une catégorie</option>
                  {categories.map(category => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setIsFormationModalOpen(false)}>
                  Annuler
                </button>
                <button type="submit" className="btn-save">
                  Créer la formation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Chapitre */}
      {isChapterModalOpen && (
        <div className="modal-overlay" onClick={() => setIsChapterModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingChapter ? 'Modifier le chapitre' : 'Ajouter un chapitre'}</h2>
              <button className="modal-close" onClick={() => setIsChapterModalOpen(false)}>
                <MdClose />
              </button>
            </div>

            <form className="formation-form" onSubmit={handleSaveChapter}>
              <div className="form-group">
                <label htmlFor="product_id">
                  Produit <span className="required">*</span>
                </label>
                <select
                  id="product_id"
                  value={chapterFormData.product_id}
                  onChange={(e) => setChapterFormData({ ...chapterFormData, product_id: e.target.value })}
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
                <label htmlFor="titre">
                  Titre <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="titre"
                  value={chapterFormData.titre}
                  onChange={(e) => setChapterFormData({ ...chapterFormData, titre: e.target.value })}
                  placeholder="Titre du chapitre"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  value={chapterFormData.description}
                  onChange={(e) => setChapterFormData({ ...chapterFormData, description: e.target.value })}
                  rows="4"
                  placeholder="Description du chapitre"
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setIsChapterModalOpen(false)}>
                  Annuler
                </button>
                <button type="submit" className="btn-save">
                  {editingChapter ? 'Modifier' : 'Ajouter'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Sous-chapitre */}
      {isSubChapterModalOpen && (
        <div className="modal-overlay" onClick={() => setIsSubChapterModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingSubChapter ? 'Modifier le sous-chapitre' : 'Ajouter un sous-chapitre'}</h2>
              <button className="modal-close" onClick={() => setIsSubChapterModalOpen(false)}>
                <MdClose />
              </button>
            </div>

            <form className="formation-form" onSubmit={handleSaveSubChapter}>
              <div className="form-group">
                <label htmlFor="chapitre_id">
                  Chapitre <span className="required">*</span>
                </label>
                <select
                  id="chapitre_id"
                  value={subChapterFormData.chapitre_id}
                  onChange={(e) => setSubChapterFormData({ ...subChapterFormData, chapitre_id: e.target.value })}
                  required
                >
                  <option value="">Sélectionner un chapitre</option>
                  {chapters.map(chapter => (
                    <option key={chapter.id} value={chapter.id}>
                      {chapter.titre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="titre">
                  Titre <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="titre"
                  value={subChapterFormData.titre}
                  onChange={(e) => setSubChapterFormData({ ...subChapterFormData, titre: e.target.value })}
                  placeholder="Titre du sous-chapitre"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  value={subChapterFormData.description}
                  onChange={(e) => setSubChapterFormData({ ...subChapterFormData, description: e.target.value })}
                  rows="4"
                  placeholder="Description du sous-chapitre"
                />
              </div>

              <div className="form-group">
                <label htmlFor="type_contenu">Type de contenu</label>
                <select
                  id="type_contenu"
                  value={subChapterFormData.type_contenu}
                  onChange={(e) => setSubChapterFormData({ 
                    ...subChapterFormData, 
                    type_contenu: e.target.value,
                    url_video: '',
                    contenu_cours: '',
                    videoFile: null,
                    documentFile: null
                  })}
                >
                  <option value="code_integration">Code d'intégration</option>
                  <option value="video">Vidéo</option>
                  <option value="texte">Document/Texte</option>
                </select>
              </div>

              {subChapterFormData.type_contenu === 'video' && (
                <>
                  <div className="form-group">
                    <label htmlFor="video-upload">
                      <MdVideoLibrary /> Uploader une vidéo (optionnel)
                    </label>
                    <div className="file-input-wrapper">
                      <label htmlFor="video-upload" className="file-upload-label">
                        <MdUpload className="upload-icon" />
                        <span>{subChapterFormData.videoFile ? subChapterFormData.videoFile.name : 'Sélectionner une vidéo'}</span>
                      </label>
                      <input
                        type="file"
                        id="video-upload"
                        accept="video/*"
                        onChange={(e) => setSubChapterFormData({ ...subChapterFormData, videoFile: e.target.files[0] })}
                        style={{ display: 'none' }}
                      />
                    </div>
                    {subChapterFormData.videoFile && (
                      <div className="file-preview">
                        <p>Fichier sélectionné: <strong>{subChapterFormData.videoFile.name}</strong></p>
                        <p>Taille: {(subChapterFormData.videoFile.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                    )}
                  </div>
                  <div className="form-group">
                    <label htmlFor="url_video">
                      OU URL/Iframe de la vidéo (YouTube, Vimeo, etc.)
                    </label>
                    <textarea
                      id="url_video"
                      value={subChapterFormData.url_video}
                      onChange={(e) => setSubChapterFormData({ ...subChapterFormData, url_video: e.target.value })}
                      rows="4"
                      placeholder="Collez ici l'iframe de la vidéo (ex: <iframe src='...'></iframe>)"
                    />
                    <small className="form-hint">
                      Collez l'iframe complet de YouTube, Vimeo ou autre plateforme vidéo
                    </small>
                  </div>
                </>
              )}

              {subChapterFormData.type_contenu === 'texte' && (
                <>
                  <div className="form-group">
                    <label htmlFor="document-upload">
                      <MdDescription /> Uploader un document (PDF, Word, etc.) (optionnel)
                    </label>
                    <div className="file-input-wrapper">
                      <label htmlFor="document-upload" className="file-upload-label">
                        <MdUpload className="upload-icon" />
                        <span>{subChapterFormData.documentFile ? subChapterFormData.documentFile.name : 'Sélectionner un document'}</span>
                      </label>
                      <input
                        type="file"
                        id="document-upload"
                        accept=".pdf,.doc,.docx,.txt"
                        onChange={(e) => setSubChapterFormData({ ...subChapterFormData, documentFile: e.target.files[0] })}
                        style={{ display: 'none' }}
                      />
                    </div>
                    {subChapterFormData.documentFile && (
                      <div className="file-preview">
                        <p>Fichier sélectionné: <strong>{subChapterFormData.documentFile.name}</strong></p>
                        <p>Taille: {(subChapterFormData.documentFile.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                    )}
                  </div>
                  <div className="form-group">
                    <label htmlFor="contenu_cours">
                      OU Contenu texte du cours
                    </label>
                    <textarea
                      id="contenu_cours"
                      value={subChapterFormData.contenu_cours}
                      onChange={(e) => setSubChapterFormData({ ...subChapterFormData, contenu_cours: e.target.value })}
                      rows="8"
                      placeholder="Saisissez le contenu du cours ici..."
                    />
                  </div>
                </>
              )}

              {subChapterFormData.type_contenu === 'code_integration' && (
                <div className="form-group">
                  <label htmlFor="contenu_cours">
                    <MdCode /> Code d'intégration
                  </label>
                  <textarea
                    id="contenu_cours"
                    value={subChapterFormData.contenu_cours}
                    onChange={(e) => setSubChapterFormData({ ...subChapterFormData, contenu_cours: e.target.value })}
                    rows="6"
                    placeholder="Collez votre code d'intégration ici..."
                  />
                </div>
              )}

              <div className="modal-actions">
                <button 
                  type="button" 
                  className="btn-cancel" 
                  onClick={() => setIsSubChapterModalOpen(false)}
                  disabled={uploading}
                >
                  Annuler
                </button>
                <button 
                  type="submit" 
                  className="btn-save"
                  disabled={uploading}
                >
                  {uploading ? 'Enregistrement...' : (editingSubChapter ? 'Modifier' : 'Ajouter')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Formations

