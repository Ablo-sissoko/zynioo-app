import React, { useState, useMemo, useEffect } from 'react'
import Carde from '../components/Carde'
import api from '../api/config/axios'
import { ENDPOINTS, CLE_PUBLIC } from '../api/config/constants'
import { handleApiError } from '../api/utils/errorHandler'
import './HomeScreen.css'

function HomeScreen() {
    const [products, setProducts] = useState([])
    const [categories, setCategories] = useState(['Toutes'])
    const [categoriesMap, setCategoriesMap] = useState({}) // Mapping id -> name
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('Toutes')
    const [selectedType, setSelectedType] = useState('Tous')

    // Fonction pour charger les avis et calculer les moyennes
    const loadAvisForProducts = async (productsList) => {
        if (!productsList || productsList.length === 0) return

        // Fonction helper pour parser la réponse d'avis
        const parseAvisResponse = (response) => {
            let avisList = []
            
            if (Array.isArray(response)) {
                avisList = response
            } else if (Array.isArray(response?.data)) {
                avisList = response.data
            } else if (response?.data && typeof response.data === 'object') {
                const dataValues = Object.values(response.data)
                if (dataValues.length > 0 && Array.isArray(dataValues[0])) {
                    avisList = dataValues[0]
                } else {
                    avisList = dataValues.filter(item => 
                        item && typeof item === 'object' && (item.rating || item.comment)
                    )
                }
            }
            
            return avisList
        }

        try {
            // Récupérer les avis pour tous les produits en parallèle
            const avisPromises = productsList.map(async (product) => {
                try {
                    const productId = String(product.id)
                    const response = await api.post(ENDPOINTS.AVIS.READ, { 
                        product_id: productId 
                    })
                    
                    const avisList = parseAvisResponse(response)
                    
                    // Calculer la moyenne et le nombre d'avis
                    const total = avisList.length
                    const moyenne = total > 0
                        ? avisList.reduce((sum, avi) => sum + Number(avi.rating || 0), 0) / total
                        : 0 // 0 si pas d'avis au lieu de null
                    
                    return {
                        productId: product.id,
                        rating: total > 0 ? Number(moyenne.toFixed(1)) : 0, // 0 si pas d'avis
                        avisCount: total
                    }
                } catch (err) {
                    // Continuer même si un produit échoue
                    console.warn(`Erreur lors de la récupération des avis pour le produit ${product.id}:`, err)
                    return {
                        productId: product.id,
                        rating: 0, // 0 si erreur ou pas d'avis
                        avisCount: 0
                    }
                }
            })

            // Attendre que tous les appels soient terminés
            const avisResults = await Promise.all(avisPromises)
            
            // Mettre à jour les produits avec les avis
            setProducts(prevProducts => {
                return prevProducts.map(product => {
                    const avisData = avisResults.find(a => a.productId === product.id)
                    // Toujours définir rating et avisCount, même à 0 si pas d'avis
                    return {
                        ...product,
                        rating: avisData?.rating !== undefined ? avisData.rating : 0,
                        avisCount: avisData?.avisCount !== undefined ? avisData.avisCount : 0
                    }
                })
            })
        } catch (err) {
            console.error('Erreur lors du chargement des avis:', err)
            // Ne pas bloquer l'affichage si les avis échouent
        }
    }

    // Charger les données depuis l'API
    useEffect(() => {
        const loadData = async () => {
            setLoading(true)
            setError(null)
            
            try {
                // Charger les produits - appel API direct
                const productsData = await api.post(ENDPOINTS.PRODUCTS.READ, { cle_public: CLE_PUBLIC })
                
                // Parser la réponse de l'API
                const apiResponse = productsData?.data || productsData
                const productsList = apiResponse?.success 
                    ? (apiResponse.data || [])
                    : (Array.isArray(apiResponse) ? apiResponse : (apiResponse?.data || []))
                
                // Extraire les catégories uniques depuis les produits
                const categoriesSet = new Set()
                const categoriesMapData = {} // Map id -> name pour référence
                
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
                        }
                    }
                })
                
                // Créer la liste des catégories
                const categoriesList = Array.from(categoriesSet).sort()
                setCategories(['Toutes', ...categoriesList])
                setCategoriesMap(categoriesMapData)
                
                // Transformer les données de l'API au format attendu
                const transformedProducts = productsList.map((item, index) => {
                    const categoryId = item.category_id || item.categories_id || null
                    // Utiliser directement le nom de catégorie depuis le produit (categories_name)
                    const categoryName = item.categories_name 
                        || item.category_name 
                        || item.category 
                        || item.category?.name
                        || 'Non catégorisé'
                        
                        const originalPrice = parseFloat(item.price) || 0
                        const promoPrice = item.discount_price ? parseFloat(item.discount_price) : null
                        
                        // Calculer le pourcentage de réduction si prix promo existe et est valide
                        let discountPercent = null
                        if (promoPrice && originalPrice > 0 && originalPrice > promoPrice && promoPrice > 0) {
                            // Formule : ((prix_original - prix_promo) / prix_original) * 100
                            const reduction = originalPrice - promoPrice
                            const percent = (reduction / originalPrice) * 100
                            discountPercent = Math.round(percent) // Arrondir à l'entier le plus proche
                            
                            // S'assurer que le pourcentage est entre 0 et 100
                            if (discountPercent < 0) discountPercent = 0
                            if (discountPercent > 100) discountPercent = 100
                        }
                        
                        return {
                            id: item.id || item.product_id || index + 1,
                            title: item.name || item.title || 'Produit sans nom',
                            description: item.description || '',
                            long_description: item.long_description || null,
                            price: originalPrice, // Prix original
                            discount_price: promoPrice, // Prix promo (si existe)
                            discount: discountPercent, // Pourcentage de réduction (null si pas de promo)
                            image: item.image_url || null,
                            image_banner: item.banner_url || null,
                            file_url: item.file_url || null,
                            file_size: item.file_size || null,
                            category_id: categoryId,
                            category: categoryName,
                            type: item.type || 'Autre',
                            modele_tarification: item.modele_tarification || null,
                            model_tarification: item.modele_tarification || 'Autre',
                            duration: item.duration || null,
                            instructor: item.instructor || null,
                            seo_title: item.seo_title || null,
                            seo_description: item.seo_description || null,
                            seo_slug: item.seo_slug || null,
                            seo_keywords: item.seo_keywords || null,
                            is_featured: item.is_featured === 1 || item.is_featured === true,
                            is_active: item.is_active === 1 || item.is_active === true,
                            created_at: item.created_at || null,
                            updated_at: item.updated_at || null,
                            rating: 0, // Sera mis à jour après chargement des avis (0 par défaut)
                            avisCount: 0, // Sera mis à jour après chargement des avis
                            features: item.features || []
                        }
                    })
                
                setProducts(transformedProducts)
                
                // Charger les avis pour chaque produit
                await loadAvisForProducts(transformedProducts)
            } catch (err) {
                const errorMessage = handleApiError(err)
                setError(errorMessage)
                console.error('Erreur lors du chargement des produits:', err)
            } finally {
                setLoading(false)
            }
        }
        
        loadData()
    }, [])



    const filteredProducts = useMemo(() => {
        return products.filter(product => {
            const matchesSearch = product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                 product.description.toLowerCase().includes(searchTerm.toLowerCase() ||
                                 product.long_description.toLowerCase().includes(searchTerm.toLowerCase()))
            const matchesCategory = selectedCategory === 'Toutes' || product.category === selectedCategory
            const matchesType = selectedType === 'Tous' || product.type === selectedType
            
            return matchesSearch && matchesCategory && matchesType
        })
    }, [products, searchTerm, selectedCategory, selectedType])

    // Types dynamiques basés sur les produits

    const types = useMemo(() => {
        const uniqueTypes = [...new Set(products.map(p => p.type).filter(Boolean))]
        return ['Tous', ...uniqueTypes]
    }, [products])


    if (loading) {
        return (
            <div className="home-container">
                <div className="loading-container">
                    <p>Chargement des produits...</p>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="home-container">
                <div className="error-container">
                    <p>Erreur: {error}</p>
                    <button onClick={() => window.location.reload()}>Réessayer</button>
                </div>
            </div>
        )
    }

    return (
        <div className="home-container">
            <h2 className="page-title">Plateforme spécialisée dans la formation en ligne et les services digitaux.</h2>  
            <div className="filters-section">
                
                <div className="filters-container">
                    <div className="search-bar">
                        <div className="search-input-wrapper">
                            <svg className="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="11" cy="11" r="8"></circle>
                                <path d="m21 21-4.35-4.35"></path>
                            </svg>
                            <input 
                                type="text" 
                                placeholder="Rechercher un produit..." 
                                className="search-input"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="filter-group">
                        <label htmlFor="category-filter" className="filter-label">Catégorie</label>
                        <select 
                            id="category-filter"
                            className="filter-select"
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                        >
                            {categories.map(category => (
                                <option key={category} value={category}>{category}</option>
                            ))}
                        </select>
                    </div>

                    <div className="filter-group">
                        <label htmlFor="type-filter" className="filter-label">Type de produit</label>
                        <select 
                            id="type-filter"
                            className="filter-select"
                            value={selectedType}
                            onChange={(e) => setSelectedType(e.target.value)}
                        >
                            {types.map(type => (
                                <option key={type} value={type}>{type}</option>
                            ))}
                        </select>
                    </div>
                </div>

                
            </div>

            {filteredProducts.length > 0 ? (
                <div className="products-grid">
                    {filteredProducts.map((product) => (
                        <Carde key={product.id} product={product} />
                    ))}
                </div>
            ) : (
                <div className="no-results">
                    <p>Aucun produit ne correspond à vos critères de recherche.</p>
                </div>
            )}
        </div>
    )
}

export default HomeScreen