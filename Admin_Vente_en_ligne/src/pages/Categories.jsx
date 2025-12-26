import { useState, useMemo, useEffect } from 'react'
import { 
  MdAdd, 
  MdSearch, 
  MdEdit, 
  MdDelete,
  MdCategory,
  MdClose
} from 'react-icons/md'
import api from '../api/config/axios'
import { ENDPOINTS } from '../api/config/constants'
import { handleApiError } from '../api/utils/errorHandler'
import './Categories.css'

function Categories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [formData, setFormData] = useState({ name: '', description: '' })
  const itemsPerPage = 10

  // Charger les données depuis l'API
  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    setError(null)
    
    try {
      // Appel API direct pour récupérer les catégories
      const categoriesData = await api.post(ENDPOINTS.CATEGORIES.READ, {})
      const categoriesList = Array.isArray(categoriesData?.data || categoriesData) 
        ? (categoriesData.data || categoriesData)
        : []
      
      // Transformer les données de l'API au format attendu
      const transformedCategories = categoriesList.map((item, index) => ({
        id: item.id || item.category_id || index + 1,
        name: item.name || 'Catégorie sans nom',
        description: item.description || '',
        createdAt: item.created_at || item.createdAt || new Date().toISOString().split('T')[0],
        status: item.status || 'active'
      }))
      
      setCategories(transformedCategories)
    } catch (err) {
      const errorMessage = handleApiError(err)
      setError(errorMessage)
      console.error('Erreur lors du chargement des catégories:', err)
    } finally {
      setLoading(false)
    }
  }

  // Filtrer et rechercher les catégories
  const filteredCategories = useMemo(() => {
    return categories.filter(category => {
      const matchesSearch = category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           category.description.toLowerCase().includes(searchTerm.toLowerCase())
      return matchesSearch
    })
  }, [categories, searchTerm])

  // Pagination
  const totalPages = Math.ceil(filteredCategories.length / itemsPerPage)
  const paginatedCategories = filteredCategories.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  const handleAddCategory = () => {
    setEditingCategory(null)
    setFormData({ name: '', description: '' })
    setIsModalOpen(true)
  }

  const handleEditCategory = (category) => {
    setEditingCategory(category)
    setFormData({
      name: category.name,
      description: category.description
    })
    setIsModalOpen(true)
  }

  const handleDeleteCategory = async (categoryId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette catégorie ?')) {
      try {
        // Appel API direct pour supprimer
        await api.post(ENDPOINTS.CATEGORIES.DELETE, { id: String(categoryId) })
        setCategories(categories.filter(c => c.id !== categoryId))
        // Réinitialiser la page si nécessaire
        if (paginatedCategories.length === 1 && currentPage > 1) {
          setCurrentPage(currentPage - 1)
        }
      } catch (err) {
        const errorMessage = handleApiError(err)
        alert(`Erreur lors de la suppression: ${errorMessage}`)
      }
    }
  }

  const handleSaveCategory = async (e) => {
    e.preventDefault()
    
    try {
      // Appel API direct pour créer/modifier
      if (editingCategory) {
        // Pour la modification, on utilise le même endpoint (à adapter selon l'API)
        await api.post(ENDPOINTS.CATEGORIES.CREATE, {
          id: String(editingCategory.id),
          name: formData.name,
          description: formData.description
        })
      } else {
        await api.post(ENDPOINTS.CATEGORIES.CREATE, {
          name: formData.name,
          description: formData.description
        })
      }
      
      // Recharger les données
      await loadData()
      setIsModalOpen(false)
      setEditingCategory(null)
      setFormData({ name: '', description: '' })
    } catch (err) {
      const errorMessage = handleApiError(err)
      alert(`Erreur lors de la sauvegarde: ${errorMessage}`)
    }
  }

  if (loading) {
    return (
      <div className="categories-page">
        <div className="loading-container">
          <p>Chargement des catégories...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="categories-page">
        <div className="error-container">
          <p>Erreur: {error}</p>
          <button onClick={loadData}>Réessayer</button>
        </div>
      </div>
    )
  }

  return (
    <div className="categories-page">
      <div className="page-header">
        <div>
          <h1>Catégories</h1>
          <p>Gérez vos catégories de produits</p>
        </div>
        <button className="add-category-btn" onClick={handleAddCategory}>
          <MdAdd />
          Ajouter une catégorie
        </button>
      </div>

      {/* Barre de recherche */}
      <div className="categories-toolbar">
        <div className="search-section">
          <div className="search-input-wrapper">
            <MdSearch className="search-icon" />
            <input
              type="text"
              placeholder="Rechercher une catégorie..."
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
      </div>

      {/* Statistiques rapides */}
      <div className="categories-stats">
        <div className="stat-item">
          <span className="stat-label">Total catégories:</span>
          <span className="stat-value">{categories.length}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Résultats:</span>
          <span className="stat-value">{filteredCategories.length}</span>
        </div>
      </div>

      {/* Tableau des catégories */}
      <div className="categories-table-container">
        <table className="categories-table">
          <thead>
            <tr>
              <th>Nom</th>
              <th>Description</th>
              <th>Date de création</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedCategories.length > 0 ? (
              paginatedCategories.map(category => (
                <tr key={category.id}>
                  <td>
                    <div className="category-info-cell">
                      <MdCategory className="category-icon" />
                      <span className="category-name">{category.name}</span>
                    </div>
                  </td>
                  <td>
                    <div className="category-description-cell">
                      {category.description || 'Aucune description'}
                    </div>
                  </td>
                  <td>
                    <div className="category-date-cell">
                      {new Date(category.createdAt).toLocaleDateString('fr-FR')}
                    </div>
                  </td>
                  <td>
                    <div className="category-actions-cell">
                      <button 
                        className="action-btn edit"
                        onClick={() => handleEditCategory(category)}
                        title="Modifier"
                      >
                        <MdEdit />
                      </button>
                      <button 
                        className="action-btn delete"
                        onClick={() => handleDeleteCategory(category.id)}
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
                <td colSpan="4" className="no-categories">
                  <MdCategory className="no-categories-icon" />
                  <p>Aucune catégorie trouvée</p>
                  <button className="add-first-category" onClick={handleAddCategory}>
                    Ajouter votre première catégorie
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
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingCategory ? 'Modifier la catégorie' : 'Ajouter une catégorie'}</h2>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}>
                <MdClose />
              </button>
            </div>

            <form className="category-form" onSubmit={handleSaveCategory}>
              <div className="form-group">
                <label htmlFor="name">
                  Nom <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Nom de la catégorie"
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
                  placeholder="Description de la catégorie"
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setIsModalOpen(false)}>
                  Annuler
                </button>
                <button type="submit" className="btn-save">
                  {editingCategory ? 'Modifier' : 'Ajouter'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Categories

