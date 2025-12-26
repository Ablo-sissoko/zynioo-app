import { useState, useEffect } from 'react'
import { MdClose } from 'react-icons/md'
import './ProductModal.css'

function ProductModal({ product, onClose, onSave, categories }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    long_description: '',
    price: '',
    discount_price: '',
    originalPrice: '',
    discount: 0,
    category: categories[0] || '',
    status: 'draft',
    type: 'telechargeable',
    modele_tarification: 'prix_unique',
    image: '',
    seo_title: '',
    seo_description: '',
    seo_slug: '',
    seo_keywords: '',
    duration: '',
    instructor: ''
  })
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (product) {
      setFormData({
        title: product.title || '',
        description: product.description || '',
        long_description: product.long_description || '',
        price: product.price || '',
        discount_price: product.discount_price || '',
        originalPrice: product.price || '', // Le prix original est toujours le prix normal
        discount: product.discount || (product.discount_price && product.price ? Math.round(((parseFloat(product.price) - parseFloat(product.discount_price)) / parseFloat(product.price)) * 100) : 0),
        category: product.category || categories[0] || '',
        status: product.status || (product.is_active ? 'published' : 'draft'),
        type: product.type || 'telechargeable',
        modele_tarification: product.modele_tarification || 'prix_unique',
        image: product.image || product.image_url || product.banner_url || '',
        seo_title: product.seo_title || '',
        seo_description: product.seo_description || '',
        seo_slug: product.seo_slug || '',
        seo_keywords: product.seo_keywords || '',
        duration: product.duration || '',
        instructor: product.instructor || ''
      })
    }
  }, [product, categories])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    
    // Calculer automatiquement le pourcentage de réduction
    if (name === 'price' || name === 'discount_price') {
      const price = parseFloat(name === 'price' ? value : formData.price) || 0
      const discountPrice = parseFloat(name === 'discount_price' ? value : formData.discount_price) || 0
      
      if (price > 0 && discountPrice > 0 && discountPrice < price) {
        const discount = Math.round(((price - discountPrice) / price) * 100)
        setFormData(prev => ({ ...prev, discount }))
      } else if (discountPrice === 0 || discountPrice >= price) {
        setFormData(prev => ({ ...prev, discount: 0 }))
      }
    }
    
    // Nettoyer l'erreur du champ
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }


  const validate = () => {
    const newErrors = {}
    
    if (!formData.title.trim()) {
      newErrors.title = 'Le titre est requis'
    }
    
    if (!formData.description.trim()) {
      newErrors.description = 'La description est requise'
    }
    
    if (!formData.price || parseFloat(formData.price) <= 0) {
      newErrors.price = 'Le prix doit être supérieur à 0'
    }
    
    if (!formData.category) {
      newErrors.category = 'La catégorie est requise'
    }
    
    // Stock n'est plus requis car il n'est pas dans les endpoints API
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (validate()) {
      const productData = {
        ...formData,
        price: parseFloat(formData.price),
        discount_price: formData.discount_price ? parseFloat(formData.discount_price) : null,
        originalPrice: parseFloat(formData.price), // Le prix original est toujours égal au prix normal
        discount: parseInt(formData.discount) || 0,
        is_active: formData.status === 'published' ? 1 : 0
      }
      onSave(productData)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Ajouter un produit</h2>
          <button className="modal-close" onClick={onClose}>
            <MdClose />
          </button>
        </div>

        <form className="product-form" onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="title">
                Titre <span className="required">*</span>
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className={errors.title ? 'error' : ''}
                placeholder="Nom du produit"
              />
              {errors.title && <span className="error-message">{errors.title}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="category">
                Catégorie <span className="required">*</span>
              </label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className={errors.category ? 'error' : ''}
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              {errors.category && <span className="error-message">{errors.category}</span>}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="description">
              Description <span className="required">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              className={errors.description ? 'error' : ''}
              placeholder="Description du produit"
            />
            {errors.description && <span className="error-message">{errors.description}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="price">
                Prix <span className="required">*</span>
              </label>
              <input
                type="number"
                id="price"
                name="price"
                value={formData.price}
                onChange={handleChange}
                min="0"
                step="0.01"
                className={errors.price ? 'error' : ''}
                placeholder="Prix normal"
              />
              {errors.price && <span className="error-message">{errors.price}</span>}
              <small className="form-hint">Prix normal du produit</small>
            </div>

            <div className="form-group">
              <label htmlFor="discount_price">Prix réduit (optionnel)</label>
              <input
                type="number"
                id="discount_price"
                name="discount_price"
                value={formData.discount_price}
                onChange={handleChange}
                min="0"
                step="0.01"
                placeholder="Prix promotionnel"
              />
              <small className="form-hint">Si rempli, ce prix sera utilisé comme prix de vente</small>
            </div>

            <div className="form-group">
              <label htmlFor="discount">Réduction (%)</label>
              <input
                type="number"
                id="discount"
                name="discount"
                value={formData.discount}
                onChange={handleChange}
                min="0"
                max="100"
                readOnly
                className="readonly"
                placeholder="Calculé automatiquement"
              />
              <small className="form-hint">Calculé automatiquement</small>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="type">Type de produit</label>
              <select
                id="type"
                name="type"
                value={formData.type}
                onChange={handleChange}
              >
                <option value="telechargeable">Téléchargeable</option>
                <option value="formation">Formation</option>
                <option value="service">Service</option>
                <option value="autre">Autre</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="modele_tarification">Modèle de tarification</label>
              <select
                id="modele_tarification"
                name="modele_tarification"
                value={formData.modele_tarification}
                onChange={handleChange}
              >
                <option value="prix_unique">Prix unique</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="status">Statut</label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="draft">Brouillon</option>
                <option value="published">Publié</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="long_description">Description longue</label>
            <textarea
              id="long_description"
              name="long_description"
              value={formData.long_description}
              onChange={handleChange}
              rows="4"
              placeholder="Description détaillée du produit"
            />
          </div>


          {formData.type === 'formation' && (
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="duration">Durée</label>
                <input
                  type="text"
                  id="duration"
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  placeholder="Ex: 10 heures, 5 jours"
                />
              </div>
              <div className="form-group">
                <label htmlFor="instructor">Instructeur/Formateur</label>
                <input
                  type="text"
                  id="instructor"
                  name="instructor"
                  value={formData.instructor}
                  onChange={handleChange}
                  placeholder="Nom de l'instructeur"
                />
              </div>
            </div>
          )}

          <div className="form-section-divider">
            <h3>SEO (Optionnel)</h3>
          </div>

          <div className="form-group">
            <label htmlFor="seo_title">Titre SEO</label>
            <input
              type="text"
              id="seo_title"
              name="seo_title"
              value={formData.seo_title}
              onChange={handleChange}
              placeholder="Titre pour les moteurs de recherche"
            />
          </div>

          <div className="form-group">
            <label htmlFor="seo_description">Description SEO</label>
            <textarea
              id="seo_description"
              name="seo_description"
              value={formData.seo_description}
              onChange={handleChange}
              rows="3"
              placeholder="Description pour les moteurs de recherche"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="seo_slug">Slug SEO</label>
              <input
                type="text"
                id="seo_slug"
                name="seo_slug"
                value={formData.seo_slug}
                onChange={handleChange}
                placeholder="url-friendly-slug"
              />
            </div>
            <div className="form-group">
              <label htmlFor="seo_keywords">Mots-clés SEO</label>
              <input
                type="text"
                id="seo_keywords"
                name="seo_keywords"
                value={formData.seo_keywords}
                onChange={handleChange}
                placeholder="mot1, mot2, mot3"
              />
            </div>
          </div>


          <div className="modal-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Annuler
            </button>
            <button type="submit" className="btn-save">
              Ajouter
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ProductModal
