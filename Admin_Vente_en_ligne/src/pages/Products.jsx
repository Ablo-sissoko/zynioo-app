import { useState, useMemo, useEffect } from 'react'
import { 
  MdAdd, 
  MdSearch, 
  MdImage,
  MdFilterList,
  MdClose,
  MdUpload,
  MdSchool,
  MdExpandMore,
  MdExpandLess,
  MdVideoLibrary,
  MdDescription,
  MdCode,
  MdVisibility,
  MdVisibilityOff
} from 'react-icons/md'
import api from '../api/config/axios'
import axios from 'axios'
import { ENDPOINTS, CLE_PUBLIC } from '../api/config/constants'
import { handleApiError } from '../api/utils/errorHandler'
import ProductModal from '../components/ProductModal'
import './Products.css'

function Products() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState(['Tous'])
  const [categoriesMap, setCategoriesMap] = useState({}) // Map nom -> id
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('Tous')
  const [currentPage, setCurrentPage] = useState(1)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [showFilters, setShowFilters] = useState(false)
  const [isFileModalOpen, setIsFileModalOpen] = useState(false)
  const [selectedProductForFile, setSelectedProductForFile] = useState(null)
  const [fileFormData, setFileFormData] = useState({ type: 'banner', file: null })
  const [uploading, setUploading] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState(null) // Produit sélectionné pour voir les détails
  const [viewMode, setViewMode] = useState('all') // 'all', 'files', 'chapters'
  const [chapters, setChapters] = useState([])
  const [subChapters, setSubChapters] = useState([])
  const [expandedChapters, setExpandedChapters] = useState({})
  const [isChapterModalOpen, setIsChapterModalOpen] = useState(false)
  const [isSubChapterModalOpen, setIsSubChapterModalOpen] = useState(false)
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
  const itemsPerPage = 10

  // Charger les données depuis l'API
  useEffect(() => {
    loadData()
  }, [])

  // Charger les chapitres et sous-chapitres quand un produit est sélectionné
  useEffect(() => {
    if (selectedProduct) {
      loadChaptersData()
    }
  }, [selectedProduct])

  const loadData = async () => {
    setLoading(true)
    setError(null)
    
    try {
      // Charger les produits avec cle_public
      const productsData = await api.post(ENDPOINTS.PRODUCTS.READ, { cle_public: CLE_PUBLIC })
      
      // Parser la réponse de l'API
      const apiResponse = productsData?.data || productsData
      const productsList = apiResponse?.success 
        ? (apiResponse.data || [])
        : (Array.isArray(apiResponse) ? apiResponse : (apiResponse?.data || []))
      
      // Extraire les catégories uniques depuis les produits
      const categoriesSet = new Set()
      const categoriesMapData = {} // Map id -> name pour référence
      const categoriesMapNameToId = {} // Map name -> id pour le formulaire
      
      productsList.forEach(item => {
        const categoryId = item.category_id || item.categories_id || null
        // Le backend retourne categories_name dans chaque produit
        const categoryName = item.categories_name 
          || item.category_name 
          || item.category 
          || item.category?.name
          || null
        
        if (categoryName) {
          categoriesSet.add(categoryName)
          if (categoryId) {
            categoriesMapData[categoryId] = categoryName
            categoriesMapNameToId[categoryName] = categoryId
          }
        }
      })
      
      // Créer la liste des catégories
      const categoriesList = Array.from(categoriesSet).sort()
      setCategories(['Tous', ...categoriesList])
      setCategoriesMap(categoriesMapNameToId)
      
      // Transformer les données de l'API au format attendu - inclure TOUS les champs
      const transformedProducts = productsList.map((item, index) => {
        const categoryId = item.category_id || item.categories_id || null
        // Utiliser directement le nom de catégorie depuis le produit (categories_name)
        const categoryName = item.categories_name 
          || item.category_name 
          || item.category 
          || item.category?.name
          || 'Non catégorisé'
        
        return {
          id: item.id || item.product_id || index + 1,
          title: item.name || item.title || 'Produit sans nom',
          description: item.description || '',
          long_description: item.long_description || null,
          price: parseFloat(item.price) || 0, // Prix normal/original
          discount_price: item.discount_price ? parseFloat(item.discount_price) : null, // Prix réduit/promotionnel
          originalPrice: parseFloat(item.price) || 0, // Le prix original est toujours le prix normal
          discount: item.discount_price ? Math.round(((parseFloat(item.price) - parseFloat(item.discount_price)) / parseFloat(item.price)) * 100) : 0,
          image: item.banner_url || item.banner || item.image_url || item.images?.[0] || 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=400&h=300&fit=crop',
          image_banner: item.banner_url || null,
          image_url: item.image_url || null,
          category: categoryName,
          category_id: categoryId,
          type: item.type || 'telechargeable',
          modele_tarification: item.modele_tarification || 'prix_unique',
          file_url: item.file_url || null,
          file_size: item.file_size || null,
          duration: item.duration || null,
          instructor: item.instructor || null,
          sales: parseInt(item.sales) || 0,
          status: item.is_active === 1 || item.is_active === true || item.status === 'published' ? 'published' : 'draft',
          is_featured: item.is_featured === 1 || item.is_featured === true || false,
          is_active: item.is_active !== undefined ? (item.is_active === 1 || item.is_active === true) : true,
          seo_title: item.seo_title || null,
          seo_description: item.seo_description || null,
          seo_slug: item.seo_slug || null,
          seo_keywords: item.seo_keywords || null,
          created_at: item.created_at || item.createdAt || new Date().toISOString().split('T')[0],
          updated_at: item.updated_at || item.updatedAt || null
        }
      })
      
      setProducts(transformedProducts)
    } catch (err) {
      const errorMessage = handleApiError(err)
      setError(errorMessage)
      console.error('Erreur lors du chargement des produits:', err)
    } finally {
      setLoading(false)
    }
  }

  // Filtrer et rechercher les produits
  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesSearch = product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           product.description.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesCategory = selectedCategory === 'Tous' || product.category === selectedCategory
      return matchesSearch && matchesCategory
    })
  }, [products, searchTerm, selectedCategory])

  // Pagination
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage)
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  const handleAddProduct = () => {
    setEditingProduct(null)
    setIsModalOpen(true)
  }


  const handleStatusChange = async (productId, newStatus) => {
    try {
      // Mettre à jour le statut via API
      const apiData = {
        id: String(productId),
        is_active: newStatus === 'published' ? '1' : '0',
        cle_public: CLE_PUBLIC
      }
      
      const response = await api.post(ENDPOINTS.PRODUCTS.CREATE, apiData)
      
      // Vérifier la réponse et mettre à jour localement
      if (response?.data?.success !== false) {
        setProducts(products.map(p => 
          p.id === productId ? { ...p, status: newStatus, is_active: newStatus === 'published' } : p
        ))
      } else {
        throw new Error(response?.data?.message || 'Erreur lors du changement de statut')
      }
    } catch (err) {
      const errorMessage = handleApiError(err)
      alert(`Erreur lors du changement de statut: ${errorMessage}`)
    }
  }

  const toggleProductStatus = async (product) => {
    const newStatus = product.status === 'published' ? 'draft' : 'published'
    await handleStatusChange(product.id, newStatus)
  }

  const handleSaveProduct = async (productData) => {
    try {
      // Préparer les données selon l'API
      const apiData = {
        name: productData.title, // L'API attend 'name', pas 'title'
        description: productData.description,
        price: String(productData.price || 0), // Convertir en string
        type: productData.type || 'telechargeable',
        modele_tarification: productData.modele_tarification || 'prix_unique',
        category_id: String(categoriesMap[productData.category] || productData.category_id || '1'),
        is_active: productData.status === 'published' ? '1' : '0', // Important: ajouter is_active
        cle_public: CLE_PUBLIC
      }
      
      // Ajouter les champs optionnels
      const optionalFields = [
        'long_description',
        'discount_price',
        'seo_title',
        'seo_description',
        'seo_slug',
        'seo_keywords',
        'duration',
        'instructor',
        'is_featured',
        'file_url',
        'file_size'
      ]
      
      optionalFields.forEach(field => {
        if (productData[field] !== undefined && productData[field] !== null && productData[field] !== '') {
          apiData[field] = typeof productData[field] === 'number' 
            ? String(productData[field]) 
            : productData[field]
        }
      })
      
      // Créer uniquement (pas de modification)
      const response = await api.post(ENDPOINTS.PRODUCTS.CREATE, apiData)
      
      // Vérifier la réponse
      if (response?.data?.success !== false) {
        await loadData()
        setIsModalOpen(false)
        setEditingProduct(null)
      } else {
        throw new Error(response?.data?.message || 'Erreur lors de la sauvegarde')
      }
    } catch (err) {
      const errorMessage = handleApiError(err)
      alert(`Erreur lors de la sauvegarde: ${errorMessage}`)
    }
  }

  const loadChaptersData = async () => {
    if (!selectedProduct) return
    
    try {
      // Charger les chapitres
      const chaptersData = await api.post(ENDPOINTS.FORMATIONS.READ_CHAPTERS, {})
      const chaptersList = Array.isArray(chaptersData?.data || chaptersData) 
        ? (chaptersData.data || chaptersData)
        : []
      
      const transformedChapters = chaptersList
        .filter(item => String(item.product_id) === String(selectedProduct.id))
        .map((item, index) => ({
          id: item.id || item.chapitre_id || index + 1,
          product_id: item.product_id,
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
      
      const transformedSubChapters = subChaptersList
        .filter(item => transformedChapters.some(c => String(c.id) === String(item.chapitre_id)))
        .map((item, index) => ({
          id: item.id || item.sous_chapitre_id || index + 1,
          chapitre_id: item.chapitre_id,
          chapitre_name: transformedChapters.find(c => String(c.id) === String(item.chapitre_id))?.titre || 'Chapitre inconnu',
          titre: item.titre || item.title || '',
          description: item.description || '',
          type_contenu: item.type_contenu || 'code_integration',
          url_video: item.url_video || '',
          contenu_cours: item.contenu_cours || '',
          createdAt: item.created_at || item.createdAt || new Date().toISOString().split('T')[0]
        }))
      
      setSubChapters(transformedSubChapters)
    } catch (err) {
      console.error('Erreur lors du chargement des chapitres:', err)
    }
  }

  const handleManageFiles = (product) => {
    setSelectedProductForFile(product)
    setFileFormData({ type: 'banner', file: null })
    setIsFileModalOpen(true)
  }

  const handleViewProductFiles = (product) => {
    setSelectedProduct(product)
    setViewMode('files')
  }

  const handleViewProductChapters = (product) => {
    setSelectedProduct(product)
    setViewMode('chapters')
    loadChaptersData()
  }

  const handleCloseProductDetails = () => {
    setSelectedProduct(null)
    setChapters([])
    setSubChapters([])
    setExpandedChapters({})
    setViewMode('all')
  }

  const toggleChapter = (chapterId) => {
    setExpandedChapters(prev => ({
      ...prev,
      [chapterId]: !prev[chapterId]
    }))
  }

  const handleAddChapter = () => {
    if (!selectedProduct) return
    setChapterFormData({ product_id: String(selectedProduct.id), titre: '', description: '' })
    setIsChapterModalOpen(true)
  }


  const handleAddSubChapter = (chapterId = null) => {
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


  const handleSaveChapter = async (e) => {
    e.preventDefault()
    
    try {
      await api.post(ENDPOINTS.FORMATIONS.CREATE_CHAPTER, {
        product_id: String(chapterFormData.product_id),
        titre: chapterFormData.titre,
        description: chapterFormData.description
      })
      
      await loadChaptersData()
      setIsChapterModalOpen(false)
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
      // Préparer les données selon le type de contenu
      // L'API accepte les deux champs (url_video et contenu_cours) même si l'un est vide
      const apiData = {
        chapitre_id: String(subChapterFormData.chapitre_id),
        titre: subChapterFormData.titre,
        description: subChapterFormData.description || '',
        type_contenu: subChapterFormData.type_contenu,
        url_video: subChapterFormData.type_contenu === 'url' ? (subChapterFormData.url_video || '') : '',
        contenu_cours: subChapterFormData.type_contenu === 'code_integration' ? (subChapterFormData.contenu_cours || '') : ''
      }
      
      await api.post(ENDPOINTS.FORMATIONS.CREATE_SUB_CHAPTER, apiData)
      
      await loadChaptersData()
      setIsSubChapterModalOpen(false)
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

  const handleFileUpload = async (e) => {
    e.preventDefault()
    
    if (!fileFormData.file || !selectedProductForFile) {
      alert('Veuillez sélectionner un fichier')
      return
    }

    setUploading(true)
    try {
      // Créer FormData pour l'upload
      const formData = new FormData()
      formData.append('product_id', String(selectedProductForFile.id))
      formData.append('type', fileFormData.type)
      
      // Ajouter le fichier avec la clé appropriée selon le type
      const fileKey = fileFormData.type === 'banner' ? 'banner' : 
                     fileFormData.type === 'image' ? 'image' : 'document'
      formData.append(fileKey, fileFormData.file)

  
      await api.post(ENDPOINTS.PRODUCTS.ADD_FILE, formData)

      alert('Fichier uploadé avec succès!')
      
      setIsFileModalOpen(false)
      setSelectedProductForFile(null)
      setFileFormData({ type: 'banner', file: null })

      // Recharger les données pour voir les changements
      await loadData()

    } catch (err) {
      const errorMessage = handleApiError(err)
      alert(`Erreur lors de l'upload: ${errorMessage}`)
    } finally {
      setUploading(false)
    }
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF'
    }).format(amount)
  }

  const getStatusColor = (status) => {
    const colors = {
      published: '#10b981',
      draft: '#f59e0b'
    }
    return colors[status] || '#64748b'
  }

  const getStatusLabel = (status) => {
    const labels = {
      published: 'Publié',
      draft: 'Brouillon'
    }
    return labels[status] || status
  }

  if (loading) {
    return (
      <div className="products-page">
        <div className="loading-container">
          <p>Chargement des produits...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="products-page">
        <div className="error-container">
          <p>Erreur: {error}</p>
          <button onClick={loadData}>Réessayer</button>
        </div>
      </div>
    )
  }

  return (
    <div className="products-page">
      <div className="page-header">
        <div>
          <h1>Produits</h1>
          <p>Gérez votre catalogue de produits</p>
        </div>
        <button className="add-product-btn" onClick={handleAddProduct}>
          <MdAdd />
          Ajouter un produit
        </button>
      </div>

      {/* Barre de recherche et filtres */}
      <div className="products-toolbar">
        <div className="search-section">
          <div className="search-input-wrapper">
            <MdSearch className="search-icon" />
            <input
              type="text"
              placeholder="Rechercher un produit..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value)
                setCurrentPage(1)
              }}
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
                <label>Catégorie</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => {
                    setSelectedCategory(e.target.value)
                    setCurrentPage(1)
                  }}
                  className="filter-select"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Statistiques rapides */}
      <div className="products-stats">
        <div className="stat-item">
          <span className="stat-label">Total produits:</span>
          <span className="stat-value">{products.length}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Résultats:</span>
          <span className="stat-value">{filteredProducts.length}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Publiés:</span>
          <span className="stat-value">
            {products.filter(p => p.status === 'published').length}
          </span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Brouillons:</span>
          <span className="stat-value">
            {products.filter(p => p.status === 'draft').length}
          </span>
        </div>
      </div>

      {/* Tableau des produits */}
      <div className="products-table-container">
        <table className="products-table">
          <thead>
            <tr>
              <th>Produit</th>
              <th>Catégorie</th>
              <th>Prix</th>
              <th>Ventes</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedProducts.length > 0 ? (
              paginatedProducts.map(product => (
                <tr key={product.id}>
                  <td>
                    <div className="product-info-cell">
                      <div className="product-image-small">
                        <img src={product.image} alt={product.title} />
                        {product.discount > 0 && (
                          <div className="product-discount-badge-small">
                            -{product.discount}%
                          </div>
                        )}
                      </div>
                      <div className="product-details-cell">
                        <div className="product-title-cell">{product.title}</div>
                        <div className="product-description-cell">{product.description}</div>
                        <div className="product-category-inline">
                          <span className="product-category-badge-small">{product.category}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="product-category-badge">{product.category}</div>
                  </td>
                  <td>
                    <div className="product-pricing-cell">
                      <div className="product-price-cell">{formatCurrency(product.price)}</div>
                      {product.originalPrice > product.price && (
                        <div className="product-original-price-cell">
                          {formatCurrency(product.originalPrice)}
                        </div>
                      )}
                    </div>
                  </td>
                  <td>
                    <div className="sales-cell">{product.sales}</div>
                  </td>
                  <td>
                    <button
                      className={`status-toggle ${product.status === 'published' ? 'published' : 'draft'}`}
                      onClick={() => toggleProductStatus(product)}
                      title={product.status === 'published' ? 'Masquer le produit' : 'Publier le produit'}
                    >
                      {product.status === 'published' ? <MdVisibility /> : <MdVisibilityOff />}
                      <span>{getStatusLabel(product.status)}</span>
                    </button>
                  </td>
                  <td>
                    <div className="product-actions-cell">
                      <button 
                        className="action-btn view"
                        onClick={() => handleViewProductFiles(product)}
                        title="Voir les fichiers"
                      >
                        <MdImage />
                      </button>
                      {product.type === 'formation' && (
                        <button 
                          className="action-btn view"
                          onClick={() => handleViewProductChapters(product)}
                          title="Voir les chapitres"
                        >
                          <MdSchool />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="no-products">
                  <MdImage className="no-products-icon" />
                  <p>Aucun produit trouvé</p>
                  <button className="add-first-product" onClick={handleAddProduct}>
                    Ajouter votre premier produit
                  </button>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination">
          <button
            className="pagination-btn"
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
          >
            Précédent
          </button>
          
          <div className="pagination-info">
            Page {currentPage} sur {totalPages}
          </div>
          
          <button
            className="pagination-btn"
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
          >
            Suivant
          </button>
        </div>
      )}

      {/* Modal d'ajout/modification */}
      {isModalOpen && (
        <ProductModal
          product={editingProduct}
          onClose={() => {
            setIsModalOpen(false)
            setEditingProduct(null)
          }}
          onSave={handleSaveProduct}
          categories={categories.filter(c => c !== 'Tous')}
          categoriesMap={categoriesMap}
        />
      )}

      {/* Vue détaillée du produit */}
      {selectedProduct && (
        <div className="product-details-overlay" onClick={handleCloseProductDetails}>
          <div className="product-details-content" onClick={(e) => e.stopPropagation()}>
            <div className="product-details-header">
              <div>
                <h2>{selectedProduct.title}</h2>
                <p className="product-details-meta">
                  {selectedProduct.category} • {selectedProduct.type || 'Produit'}
                </p>
              </div>
              <button className="close-details-btn" onClick={handleCloseProductDetails}>
                <MdClose />
              </button>
            </div>

            {/* Section Chapitres - Affichée si viewMode est 'chapters' */}
            {viewMode === 'chapters' && (
              <div className="formation-content">
                <div className="formation-header-actions">
                  <button className="add-chapter-btn" onClick={handleAddChapter}>
                    <MdAdd /> Ajouter un chapitre
                  </button>
                </div>

                <div className="chapters-list">
                  {chapters.length > 0 ? (
                    chapters.map(chapter => {
                      const chapterSubChapters = subChapters.filter(sc => sc.chapitre_id === chapter.id)
                      const isExpanded = expandedChapters[chapter.id]
                      
                      return (
                        <div key={chapter.id} className="chapter-item">
                          <div className="chapter-header" onClick={() => toggleChapter(chapter.id)}>
                            <div className="chapter-info">
                              <MdSchool className="chapter-icon" />
                              <div>
                                <h3>{chapter.titre}</h3>
                                <p className="chapter-meta">{chapterSubChapters.length} sous-chapitre(s)</p>
                              </div>
                            </div>
                            <div className="chapter-actions">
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
                                              {subChapter.type_contenu === 'url' && <MdVideoLibrary />}
                                              {subChapter.type_contenu === 'code_integration' && <MdCode />}
                                              {subChapter.type_contenu === 'url' ? 'Vidéo' : 'Code'}
                                            </span>
                                          </div>
                                          <p>{subChapter.description || 'Aucune description'}</p>
                                        </div>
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
                    <div className="no-chapters">
                      <MdSchool className="no-chapters-icon" />
                      <p>Aucun chapitre pour ce produit</p>
                      <button className="add-first-chapter" onClick={handleAddChapter}>
                        Ajouter le premier chapitre
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Section Fichiers - Affichée si viewMode est 'files' */}
            {viewMode === 'files' && (
              <div className="product-files-content">
                <div className="files-header">
                  <h3>Fichiers du produit</h3>
                  <button className="add-file-btn" onClick={() => handleManageFiles(selectedProduct)}>
                    <MdUpload /> Ajouter un fichier
                  </button>
                </div>
                <p className="files-info">Vous pouvez ajouter des fichiers (images, documents) à ce produit.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal de gestion des fichiers */}
      {isFileModalOpen && selectedProductForFile && (
        <div className="modal-overlay" onClick={() => setIsFileModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Gérer les fichiers - {selectedProductForFile.title}</h2>
              <button className="modal-close" onClick={() => setIsFileModalOpen(false)}>
                <MdClose />
              </button>
            </div>

            <form className="file-upload-form" onSubmit={handleFileUpload}>
              <div className="form-group">
                <label htmlFor="file-type">
                  Type de fichier <span className="required">*</span>
                </label>
                <select
                  id="file-type"
                  value={fileFormData.type}
                  onChange={(e) => setFileFormData({ ...fileFormData, type: e.target.value })}
                  required
                >
                  <option value="banner">Bannière</option>
                  <option value="image">Image</option>
                  <option value="document">Document</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="file-input">
                  Fichier <span className="required">*</span>
                </label>
                <div className="file-input-wrapper">
                  <label htmlFor="file-input" className="file-upload-label">
                    <MdUpload className="upload-icon" />
                    <span>{fileFormData.file ? fileFormData.file.name : 'Sélectionner un fichier'}</span>
                  </label>
                  <input
                    type="file"
                    id="file-input"
                    accept={fileFormData.type === 'document' ? '.pdf,.doc,.docx' : 'image/*'}
                    onChange={(e) => setFileFormData({ ...fileFormData, file: e.target.files[0] })}
                    required
                    style={{ display: 'none' }}
                  />
                </div>
                {fileFormData.file && (
                  <div className="file-preview">
                    <p>Fichier sélectionné: <strong>{fileFormData.file.name}</strong></p>
                    <p>Taille: {(fileFormData.file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                )}
              </div>

              <div className="modal-actions">
                <button 
                  type="button" 
                  className="btn-cancel" 
                  onClick={() => setIsFileModalOpen(false)}
                  disabled={uploading}
                >
                  Annuler
                </button>
                <button 
                  type="submit" 
                  className="btn-save"
                  disabled={uploading || !fileFormData.file}
                >
                  {uploading ? 'Upload en cours...' : 'Uploader'}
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
              <h2>Ajouter un chapitre</h2>
              <button className="modal-close" onClick={() => setIsChapterModalOpen(false)}>
                <MdClose />
              </button>
            </div>

            <form className="formation-form" onSubmit={handleSaveChapter}>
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
                  Ajouter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Sous-chapitre */}
      {isSubChapterModalOpen && (
        <div className="modal-overlay" onClick={() => setIsSubChapterModalOpen(false)}>
          <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Ajouter un sous-chapitre</h2>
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
                  <option value="url">Vidéo (URL/Iframe)</option>
                </select>
              </div>

              {subChapterFormData.type_contenu === 'url' && (
                <div className="form-group">
                  <label htmlFor="url_video">
                    <MdVideoLibrary /> URL/Iframe de la vidéo (YouTube, Vimeo, etc.) <span className="required">*</span>
                  </label>
                  <textarea
                    id="url_video"
                    value={subChapterFormData.url_video}
                    onChange={(e) => setSubChapterFormData({ ...subChapterFormData, url_video: e.target.value })}
                    rows="6"
                    placeholder="Collez ici l'iframe de la vidéo (ex: <iframe src='...'></iframe>)"
                    required
                  />
                  <small className="form-hint">
                    Collez l'iframe complet de YouTube, Vimeo ou autre plateforme vidéo
                  </small>
                </div>
              )}


              {subChapterFormData.type_contenu === 'code_integration' && (
                <div className="form-group">
                  <label htmlFor="contenu_cours">
                    <MdCode /> Code d'intégration <span className="required">*</span>
                  </label>
                  <textarea
                    id="contenu_cours"
                    value={subChapterFormData.contenu_cours}
                    onChange={(e) => setSubChapterFormData({ ...subChapterFormData, contenu_cours: e.target.value })}
                    rows="8"
                    placeholder="Collez votre code d'intégration ici..."
                    required
                  />
                  <small className="form-hint">
                    Collez votre code HTML, JavaScript ou autre code d'intégration
                  </small>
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
                  {uploading ? 'Enregistrement...' : 'Ajouter'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Products
