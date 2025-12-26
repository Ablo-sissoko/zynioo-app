import { useState, useMemo, useEffect } from 'react'
import { 
  MdAdd, 
  MdSearch, 
  MdEdit, 
  MdDelete,
  MdHelpOutline,
  MdClose,
  MdExpandMore,
  MdExpandLess
} from 'react-icons/md'
import api from '../api/config/axios'
import { ENDPOINTS } from '../api/config/constants'
import { handleApiError } from '../api/utils/errorHandler'
import './FAQs.css'

function FAQs() {
  const [faqs, setFaqs] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [expandedProducts, setExpandedProducts] = useState({}) // Pour gérer l'expansion des produits
  const [expandedFaqs, setExpandedFaqs] = useState({}) // Pour gérer l'expansion des réponses
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingFaq, setEditingFaq] = useState(null)
  const [formData, setFormData] = useState({ product_id: '', question: '', answer: '' })

  // Charger les produits d'abord, puis les FAQs
  useEffect(() => {
    loadProducts()
  }, [])

  // Charger les FAQs une fois que les produits sont chargés
  useEffect(() => {
    if (products.length > 0) {
      loadData()
    }
  }, [products])



  const loadProducts = async () => {
    try {
      const productsData = await api.post(ENDPOINTS.PRODUCTS.READ, { cle_public: '348uhjsfdbjheeb2039' })
      const productsList = Array.isArray(productsData?.data || productsData) 
        ? (productsData.data || productsData)
        : []
      
      setProducts(productsList.map(item => ({
        id: item.id || item.product_id,
        name: item.name || item.title
      })))
    } catch (err) {
      console.error('Erreur lors du chargement des produits:', err)
    }
  }
 

  const [rawFaqs, setRawFaqs] = useState([])

  const loadData = async () => {
    setLoading(true)
    setError(null)
    
    try {
      // Appel API direct pour récupérer les FAQs
      const faqsData = await api.post(ENDPOINTS.FAQS.READ, {})
      const faqsList = Array.isArray(faqsData?.data || faqsData) 
        ? (faqsData.data || faqsData)
        : []
      
      // Stocker les données brutes
      const transformedFaqs = faqsList.map((item, index) => ({
        id: item.id || item.faq_id || index + 1,
        product_id: item.product_id,
        product_name: item.product_name || '',
        question: item.question || '',
        answer: item.answer || '',
        createdAt: item.created_at || item.createdAt || new Date().toISOString().split('T')[0]
      }))
      
      setRawFaqs(transformedFaqs)
    } catch (err) {
      const errorMessage = handleApiError(err)
      setError(errorMessage)
      console.error('Erreur lors du chargement des FAQs:', err)
    } finally {
      setLoading(false)
    }
  }

  // Enrichir les FAQs avec les noms de produits
  useEffect(() => {
    if (rawFaqs.length > 0 && products.length > 0) {
      const enrichedFaqs = rawFaqs.map(faq => ({
        ...faq,
        product_name: faq.product_name || products.find(p => p.id === faq.product_id)?.name || 'Produit inconnu'
      }))
      setFaqs(enrichedFaqs)
    }
  }, [rawFaqs, products])

  // Filtrer les FAQs par recherche
  const filteredFaqs = useMemo(() => {
    if (!searchTerm) return faqs
    
    return faqs.filter(faq => {
      const matchesQuestion = faq.question.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesAnswer = faq.answer.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesProduct = faq.product_name.toLowerCase().includes(searchTerm.toLowerCase())
      return matchesQuestion || matchesAnswer || matchesProduct
    })
  }, [faqs, searchTerm])

  const toggleProduct = (productId) => {
    setExpandedProducts(prev => ({
      ...prev,
      [productId]: !prev[productId]
    }))
  }

  const toggleFaqAnswer = (faqId) => {
    setExpandedFaqs(prev => ({
      ...prev,
      [faqId]: !prev[faqId]
    }))
  }


  const handleEditFaq = (faq) => {
    setEditingFaq(faq)
    setFormData({
      product_id: String(faq.product_id || ''),
      question: faq.question,
      answer: faq.answer
    })
    setIsModalOpen(true)
  }

  const handleDeleteFaq = async (faqId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette FAQ ?')) {
      try {
        setFaqs(faqs.filter(f => f.id !== faqId))
      } catch (err) {
        const errorMessage = handleApiError(err)
        alert(`Erreur lors de la suppression: ${errorMessage}`)
      }
    }
  }

  const handleAddFaq = (productId = null) => {
    setEditingFaq(null)
    setFormData({ 
      product_id: productId ? String(productId) : '', 
      question: '', 
      answer: '' 
    })
    setIsModalOpen(true)
  }

  const handleSaveFaq = async (e) => {
    e.preventDefault()
    
    try {
      // Appel API direct pour créer
      await api.post(ENDPOINTS.FAQS.CREATE, {
        product_id: String(formData.product_id),
        question: formData.question,
        answer: formData.answer
      })
      
      // Recharger les données
      await loadData()
      setIsModalOpen(false)
      setEditingFaq(null)
      setFormData({ product_id: '', question: '', answer: '' })
    } catch (err) {
      const errorMessage = handleApiError(err)
      alert(`Erreur lors de la sauvegarde: ${errorMessage}`)
    }
  }

  if (loading) {
    return (
      <div className="faqs-page">
        <div className="loading-container">
          <p>Chargement des FAQs...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="faqs-page">
        <div className="error-container">
          <p>Erreur: {error}</p>
          <button onClick={loadData}>Réessayer</button>
        </div>
      </div>
    )
  }

  return (
    <div className="faqs-page">
      <div className="page-header">
        <div>
          <h1>FAQs</h1>
          <p>Gérez les questions fréquentes de vos produits</p>
        </div>
        <button className="add-faq-btn" onClick={() => handleAddFaq()}>
          <MdAdd />
          Ajouter une FAQ
        </button>
      </div>

      {/* Barre de recherche */}
      <div className="faqs-toolbar">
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

      {/* Liste des FAQs par produit */}
      <div className="faqs-container">
        {(() => {
          // Grouper les FAQs par produit
          const faqsByProduct = {}
          filteredFaqs.forEach(faq => {
            const productId = faq.product_id
            if (!faqsByProduct[productId]) {
              faqsByProduct[productId] = {
                product_id: productId,
                product_name: faq.product_name || 'Produit inconnu',
                faqs: []
              }
            }
            faqsByProduct[productId].faqs.push(faq)
          })

          const productGroups = Object.values(faqsByProduct)

          if (productGroups.length === 0) {
            return (
              <div className="no-faqs">
                <MdHelpOutline className="no-faqs-icon" />
                <p>Aucune FAQ trouvée</p>
                <button className="add-first-faq" onClick={() => handleAddFaq()}>
                  Ajouter votre première FAQ
                </button>
              </div>
            )
          }

          return productGroups.map(productGroup => {
            const isProductExpanded = expandedProducts[productGroup.product_id]
            
            return (
              <div key={productGroup.product_id} className="product-faq-group">
                <div className="product-faq-header">
                  <div className="product-faq-info">
                    <button 
                      className="product-toggle-btn"
                      onClick={() => toggleProduct(productGroup.product_id)}
                      title={isProductExpanded ? 'Masquer les questions' : 'Afficher les questions'}
                    >
                      {isProductExpanded ? <MdExpandLess /> : <MdExpandMore />}
                    </button>
                    <MdHelpOutline className="product-faq-icon" />
                    <div>
                      <h3 className="product-faq-name">{productGroup.product_name}</h3>
                      <p className="product-faq-count">
                        {productGroup.faqs.length} question{productGroup.faqs.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                  <button 
                    className="add-faq-to-product-btn"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleAddFaq(productGroup.product_id)
                    }}
                    title="Ajouter une FAQ à ce produit"
                  >
                    <MdAdd /> Ajouter
                  </button>
                </div>

                {isProductExpanded && (
                  <div className="faqs-list">
                    {productGroup.faqs.map(faq => {
                      const isExpanded = expandedFaqs[faq.id]
                      
                      return (
                        <div key={faq.id} className="faq-card">
                          <div className="faq-card-header">
                            <div className="faq-question-wrapper">
                              <div className="faq-question-row">
                                <button 
                                  className="faq-toggle-btn"
                                  onClick={() => toggleFaqAnswer(faq.id)}
                                  title={isExpanded ? 'Masquer la réponse' : 'Afficher la réponse'}
                                >
                                  {isExpanded ? <MdExpandLess /> : <MdExpandMore />}
                                </button>
                                <h4 className="faq-question-text" onClick={() => toggleFaqAnswer(faq.id)}>
                                  {faq.question}
                                </h4>
                              </div>
                              {faq.createdAt && (
                                <span className="faq-date-badge">
                                  {new Date(faq.createdAt).toLocaleDateString('fr-FR')}
                                </span>
                              )}
                            </div>
                            <div className="faq-card-actions">
                              <button 
                                className="action-btn edit"
                                onClick={() => handleEditFaq(faq)}
                                title="Modifier"
                              >
                                <MdEdit />
                              </button>
                              <button 
                                className="action-btn delete"
                                onClick={() => handleDeleteFaq(faq.id)}
                                title="Supprimer"
                              >
                                <MdDelete />
                              </button>
                            </div>
                          </div>
                          {isExpanded && (
                            <div className="faq-answer-wrapper">
                              <p className="faq-answer-text">{faq.answer}</p>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })
        })()}
      </div>

      {/* Modal d'ajout/modification */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingFaq ? 'Modifier la FAQ' : 'Ajouter une FAQ'}</h2>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}>
                <MdClose />
              </button>
            </div>

            <form className="faq-form" onSubmit={handleSaveFaq}>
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
                <label htmlFor="question">
                  Question <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="question"
                  value={formData.question}
                  onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                  placeholder="Question"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="answer">
                  Réponse <span className="required">*</span>
                </label>
                <textarea
                  id="answer"
                  value={formData.answer}
                  onChange={(e) => setFormData({ ...formData, answer: e.target.value })}
                  rows="6"
                  placeholder="Réponse"
                  required
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setIsModalOpen(false)}>
                  Annuler
                </button>
                <button type="submit" className="btn-save">
                  {editingFaq ? 'Modifier' : 'Ajouter'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default FAQs

