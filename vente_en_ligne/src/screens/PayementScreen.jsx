import React, { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import api from '../api/config/axios'
import axios from 'axios'
import { ENDPOINTS, CLE_PUBLIC } from '../api/config/constants'
import { handleApiError } from '../api/utils/errorHandler'
import './PayementScreen.css'

function PayementScreen() {
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const productId = searchParams.get('id')
    
    const [product, setProduct] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [couponCode, setCouponCode] = useState('')
    const [couponApplied, setCouponApplied] = useState(null)
    const [validatingCoupon, setValidatingCoupon] = useState(false)
    const [couponError, setCouponError] = useState('')

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        paymentMethod: ''
    })

    const [errors, setErrors] = useState({})
    const [isProcessing, setIsProcessing] = useState(false)
    const [paymentMethods, setPaymentMethods] = useState([])
    const [loadingPaymentMethods, setLoadingPaymentMethods] = useState(false)

    // Fonction pour récupérer l'IP et le code pays de l'utilisateur
    const getUserContext = async () => {
        try {
            // Appel à l'API externe pour récupérer l'IP et les infos du pays
            const response = await axios.get(ENDPOINTS.PAYMENT.GET_CONTEXT)
            const contextData = response?.data?.data || response?.data
            
            return {
                ip: contextData?.ip || null,
                countryCode: contextData?.country?.code || null
            }
        } catch (err) {
            console.error('Erreur lors de la récupération du contexte utilisateur:', err)
            return { ip: null, countryCode: null }
        }
    }

    // Fonction pour récupérer les méthodes de paiement disponibles
    const loadPaymentMethods = async () => {
        setLoadingPaymentMethods(true)
        try {
            // 1. Récupérer l'IP et le code pays
            const { ip, countryCode } = await getUserContext()
            
            if (!countryCode) {
                console.warn('Impossible de récupérer le code pays, utilisation des méthodes par défaut')
                // Méthodes par défaut si le code pays ne peut pas être récupéré
                setPaymentMethods([
                    { code: 'orange', name: 'Orange Money', icon: 'https://assets.cdn.moneroo.io/icons/circle/orange_money.svg' },
                    { code: 'moov', name: 'Moov Money', icon: 'https://assets.cdn.moneroo.io/icons/circle/moov_money.svg' },
                    { code: 'visa', name: 'Visa', icon: 'https://assets.cdn.moneroo.io/icons/circle/visa.svg' },
                    { code: 'mastercard', name: 'Mastercard', icon: 'https://assets.cdn.moneroo.io/icons/circle/mastercard.svg' }
                ])
                setLoadingPaymentMethods(false)
                return
            }

            // 2. Récupérer les méthodes de paiement avec le code pays
            const response = await api.post(ENDPOINTS.PAYMENT.GET_METHODS, {
                cle_public: CLE_PUBLIC,
                code: countryCode
            })

            // Parser la réponse de l'API
            const methodsData = response?.data || response
            
            // La réponse devrait contenir { code, drapeau, methods: [...] }
            let methodsList = []
            
            if (methodsData?.methods && Array.isArray(methodsData.methods)) {
                methodsList = methodsData.methods
            } else if (Array.isArray(methodsData)) {
                methodsList = methodsData
            } else if (Array.isArray(methodsData?.data)) {
                methodsList = methodsData.data
            } else if (methodsData?.data?.methods && Array.isArray(methodsData.data.methods)) {
                methodsList = methodsData.data.methods
            }

            // Transformer les méthodes au format attendu
            const formattedMethods = methodsList.map((method, index) => ({
                code: method.code || method.method_code || method.id || `method_${index}`,
                name: method.name || method.method_name || method.label || 'Méthode de paiement',
                icon: method.icon_url || method.icon || method.image || getPaymentIcon(method.name)
            }))

            setPaymentMethods(formattedMethods.length > 0 ? formattedMethods : [
                { code: 'orange', name: 'Orange Money', icon: 'https://assets.cdn.moneroo.io/icons/circle/orange_money.svg' },
                { code: 'moov', name: 'Moov Money', icon: 'https://assets.cdn.moneroo.io/icons/circle/moov_money.svg' },
                { code: 'visa', name: 'Visa', icon: 'https://assets.cdn.moneroo.io/icons/circle/visa.svg' },
                { code: 'mastercard', name: 'Mastercard', icon: 'https://assets.cdn.moneroo.io/icons/circle/mastercard.svg' }
            ])
        } catch (err) {
            console.error('Erreur lors du chargement des méthodes de paiement:', err)
            // Méthodes par défaut en cas d'erreur
            setPaymentMethods([
                { code: 'orange', name: 'Orange Money', icon: 'https://assets.cdn.moneroo.io/icons/circle/orange_money.svg' },
                { code: 'moov', name: 'Moov Money', icon: 'https://assets.cdn.moneroo.io/icons/circle/moov_money.svg' },
                { code: 'visa', name: 'Visa', icon: 'https://assets.cdn.moneroo.io/icons/circle/visa.svg' },
                { code: 'mastercard', name: 'Mastercard', icon: 'https://assets.cdn.moneroo.io/icons/circle/mastercard.svg' }
            ])
        } finally {
            setLoadingPaymentMethods(false)
        }
    }

    // Fonction helper pour obtenir l'icône d'une méthode de paiement
    const getPaymentIcon = (nameOrCode) => {
        if (!nameOrCode) return 'https://assets.cdn.moneroo.io/icons/circle/visa.svg'
        
        const lower = nameOrCode.toLowerCase()
        const icons = {
            'orange': 'https://assets.cdn.moneroo.io/icons/circle/orange_money.svg',
            'moov': 'https://assets.cdn.moneroo.io/icons/circle/moov_money.svg',
            'visa': 'https://assets.cdn.moneroo.io/icons/circle/visa.svg',
            'mastercard': 'https://assets.cdn.moneroo.io/icons/circle/mastercard.svg',
            'sama': 'https://webpayment.deegipay.com/assets/images/sama.png'
        }
        
        // Chercher par nom ou code
        for (const [key, icon] of Object.entries(icons)) {
            if (lower.includes(key)) {
                return icon
            }
        }
        
        return 'https://assets.cdn.moneroo.io/icons/circle/visa.svg'
    }

    // Charger les méthodes de paiement au montage du composant
    useEffect(() => {
        loadPaymentMethods()
    }, [])

    // Charger le produit depuis l'API
    useEffect(() => {
        const loadProduct = async () => {
            if (!productId) {
                setError('Aucun produit sélectionné')
                setLoading(false)
                return
            }

            setLoading(true)
            setError(null)
            
            try {
                const productsData = await api.post(ENDPOINTS.PRODUCTS.READ, { cle_public: CLE_PUBLIC })
                const productsList = Array.isArray(productsData?.data || productsData) 
                    ? (productsData.data || productsData)
                    : []
                
                const foundProduct = productsList.find(p => 
                    (p.id || p.product_id) == productId
                )
                
                if (foundProduct) {
                    const transformedProduct = {
                        id: foundProduct.id || foundProduct.product_id,
                        title: foundProduct.name || foundProduct.title || 'Produit sans nom',
                        description: foundProduct.description || '',
                        price: parseFloat(foundProduct.price) || 0,
                        originalPrice: parseFloat(foundProduct.original_price || foundProduct.originalPrice) || null,
                        discount: foundProduct.discount || 0,
                        image: foundProduct.banner || foundProduct.image || foundProduct.images?.[0] || 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=800&h=600&fit=crop',
                        category: foundProduct.category_name || foundProduct.category?.name || 'Non catégorisé',
                        type: foundProduct.type || 'Autre'
                    }
                    setProduct(transformedProduct)
                } else {
                    setError('Produit introuvable')
                }
            } catch (err) {
                const errorMessage = handleApiError(err)
                setError(errorMessage)
                console.error('Erreur lors du chargement du produit:', err)
            } finally {
                setLoading(false)
            }
        }
        
        loadProduct()
    }, [productId])

    // Calculer le prix final avec coupon
    const calculateFinalPrice = () => {
        if (!product) return 0
        
        let finalPrice = product.price
        
        if (couponApplied) {
            if (couponApplied.type === 'percent') {
                const discount = (product.price * parseFloat(couponApplied.value_coupon || couponApplied.value || 0)) / 100
                finalPrice = product.price - discount
            } else if (couponApplied.type === 'fixed') {
                finalPrice = product.price - parseFloat(couponApplied.value_coupon || couponApplied.value || 0)
            }
            // S'assurer que le prix ne soit pas négatif
            finalPrice = Math.max(0, finalPrice)
        }
        
        return finalPrice
    }

    const handleValidateCoupon = async () => {
        if (!couponCode.trim()) {
            setCouponError('Veuillez entrer un code coupon')
            return
        }

        if (!product) {
            setCouponError('Produit non chargé')
            return
        }

        setValidatingCoupon(true)
        setCouponError('')

        try {
            const response = await api.post(ENDPOINTS.COUPONS.VALIDATION, {
                cle_public: CLE_PUBLIC,
                code_coupon: couponCode.toUpperCase().trim(),
                montant: String(product.price),
                product_id: String(product.id)
            })

            // La réponse devrait contenir les informations du coupon validé
            if (response && (response.valid || response.status === 1)) {
                setCouponApplied({
                    code: couponCode.toUpperCase().trim(),
                    type: response.type || response.discount_type || 'percent',
                    value_coupon: response.value_coupon || response.discount_value || response.value || 0,
                    ...response
                })
                setCouponError('')
                alert('Coupon appliqué avec succès!')
            } else {
                setCouponError(response?.message || 'Coupon invalide ou expiré')
                setCouponApplied(null)
            }
        } catch (err) {
            const errorMessage = handleApiError(err)
            setCouponError(errorMessage || 'Erreur lors de la validation du coupon')
            setCouponApplied(null)
        } finally {
            setValidatingCoupon(false)
        }
    }

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData({
            ...formData,
            [name]: value
        })
        // Effacer l'erreur du champ modifié
        if (errors[name]) {
            setErrors({
                ...errors,
                [name]: ''
            })
        }
    }

    const validateForm = () => {
        const newErrors = {}
        
        if (!formData.firstName.trim()) {
            newErrors.firstName = 'Le prénom est requis'
        }
        if (!formData.lastName.trim()) {
            newErrors.lastName = 'Le nom est requis'
        }
        if (!formData.email.trim()) {
            newErrors.email = 'L\'email est requis'
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = 'Format d\'email invalide'
        }
        if (!formData.phone.trim()) {
            newErrors.phone = 'Le numéro de téléphone est requis'
        }
        if (!formData.paymentMethod) {
            newErrors.paymentMethod = 'Veuillez sélectionner un moyen de paiement'
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        
        if (!validateForm()) {
            return
        }

        setIsProcessing(true)
        
        // Simulation du traitement du paiement
        setTimeout(() => {
            setIsProcessing(false)
            alert('Paiement effectué avec succès ! Vous recevrez un email de confirmation.')
            navigate('/')
        }, 2000)
    }

    if (loading) {
        return (
            <div className="payment-container">
                <div className="loading-container">
                    <p>Chargement...</p>
                </div>
            </div>
        )
    }

    if (error || !product) {
        return (
            <div className="payment-container">
                <div className="payment-error">
                    <h2>Produit introuvable</h2>
                    <p>{error || 'Aucun produit sélectionné pour le paiement.'}</p>
                    <button onClick={() => navigate('/')} className="btn-back-home">
                        Retour à l'accueil
                    </button>
                </div>
            </div>
        )
    }

    const finalPrice = calculateFinalPrice()
    const discountAmount = product.price - finalPrice

    return (
        <div className="payment-container">
            <div className="payment-content">
                <div className="payment-header">
                    <h1 className="payment-title">Finaliser votre achat</h1>
                    <button onClick={() => navigate(-1)} className="btn-back">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M19 12H5M12 19l-7-7 7-7"/>
                        </svg>
                        Retour
                    </button>
                </div>

                <div className="payment-grid">
                    {/* Résumé de la commande */}
                    <div className="order-summary">
                        <h2 className="summary-title">Résumé de la commande</h2>
                        <div className="summary-product">
                            <img src={product.image} alt={product.title} className="summary-image" />
                            <div className="summary-product-info">
                                <h3 className="summary-product-title">{product.title}</h3>
                                <p className="summary-product-category">{product.category}</p>
                            </div>
                        </div>
                        <div className="summary-details">
                            <div className="summary-row">
                                <span>Sous-total</span>
                                <span>{product.price.toLocaleString()} FCFA</span>
                            </div>
                            {product.originalPrice && (
                                <div className="summary-row discount">
                                    <span>Remise ({product.discount}%)</span>
                                    <span>-{(product.originalPrice - product.price).toLocaleString()} FCFA</span>
                                </div>
                            )}
                            
                            {/* Section Coupon */}
                            <div className="coupon-section">
                                <div className="coupon-input-group">
                                    <input
                                        type="text"
                                        placeholder="Code promo"
                                        value={couponCode}
                                        onChange={(e) => {
                                            setCouponCode(e.target.value.toUpperCase())
                                            setCouponError('')
                                            if (couponApplied) {
                                                setCouponApplied(null)
                                            }
                                        }}
                                        className={`coupon-input ${couponError ? 'error' : ''} ${couponApplied ? 'applied' : ''}`}
                                        disabled={validatingCoupon || !!couponApplied}
                                    />
                                    {couponApplied ? (
                                        <button
                                            type="button"
                                            className="btn-remove-coupon"
                                            onClick={() => {
                                                setCouponApplied(null)
                                                setCouponCode('')
                                            }}
                                        >
                                            ✕
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            className="btn-apply-coupon"
                                            onClick={handleValidateCoupon}
                                            disabled={validatingCoupon || !couponCode.trim()}
                                        >
                                            {validatingCoupon ? '...' : 'Appliquer'}
                                        </button>
                                    )}
                                </div>
                                {couponError && (
                                    <span className="coupon-error-message">{couponError}</span>
                                )}
                                {couponApplied && (
                                    <div className="coupon-applied">
                                        <span className="coupon-success">
                                            ✓ Coupon {couponApplied.code} appliqué
                                            {couponApplied.type === 'percent' 
                                                ? ` (-${couponApplied.value_coupon}%)`
                                                : ` (-${couponApplied.value_coupon} FCFA)`
                                            }
                                        </span>
                                    </div>
                                )}
                            </div>

                            {couponApplied && discountAmount > 0 && (
                                <div className="summary-row discount">
                                    <span>Réduction coupon</span>
                                    <span>-{discountAmount.toLocaleString()} FCFA</span>
                                </div>
                            )}
                            
                            <div className="summary-row total">
                                <span>Total</span>
                                <span className="total-price">{finalPrice.toLocaleString()} FCFA</span>
                            </div>
                        </div>
                    </div>

                    {/* Formulaire de paiement */}
                    <div className="payment-form-section">
                        <h2 className="form-title">Informations de paiement</h2>
                        <form onSubmit={handleSubmit} className="payment-form">
                            <div className="form-row">
                                <div className="form-group">
                                    <label htmlFor="firstName" className="form-label">
                                        Prénom <span className="required">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        id="firstName"
                                        name="firstName"
                                        value={formData.firstName}
                                        onChange={handleChange}
                                        className={`form-input ${errors.firstName ? 'error' : ''}`}
                                        placeholder="Votre prénom"
                                    />
                                    {errors.firstName && <span className="error-message">{errors.firstName}</span>}
                                </div>

                                <div className="form-group">
                                    <label htmlFor="lastName" className="form-label">
                                        Nom <span className="required">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        id="lastName"
                                        name="lastName"
                                        value={formData.lastName}
                                        onChange={handleChange}
                                        className={`form-input ${errors.lastName ? 'error' : ''}`}
                                        placeholder="Votre nom"
                                    />
                                    {errors.lastName && <span className="error-message">{errors.lastName}</span>}
                                </div>
                            </div>

                            <div className="form-group">
                                <label htmlFor="email" className="form-label">
                                    Email <span className="required">*</span>
                                </label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className={`form-input ${errors.email ? 'error' : ''}`}
                                    placeholder="votre@email.com"
                                />
                                {errors.email && <span className="error-message">{errors.email}</span>}
                            </div>

                            <div className="form-group">
                                <label htmlFor="phone" className="form-label">
                                    Téléphone <span className="required">*</span>
                                </label>
                                <input
                                    type="tel"
                                    id="phone"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    className={`form-input ${errors.phone ? 'error' : ''}`}
                                    placeholder="+226 XX XX XX XX"
                                />
                                {errors.phone && <span className="error-message">{errors.phone}</span>}
                            </div>

                            <div className="form-group">
                                <label className="form-label">
                                    Moyen de paiement <span className="required">*</span>
                                </label>
                                {loadingPaymentMethods ? (
                                    <div className="payment-methods-loading">
                                        <p>Chargement des méthodes de paiement...</p>
                                    </div>
                                ) : (
                                    <div className="payment-methods-grid">
                                        {paymentMethods.length > 0 ? (
                                            paymentMethods.map((method) => (
                                                <label 
                                                    key={method.code} 
                                                    className={`payment-method-option ${formData.paymentMethod === method.code ? 'selected' : ''}`}
                                                >
                                                    <input
                                                        type="radio"
                                                        name="paymentMethod"
                                                        value={method.code}
                                                        checked={formData.paymentMethod === method.code}
                                                        onChange={handleChange}
                                                    />
                                                    <div className="payment-option-content">
                                                        <img src={method.icon} alt={method.name} />
                                                        <span>{method.name}</span>
                                                    </div>
                                                </label>
                                            ))
                                        ) : (
                                            <p className="no-payment-methods">Aucune méthode de paiement disponible</p>
                                        )}
                                    </div>
                                )}
                                {errors.paymentMethod && <span className="error-message">{errors.paymentMethod}</span>}
                            </div>

                            <button 
                                type="submit" 
                                className="btn-submit-payment"
                                disabled={isProcessing}
                            >
                                {isProcessing ? (
                                    <>
                                        <svg className="spinner" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M21 12a9 9 0 11-6.219-8.56"/>
                                        </svg>
                                        Traitement en cours...
                                    </>
                                ) : (
                                    `Payer ${finalPrice.toLocaleString()} FCFA`
                                )}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default PayementScreen

