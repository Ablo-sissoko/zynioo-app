import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import api from '../api/config/axios'
import axios from 'axios'
import { ENDPOINTS, CLE_PUBLIC } from '../api/config/constants'
import { handleApiError } from '../api/utils/errorHandler'
import './DetailScreen.css'

function DetailScreen() {
    const { id } = useParams()
    const navigate = useNavigate()
    const location = useLocation()
    // Récupérer le produit depuis location.state si disponible
    const productFromState = location.state?.product
    const [activeTab, setActiveTab] = useState('description')
    const [product, setProduct] = useState(null)
    const [faqs, setFaqs] = useState([])
    const [avis, setAvis] = useState([])
    const [avisStats, setAvisStats] = useState({ total: 0, moyenne: 0 })
    const [chapters, setChapters] = useState([])
    const [subChapters, setSubChapters] = useState([])
    const [expandedChapters, setExpandedChapters] = useState({})
    const [expandedFaqs, setExpandedFaqs] = useState({}) // Pour gérer l'expansion des réponses FAQ
    const [productFiles, setProductFiles] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [showAvisForm, setShowAvisForm] = useState(false)
    const [previewFile, setPreviewFile] = useState(null)
    const [previewLoading, setPreviewLoading] = useState(false)
    const [previewError, setPreviewError] = useState(false)
    const [avisForm, setAvisForm] = useState({
        user_name: '',
        rating: 5,
        comment: ''
    })
    const [submittingAvis, setSubmittingAvis] = useState(false)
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

    // Fonction pour obtenir la taille du fichier en bytes
    const getFileSize = (file) => {
        if (!file) return null
        
        // Si size est déjà formaté (ex: "0,12 MB"), on ne peut pas le convertir en bytes
        // Dans ce cas, on retourne null et on affichera directement la valeur formatée
        if (file.size && typeof file.size === 'string' && (file.size.includes('MB') || file.size.includes('KB') || file.size.includes('GB'))) {
            return null // Taille déjà formatée, on l'affichera telle quelle
        }
        
        // Chercher la taille dans différentes propriétés (en bytes)
        const size = file.file_size || file.size || file.size_bytes || file.file_size_bytes || file.taille || file.taille_bytes
        
        if (!size) return null
        
        // Convertir en nombre si c'est une string
        const bytes = typeof size === 'string' ? parseFloat(size.replace(/,/g, '.')) : size
        
        if (isNaN(bytes) || bytes <= 0) return null
        
        return bytes
    }

    
    // Fonction pour obtenir la taille formatée (peut être déjà formatée depuis l'API)
    const getFormattedFileSize = (file) => {
        if (!file) return null
        
        // Si size est déjà formaté (ex: "0,12 MB")
        if (file.size && typeof file.size === 'string' && (file.size.includes('MB') || file.size.includes('KB') || file.size.includes('GB') || file.size.includes('Bytes'))) {
            return file.size
        }
        
        // Sinon, formater depuis bytes
        const bytes = getFileSize(file)
        return bytes ? formatFileSize(bytes) : null
    }

    // Fonction pour formater la taille du fichier en format lisible
    const formatFileSize = (bytes) => {
        // Si bytes est déjà un nombre, l'utiliser directement
        // Sinon, essayer de l'extraire depuis un objet file
        let bytesNum = null
        
        if (typeof bytes === 'number') {
            bytesNum = bytes
        } else if (typeof bytes === 'string') {
            bytesNum = parseFloat(bytes)
        } else if (bytes && typeof bytes === 'object') {
            bytesNum = getFileSize(bytes)
        }
        
        if (!bytesNum || isNaN(bytesNum) || bytesNum <= 0) return 'Taille inconnue'
        
        const k = 1024
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
        const i = Math.floor(Math.log(bytesNum) / Math.log(k))
        
        return `${(bytesNum / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`
    }

    // Fonction pour obtenir l'URL du fichier - CORRIGÉE selon l'API
    const getFileUrl = (file) => {
        if (!file) return ''
        
        // Priorité 1: url_fichier (selon la structure API fournie)
        if (file.url_fichier) return file.url_fichier
        
        // Priorité 2: file_path (chemin du fichier)
        if (file.file_path) {
            const baseUrl = 'https://deegipay.com/backend_zynioo'
            return file.file_path.startsWith('http') ? file.file_path : `${baseUrl}${file.file_path}`
        }
        
        // Priorité 3: file_url
        if (file.file_url) return file.file_url
        
        // Priorité 4: url
        if (file.url) return file.url
        
        // Priorité 5: banner_url, banner, image_url, image
        return file.banner_url || file.banner || file.image_url || file.image || ''
    }

    // Fonction pour obtenir le type de fichier
    const getFileType = (file) => {
        if (!file) return 'unknown'
        
        // D'abord, vérifier l'extension de l'URL pour être sûr
        const url = getFileUrl(file)
        if (url) {
            const extension = url.split('.').pop()?.toLowerCase() || ''
            // Si l'extension est .pdf, c'est définitivement un PDF
            if (extension === 'pdf') return 'pdf'
            // Si l'extension est une image, c'est définitivement une image
            if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp'].includes(extension)) return 'image'
        }
        
        // Priorité 1: Utiliser type de l'API (ex: "document", "image", etc.)
        if (file.type) {
            const typeLower = file.type.toLowerCase()
            if (typeLower === 'image' || typeLower === 'photo') return 'image'
            if (typeLower === 'pdf') return 'pdf'
            if (typeLower === 'document') {
                // Si c'est "document" mais l'extension est .pdf, c'est un PDF
                if (url) {
                    const extension = url.split('.').pop()?.toLowerCase() || ''
                    if (extension === 'pdf') return 'pdf'
                }
                return 'document'
            }
            if (typeLower === 'video') return 'video'
        }
        
        // Priorité 2: Utiliser file_type de l'API si disponible (MIME type)
        if (file.file_type) {
            const mimeType = file.file_type.toLowerCase()
            if (mimeType.startsWith('image/')) return 'image'
            if (mimeType === 'application/pdf' || mimeType === 'pdf') return 'pdf'
            if (mimeType.includes('video/')) return 'video'
            if (mimeType.includes('document') || mimeType.includes('word') || mimeType.includes('msword')) return 'document'
        }
        
        // Priorité 3: Déduire depuis l'extension de l'URL (déjà fait au début, mais au cas où)
        if (url) {
            const extension = url.split('.').pop()?.toLowerCase() || ''
            if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp'].includes(extension)) return 'image'
            if (['pdf'].includes(extension)) return 'pdf'
            if (['doc', 'docx'].includes(extension)) return 'document'
            if (['mp4', 'avi', 'mov', 'webm'].includes(extension)) return 'video'
        }
        
        return 'other'
    }
    
    
    // Fonction pour vérifier si un fichier peut être prévisualisé
    const canPreviewFile = (file) => {
        if (!file) {
            console.log('canPreviewFile: file is null/undefined')
            return false
        }
        
        const fileUrl = getFileUrl(file)
        if (!fileUrl) {
            console.log('canPreviewFile: no URL found', file)
            return false
        }
        
        // Vérifier directement l'extension de l'URL (plus fiable)
        const extension = fileUrl.split('.').pop()?.toLowerCase() || ''
        const isImageByExtension = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp'].includes(extension)
        const isPdfByExtension = extension === 'pdf'
        
        // Vérifier aussi le type détecté
        const fileType = getFileType(file)
        const isImageByType = fileType === 'image'
        const isPdfByType = fileType === 'pdf'
        
        const canPreview = isImageByExtension || isPdfByExtension || isImageByType || isPdfByType
        
        console.log('canPreviewFile check:', {
            fileUrl,
            extension,
            fileType,
            isImageByExtension,
            isPdfByExtension,
            isImageByType,
            isPdfByType,
            canPreview
        })
        
        return canPreview
    }

    // Fonction pour obtenir le nom du fichier - CORRIGÉE selon l'API
    const getFileName = (file, index) => {
        if (!file) return `Fichier ${index + 1}`
        
        // Priorité 1: nom_original (selon la structure API fournie)
        if (file.nom_original) return file.nom_original
        
        // Priorité 2: original_name (variante)
        if (file.original_name) return file.original_name
        
        // Priorité 3: nom (nom dans la base selon l'API)
        if (file.nom) return file.nom
        
        // Priorité 4: file_name (variante)
        if (file.file_name) return file.file_name
        
        // Priorité 5: original_filename
        if (file.original_filename) return file.original_filename
        
        // Priorité 6: title
        if (file.title) return file.title
        
        // Priorité 7: name ou filename
        if (file.name || file.filename) return file.name || file.filename
        
        // Si aucun nom n'est trouvé, utiliser le nom du produit
        if (product && product.title) {
            const fileUrl = getFileUrl(file)
            const extension = fileUrl ? fileUrl.split('.').pop()?.toLowerCase() : ''
            return extension ? `${product.title}.${extension}` : product.title
        }
        
        return `Fichier ${index + 1}`
    }

    // Fonction pour télécharger un fichier - AMÉLIORÉE
    const handleDownloadFile = (file) => {
        const fileUrl = getFileUrl(file)
        if (!fileUrl) {
            alert('URL du fichier non disponible')
            return
        }

        const fileName = getFileName(file, 0)
        const fileType = getFileType(file)
        
        console.log('Téléchargement du fichier:', {
            nom: fileName,
            type: fileType,
            taille: getFormattedFileSize(file) || 'Inconnue',
            url: fileUrl
        })
        
        // Créer un lien de téléchargement
        const link = document.createElement('a')
        link.href = fileUrl
        link.download = fileName
        link.target = '_blank'
        link.rel = 'noopener noreferrer'
        
        // Pour les fichiers PDF/Images, forcer le téléchargement
        if (fileType === 'pdf' || fileType === 'image') {
            link.setAttribute('download', fileName)
        }
        
        // Simuler le clic
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
    }

    // Fonction pour ouvrir l'aperçu
    const handlePreviewFile = (file) => {
        setPreviewFile(file)
        setPreviewLoading(true)
        setPreviewError(false)
    }

    // Fonction pour fermer l'aperçu
    const handleClosePreview = () => {
        setPreviewFile(null)
        setPreviewLoading(false)
        setPreviewError(false)
    }

    // Fonction pour basculer l'affichage de la réponse FAQ
    const toggleFaqAnswer = (faqId) => {
        setExpandedFaqs(prev => ({
            ...prev,
            [faqId]: !prev[faqId]
        }))
    }

    // Fermer le modal avec la touche Escape
    useEffect(() => {
        if (!previewFile) return
        
        const handleEscape = (e) => {
            if (e.key === 'Escape') {
                setPreviewFile(null)
                setPreviewLoading(false)
                setPreviewError(false)
            }
        }
        
        document.addEventListener('keydown', handleEscape)
        // Empêcher le scroll du body quand le modal est ouvert
        document.body.style.overflow = 'hidden'
        
        return () => {
            document.removeEventListener('keydown', handleEscape)
            document.body.style.overflow = 'unset'
        }
    }, [previewFile])

    // Fonction pour transformer le produit au format attendu
    const transformProduct = (productData) => {
        return {
            id: productData.id || productData.product_id,
            title: productData.title || productData.name || 'Produit sans nom',
            description: productData.description || '',
            long_description: productData.long_description || null,
            price: parseFloat(productData.price) || 0,
            discount_price: productData.discount_price ? parseFloat(productData.discount_price) : null,
            originalPrice: productData.discount_price ? parseFloat(productData.price) : null,
            discount: productData.discount || (productData.discount_price ? parseFloat(productData.discount_price) : 0),
            image: productData.image_banner || productData.banner_url || productData.banner || productData.image || productData.image_url || 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=800&h=600&fit=crop',
            category: productData.category || productData.category_name || 'Non catégorisé',
            category_id: productData.category_id || null,
            type: productData.type || 'Autre',
            modele_tarification: productData.modele_tarification || productData.model_tarification || null,
            file_url: productData.file_url || null,
            file_size: productData.file_size || null,
            duration: productData.duration || null,
            instructor: productData.instructor || null,
            rating: productData.rating || 4.5,
            features: productData.features || [],
            files: productData.files || [],
            seo_title: productData.seo_title || null,
            seo_description: productData.seo_description || null,
            seo_slug: productData.seo_slug || null,
            is_featured: productData.is_featured === 1 || productData.is_featured === true || productData.is_featured || false,
            is_active: productData.is_active !== undefined ? (productData.is_active === 1 || productData.is_active === true || productData.is_active) : true
        }
    }

    useEffect(() => {
        const loadProduct = async () => {
            setLoading(true)
            setError(null)
    
            try {
                // 1️⃣ Si le produit vient de la navigation
                if (productFromState && String(productFromState.id) === String(id)) {
                    setProduct(transformProduct(productFromState))
                    return
                }
    
                // 2️⃣ Sinon → appel API
                const res = await api.post(ENDPOINTS.PRODUCTS.READ, {
                    cle_public: CLE_PUBLIC
                })
    
                const products = res?.data || []
                const found = products.find(
                    p => String(p.id || p.product_id) === String(id)
                )
    
                if (!found) {
                    setError('Produit introuvable')
                    return
                }
    
                setProduct(transformProduct(found))
    
            } catch (err) {
                setError(handleApiError(err))
            } finally {
                setLoading(false)
            }
        }
    
        loadProduct()
    }, [id, productFromState])
 
    
    useEffect(() => {
        if (!product) return
    
        const productId = String(product.id)
    
        const loadExtras = async () => {
            // FAQs
            try {
                const res = await api.post(ENDPOINTS.FAQS.READ, {
                    product_id: productId
                })
                setFaqs(res?.data || [])
            } catch {
                setFaqs([])
            }
    
            // Avis
            try {
                const res = await api.post(ENDPOINTS.AVIS.READ, {
                    product_id: productId
                })
                const list = res?.data || []
                setAvis(list)
    
                const total = list.length
                const moyenne = total
                    ? list.reduce((s, a) => s + Number(a.rating || 0), 0) / total
                    : 0
    
                setAvisStats({ total, moyenne })
            } catch {
                setAvis([])
                setAvisStats({ total: 0, moyenne: 0 })
            }

            // Fichiers du produit
            try {
                const res = await api.post(ENDPOINTS.PRODUCTS.READ_FILES, {
                    product_id: productId
                })
                
                console.log('Réponse fichiers API:', res) // Log pour déboguer
                
                // Parser la réponse selon différentes structures possibles
                // Structure attendue: { status: 1, message: "...", data: [...] }
                let filesList = []
                
                if (Array.isArray(res)) {
                    filesList = res
                } else if (Array.isArray(res?.data)) {
                    filesList = res.data
                } else if (Array.isArray(res?.data?.files)) {
                    filesList = res.data.files
                } else if (Array.isArray(res?.files)) {
                    filesList = res.files
                } else if (res?.data && typeof res.data === 'object') {
                    // Si c'est un objet avec des fichiers
                    const dataValues = Object.values(res.data)
                    if (dataValues.length > 0 && Array.isArray(dataValues[0])) {
                        filesList = dataValues[0]
                    } else {
                        filesList = dataValues.filter(item => 
                            item && typeof item === 'object' && 
                            (item.url_fichier || item.file_url || item.url || item.banner_url || item.file_path || item.id)
                        )
                    }
                }
                
                console.log('Fichiers extraits:', filesList)
                console.log('Nombre de fichiers:', filesList.length)
                
                // Log des détails de chaque fichier pour déboguer
                filesList.forEach((file, index) => {
                    console.log(`Fichier ${index + 1}:`, {
                        id: file.id,
                        nom_original: file.nom_original,
                        nom: file.nom,
                        url_fichier: file.url_fichier,
                        url: getFileUrl(file),
                        size: file.size,
                        sizeFormatted: getFormattedFileSize(file),
                        type: file.type || file.file_type,
                        file: file // Objet complet pour debug
                    })
                })
                
                setProductFiles(filesList || [])
            } catch (err) {
                console.error('Erreur détaillée des fichiers:', err)
                console.log('Réponse d\'erreur:', err.response?.data || err)
                setProductFiles([])
            }
        }
    
        loadExtras()
    }, [product])
 
    
    useEffect(() => {
        if (!product || product.type !== 'formation') {
            setChapters([])
            setSubChapters([])
            return
        }
    
        const loadFormation = async () => {
            try {
                const chRes = await api.post(ENDPOINTS.FORMATIONS.READ_CHAPTERS)
                const chaptersList = chRes?.data || []
    
                const productChapters = chaptersList.filter(
                    ch => String(ch.product_id) === String(product.id)
                )
    
                setChapters(productChapters)
    
                const subRes = await api.post(ENDPOINTS.FORMATIONS.READ_SUB_CHAPTERS)
                const subList = subRes?.data || []
    
                setSubChapters(
                    subList.filter(sub =>
                        productChapters.some(ch => String(ch.id) === String(sub.chapitre_id))
                    )
                )
    
            } catch {
                setChapters([])
                setSubChapters([])
            }
        }
    
        loadFormation()
    }, [product])
     
    if (loading) {
        return (
            <div className="detail-container">
                <div className="loading-container">
                    <p>Chargement du produit...</p>
                </div>
            </div>
        )
    }

    if (error || !product) {
        return (
            <div className="detail-container">
                <div className="product-not-found">
                    <h2>Produit introuvable</h2>
                    <p>{error || 'Le produit que vous recherchez n\'existe pas.'}</p>
                    <button onClick={() => navigate('/')} className="btn-back">
                        Retour à l'accueil
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="detail-container">
            <div className="detail-layout">
                <div className="detail-grid">
                    {/* Section Image - Cachée sur mobile */}
                    <div className="detail-image-section">
                        <img src={product.image} alt={product.title} className="detail-image" />
                    </div>

                    {/* Sidebar Informations */}
                    <div className="detail-sidebar">
                        {/* Header avec titre et métadonnées */}
                        <div className="detail-header-section">
                            <h1 className="detail-title">{product.title}</h1>
                            <div className="detail-meta-infos">
                                <div className="meta-sales">
                                    <span className="meta-text">{Math.floor(Math.random() * 10 + 1)} Achats</span>
                                </div>
                                <div className="meta-downloadable">
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                        <path d="M12 14.5L12 4.5M12 14.5C11.2998 14.5 9.99153 12.5057 9.5 12M12 14.5C12.7002 14.5 14.0085 12.5057 14.5 12" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"></path>
                                        <path d="M20 16.5C20 18.982 19.482 19.5 17 19.5H7C4.518 19.5 4 18.982 4 16.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"></path>
                                    </svg>
                                    <span className="meta-text">Téléchargeable</span>
                                </div>
                            </div>
                        </div>

                        {/* Prix */}
                        <div className="detail-price-section">
                            <div className="price-container">
                                {product.originalPrice && (
                                    <span className="detail-price-original">{product.originalPrice.toLocaleString()} FCFA</span>
                                )}
                                <span className="detail-price">{product.price.toLocaleString()} FCFA</span>
                            </div>
                        </div>

                        {/* Bouton d'achat */}
                        <div className="detail-buy-section">
                            <button 
                                className="btn-buy-now"
                                onClick={() => navigate(`/payement?id=${product.id}`)}
                            >
                                Acheter maintenant
                            </button>
                        </div>

                        {/* Moyens de paiement */}
                        <div className="detail-payment-section">
                            <p className="payment-title">Moyens de paiement disponibles</p>
                            {loadingPaymentMethods ? (
                                <div className="payment-methods-loading">
                                    <p>Chargement des méthodes de paiement...</p>
                                </div>
                            ) : (
                                <div className="payment-methods">
                                    {paymentMethods.length > 0 ? (
                                        paymentMethods.map((method, index) => (
                                            <div key={method.code || index} className="payment-method">
                                                <img src={method.icon} alt={method.name} title={method.name} />
                                            </div>
                                        ))
                                    ) : (
                                        <p className="no-payment-methods">Aucune méthode de paiement disponible</p>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Actions (Partager, Contact, Signaler) - Desktop seulement */}
                        <div className="detail-actions-section">
                            <button className="action-btn">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                    <path d="M20.3927 8.03168L18.6457 6.51461C17.3871 5.42153 16.8937 4.83352 16.2121 5.04139C15.3622 5.30059 15.642 6.93609 15.642 7.48824C14.3206 7.48824 12.9468 7.38661 11.6443 7.59836C7.34453 8.29742 6 11.3566 6 14.6525C7.21697 13.9065 8.43274 13.0746 9.8954 12.7289C11.7212 12.2973 13.7603 12.5032 15.642 12.5032C15.642 13.0554 15.3622 14.6909 16.2121 14.9501C16.9844 15.1856 17.3871 14.5699 18.6457 13.4769L20.3927 11.9598C21.4642 11.0293 22 10.564 22 9.99574C22 9.4275 21.4642 8.96223 20.3927 8.03168Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"></path>
                                    <path d="M10.5676 3C6.70735 3.00694 4.68594 3.10152 3.39411 4.39073C2 5.78202 2 8.02125 2 12.4997C2 16.9782 2 19.2174 3.3941 20.6087C4.78821 22 7.03198 22 11.5195 22C16.0071 22 18.2509 22 19.645 20.6087C20.6156 19.64 20.9104 18.2603 21 16" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"></path>
                                </svg>
                                <span>Partager</span>
                            </button>
                            <button className="action-btn">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                    <path d="M22 11.5667C22 16.8499 17.5222 21.1334 12 21.1334C11.3507 21.1343 10.7032 21.0742 10.0654 20.9545C9.60633 20.8682 9.37678 20.8251 9.21653 20.8496C9.05627 20.8741 8.82918 20.9948 8.37499 21.2364C7.09014 21.9197 5.59195 22.161 4.15111 21.893C4.69874 21.2194 5.07275 20.4112 5.23778 19.5448C5.33778 19.0148 5.09 18.5 4.71889 18.1231C3.03333 16.4115 2 14.1051 2 11.5667C2 6.28357 6.47778 2 12 2C17.5222 2 22 6.28357 22 11.5667Z" stroke="currentColor" strokeLinejoin="round"></path>
                                    <path d="M11.9955 12H12.0045M15.991 12H16M8 12H8.00897" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                                </svg>
                                <span>Contact</span>
                            </button>
                            <button className="action-btn">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                    <path d="M13.5 6.5C13.5 7.32843 12.8284 8 12 8C11.1716 8 10.5 7.32843 10.5 6.5C10.5 5.67157 11.1716 5 12 5C12.8284 5 13.5 5.67157 13.5 6.5Z" stroke="currentColor"></path>
                                    <path d="M13.5 12.5C13.5 13.3284 12.8284 14 12 14C11.1716 14 10.5 13.3284 10.5 12.5C10.5 11.6716 11.1716 11 12 11C12.8284 11 13.5 11.6716 13.5 12.5Z" stroke="currentColor"></path>
                                    <path d="M12 17C10.1308 17 9.19615 17 8.5 16.5981C8.04394 16.3348 7.66523 15.9561 7.40192 15.5C7 14.8038 7 13.8692 7 12L7 7C7 5.13077 7 4.19615 7.40192 3.5C7.66523 3.04394 8.04394 2.66523 8.5 2.40192C9.19615 2 10.1308 2 12 2C13.8692 2 14.8038 2 15.5 2.40192C15.9561 2.66523 16.3348 3.04394 16.5981 3.5C17 4.19615 17 5.13077 17 7V12C17 13.8692 17 14.8038 16.5981 15.5C16.3348 15.9561 15.9561 16.3348 15.5 16.5981C14.8038 17 13.8692 17 12 17Z" stroke="currentColor"></path>
                                </svg>
                                <span>Signaler</span>
                            </button>
                        </div>
                    </div>
                </div>

               

                {/* Section Tabs (Description/Fichiers) */}
                <div className="detail-tabs-section">
                    <div className="tabs-container">
                        <div className="tabs-list">
                            <button
                                className={`tab-button ${activeTab === 'description' ? 'active' : ''}`}
                                onClick={() => setActiveTab('description')}
                            >
                                Description
                            </button>
                            {product.type === 'formation' && chapters && chapters.length > 0 && (
                                <button
                                    className={`tab-button ${activeTab === 'chapters' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('chapters')}
                                >
                                    Contenu ({chapters.length})
                                </button>
                            )}
                            <button
                                className={`tab-button ${activeTab === 'files' ? 'active' : ''}`}
                                onClick={() => setActiveTab('files')}
                            >
                                Fichiers ({productFiles && productFiles.length > 0 ? productFiles.length : 0})
                            </button>
                            <button
                                className={`tab-button ${activeTab === 'avis' ? 'active' : ''}`}
                                onClick={() => setActiveTab('avis')}
                            >
                                Avis ({avisStats?.total || 0})
                            </button>
                            {faqs && faqs.length > 0 && (
                                <button
                                    className={`tab-button ${activeTab === 'faqs' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('faqs')}
                                >
                                    FAQs ({faqs.length})
                                </button>
                            )}
                        </div>
                        <div className="tab-content">
                            {activeTab === 'description' && (
                                <div className="product-description">
                                    <p>{product.description}</p>
                                    {product.features && product.features.length > 0 && (
                                        <div className="features-section">
                                            <p><strong>Caractéristiques :</strong></p>
                                            <ol>
                                                {product.features.map((feature, index) => (
                                                    <li key={index}><strong>{feature}</strong></li>
                                                ))}
                                            </ol>
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === 'chapters' && product.type === 'formation' && (
                                <div className="formation-content">
                                    {chapters && chapters.length > 0 ? (
                                        <div className="chapters-list">
                                            {chapters.map(chapter => {
                                                if (!chapter || !chapter.id) return null
                                                
                                                const chapterSubChapters = (subChapters || []).filter(sc => sc && sc.chapitre_id && String(sc.chapitre_id) === String(chapter.id))
                                                const isExpanded = expandedChapters[chapter.id] || false
                                                
                                                return (
                                                    <div key={chapter.id} className="chapter-item">
                                                        <div 
                                                            className="chapter-header" 
                                                            onClick={() => setExpandedChapters(prev => ({
                                                                ...prev,
                                                                [chapter.id]: !prev[chapter.id]
                                                            }))}
                                                        >
                                                            <div className="chapter-info">
                                                                <h3>{chapter.titre || 'Sans titre'}</h3>
                                                                <span className="chapter-count">{chapterSubChapters.length} leçon{chapterSubChapters.length !== 1 ? 's' : ''}</span>
                                                            </div>
                                                            <svg 
                                                                width="20" 
                                                                height="20" 
                                                                viewBox="0 0 24 24" 
                                                                fill="none" 
                                                                stroke="currentColor" 
                                                                strokeWidth="2"
                                                                style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s' }}
                                                            >
                                                                <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round"/>
                                                            </svg>
                                                        </div>
                                                        {isExpanded && (
                                                            <div className="chapter-content">
                                                                {chapter.description && (
                                                                    <p className="chapter-description">{chapter.description}</p>
                                                                )}
                                                                {chapterSubChapters.length > 0 ? (
                                                                    <div className="subchapters-list">
                                                                        {chapterSubChapters.map(subChapter => {
                                                                            if (!subChapter || !subChapter.id) return null
                                                                            
                                                                            return (
                                                                                <div key={subChapter.id} className="subchapter-item">
                                                                                    <div className="subchapter-info">
                                                                                        <h4>{subChapter.titre || 'Sans titre'}</h4>
                                                                                        {subChapter.description && (
                                                                                            <p>{subChapter.description}</p>
                                                                                        )}
                                                                                        {subChapter.type_contenu === 'video' && subChapter.url_video && (
                                                                                            <div 
                                                                                                className="subchapter-video" 
                                                                                                dangerouslySetInnerHTML={{ __html: subChapter.url_video }} 
                                                                                            />
                                                                                        )}
                                                                                        {subChapter.type_contenu === 'texte' && subChapter.contenu_cours && (
                                                                                            <div className="subchapter-text">
                                                                                                <p>{subChapter.contenu_cours}</p>
                                                                                            </div>
                                                                                        )}
                                                                                        {subChapter.type_contenu === 'code_integration' && subChapter.contenu_cours && (
                                                                                            <div 
                                                                                                className="subchapter-code" 
                                                                                                dangerouslySetInnerHTML={{ __html: subChapter.contenu_cours }} 
                                                                                            />
                                                                                        )}
                                                                                    </div>
                                                                                </div>
                                                                            )
                                                                        })}
                                                                    </div>
                                                                ) : (
                                                                    <p className="no-subchapters">Aucune leçon pour ce chapitre</p>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    ) : (
                                        <div className="no-chapters">
                                            <p>Aucun chapitre disponible pour cette formation</p>
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === 'files' && (
                                <div className="product-files">
                                    <div className="files-preview-notice">
                                        <div className="notice-content">
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="notice-icon">
                                                <path d="M2 8C2 8 6.47715 3 12 3C17.5228 3 22 8 22 8" stroke="currentColor" strokeLinecap="round"></path>
                                                <path d="M21.544 13.045C21.848 13.4713 22 13.6845 22 14C22 14.3155 21.848 14.5287 21.544 14.955C20.1779 16.8706 16.6892 21 12 21C7.31078 21 3.8221 16.8706 2.45604 14.955C2.15201 14.5287 2 14.3155 2 14C2 13.6845 2.15201 13.4713 2.45604 13.045C3.8221 11.1294 7.31078 7 12 7C16.6892 7 20.1779 11.1294 21.544 13.045Z" stroke="currentColor"></path>
                                                <path d="M15 14C15 12.3431 13.6569 11 12 11C10.3431 11 9 12.3431 9 14C9 15.6569 10.3431 17 12 17C13.6569 17 15 15.6569 15 14Z" stroke="currentColor"></path>
                                            </svg>
                                            <span>Prévisualisez gratuitement les premières pages avant l'achat</span>
                                        </div>
                                    </div>
                                    <div className="files-list">
                                        {productFiles && productFiles.length > 0 ? (
                                            productFiles.map((file, index) => {
                                                const fileUrl = getFileUrl(file)
                                                const fileType = getFileType(file)
                                                const fileName = getFileName(file, index)
                                                const fileSize = getFormattedFileSize(file)
                                                
                                               
                                                return (
                                                    <div key={file.id || `file-${index}`} className="file-item">
                                                    <div className="file-icon">
                                                            {fileType === 'image' ? (
                                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                                                    <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor"/>
                                                                    <circle cx="8.5" cy="8.5" r="1.5" stroke="currentColor"/>
                                                                    <path d="M21 15l-5-5L5 21" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/>
                                                        </svg>
                                                            ) : fileType === 'pdf' ? (
                                                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                                                    <path d="M20 13V10.6569C20 9.83935 20 9.4306 19.8478 9.06306C19.6955 8.69552 19.4065 8.40649 18.8284 7.82843L14.0919 3.09188C13.593 2.593 13.3436 2.34355 13.0345 2.19575C12.9702 2.165 12.9044 2.13772 12.8372 2.11401C12.5141 2 12.1614 2 11.4558 2C8.21082 2 6.58831 2 5.48933 2.88607C5.26731 3.06508 5.06508 3.26731 4.88607 3.48933C4 4.58831 4 6.21082 4 9.45584V13M13 2.5V3C13 5.82843 13 7.24264 13.8787 8.12132C14.7574 9 16.1716 9 19 9H19.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/>
                                                                </svg>
                                                            ) : (
                                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                                                    <path d="M20 13V10.6569C20 9.83935 20 9.4306 19.8478 9.06306C19.6955 8.69552 19.4065 8.40649 18.8284 7.82843L14.0919 3.09188C13.593 2.593 13.3436 2.34355 13.0345 2.19575C12.9702 2.165 12.9044 2.13772 12.8372 2.11401C12.5141 2 12.1614 2 11.4558 2C8.21082 2 6.58831 2 5.48933 2.88607C5.26731 3.06508 5.06508 3.26731 4.88607 3.48933C4 4.58831 4 6.21082 4 9.45584V13M13 2.5V3C13 5.82843 13 7.24264 13.8787 8.12132C14.7574 9 16.1716 9 19 9H19.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/>
                                                    </svg>
                                                            )}
                                                </div>
                                                <div className="file-info">
                                                            {/* Nom du fichier avec priorité au nom original */}
                                                            <div className="file-name" title={fileName}>
                                                                {fileName}
                                                            </div>
                                                            {/* Métadonnées améliorées : Taille + Type + Nom original si différent */}
                                                    <div className="file-meta">
                                                                {/* Affichage prioritaire de la taille */}
                                                                {fileSize && fileSize !== 'Taille inconnue' && (
                                                                    <span className="file-size">{fileSize}</span>
                                                                )}
                                                                {/* Affichage du type de fichier */}
                                                                {(file.type || file.file_type) && (
                                                                    <span className="file-type-badge">
                                                                        {file.type || (file.file_type ? (file.file_type.split('/')[1]?.toUpperCase() || file.file_type) : '')}
                                                                    </span>
                                                                )}
                                                                {/* Affichage du nom original s'il est disponible et différent du nom affiché */}
                                                                {(file.nom_original || file.original_name || file.original_filename) && 
                                                                 (file.nom_original !== fileName && file.original_name !== fileName && file.original_filename !== fileName) && (
                                                                    <span className="file-original-name" title={`Nom original: ${file.nom_original || file.original_name || file.original_filename}`}>
                                                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginRight: '4px' }}>
                                                                            <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a2.5 2.5 0 0 1 0-5H20"/>
                                                                        </svg>
                                                                        Original
                                                                    </span>
                                                                )}
                                                    </div>
                                                </div>
                                                        <div className="file-actions">
                                                            {/* Bouton Aperçu pour les types supportés */}
                                                            <button 
                                                                className="file-action-btn preview-btn"
                                                                onClick={(e) => {
                                                                    e.preventDefault()
                                                                    e.stopPropagation()
                                                                   
                                                                    if (!fileUrl) {
                                                                        alert(`URL non disponible.\n\nChamps disponibles: ${JSON.stringify(Object.keys(file), null, 2)}\n\nObjet fichier: ${JSON.stringify(file, null, 2)}`)
                                                                        return
                                                                    }
                                                                    
                                                                    // Essayer d'ouvrir l'aperçu même si canPreviewFile retourne false
                                                                    // On vérifiera dans le modal si c'est vraiment prévisualisable
                                                                    const extension = fileUrl.split('.').pop()?.toLowerCase() || ''
                                                                    const isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp'].includes(extension)
                                                                    const isPdf = extension === 'pdf'
                                                                    
                                                                    if (isImage || isPdf || fileType === 'image' || fileType === 'pdf') {
                                                                        handlePreviewFile(file)
                                                                    } else {
                                                                        alert(`Aperçu non disponible pour ce type de fichier.\n\nType détecté: ${fileType}\nExtension: ${extension || 'aucune'}\n\nSeuls les images (jpg, png, gif, webp, svg) et PDF sont supportés.`)
                                                                    }
                                                                }}
                                                                title={fileUrl ? `Voir l'aperçu (${fileType})` : "Aperçu non disponible (URL manquante)"}
                                                                disabled={!fileUrl}
                                                            >
                                                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                                                                    <circle cx="12" cy="12" r="3"/>
                                                                </svg>
                                                                Aperçu
                                                            </button>
                                                            {/* Bouton Télécharger */}
                                                            <button 
                                                                className="file-action-btn download-btn"
                                                                onClick={(e) => {
                                                                    e.preventDefault()
                                                                    e.stopPropagation()
                                                                    console.log('Télécharger cliqué pour:', file)
                                                                    console.log('URL:', fileUrl)
                                                                    if (fileUrl) {
                                                                        handleDownloadFile(file)
                                                                    } else {
                                                                        alert(`URL non disponible. Champs du fichier: ${JSON.stringify(file, null, 2)}`)
                                                                    }
                                                                }}
                                                                title={fileUrl ? "Télécharger" : "Téléchargement non disponible (URL manquante)"}
                                                                disabled={!fileUrl}
                                                            >
                                                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                                                                    <polyline points="7 10 12 15 17 10"/>
                                                                    <line x1="12" y1="15" x2="12" y2="3"/>
                                                                </svg>
                                                                Télécharger
                                                            </button>
                                                </div>
                                                    </div>
                                                )
                                            })
                                        ) : (
                                            <div className="no-files">
                                                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ marginBottom: '1rem', opacity: 0.5 }}>
                                                    <path d="M20 13V10.6569C20 9.83935 20 9.4306 19.8478 9.06306C19.6955 8.69552 19.4065 8.40649 18.8284 7.82843L14.0919 3.09188C13.593 2.593 13.3436 2.34355 13.0345 2.19575C12.9702 2.165 12.9044 2.13772 12.8372 2.11401C12.5141 2 12.1614 2 11.4558 2C8.21082 2 6.58831 2 5.48933 2.88607C5.26731 3.06508 5.06508 3.26731 4.88607 3.48933C4 4.58831 4 6.21082 4 9.45584V13M13 2.5V3C13 5.82843 13 7.24264 13.8787 8.12132C14.7574 9 16.1716 9 19 9H19.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/>
                                                </svg>
                                                <p>Aucun fichier disponible pour ce produit</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {activeTab === 'avis' && (
                                <div className="avis-section">
                                    <div className="avis-header">
                                        <div className="avis-stats">
                                            <div className="avis-rating">
                                                <span className="rating-value">{Number(avisStats?.moyenne || 0).toFixed(1)}</span>
                                                <div className="rating-stars">
                                                    {[1, 2, 3, 4, 5].map(star => {
                                                        const moyenne = Number(avisStats?.moyenne || 0)
                                                        return (
                                                            <svg 
                                                                key={star} 
                                                                width="20" 
                                                                height="20" 
                                                                viewBox="0 0 24 24" 
                                                                fill={star <= Math.round(moyenne) ? "#fbbf24" : "none"} 
                                                                stroke="#fbbf24"
                                                            >
                                                                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                                                            </svg>
                                                        )
                                                    })}
                                                </div>
                                            </div>
                                            <p className="avis-count">{avisStats?.total || 0} avis</p>
                                        </div>
                                        <button 
                                            className="btn-add-avis"
                                            onClick={() => setShowAvisForm(!showAvisForm)}
                                        >
                                            {showAvisForm ? 'Annuler' : 'Laisser un avis'}
                                        </button>
                                    </div>

                                    {showAvisForm && (
                                        <div className="avis-form-container">
                                            <form 
                                                className="avis-form"
                                                onSubmit={async (e) => {
                                                    e.preventDefault()
                                                    setSubmittingAvis(true)
                                                    try {
                                                        await api.post(ENDPOINTS.AVIS.CREATE, {
                                                            product_id: String(product.id),
                                                            user_name: avisForm.user_name,
                                                            rating: String(avisForm.rating),
                                                            comment: avisForm.comment
                                                        })
                                                        alert('Votre avis a été enregistré avec succès!')
                                                        setShowAvisForm(false)
                                                        setAvisForm({ user_name: '', rating: 5, comment: '' })
                                                        // Recharger les avis
                                                        try {
                                                            const avisData = await api.post(ENDPOINTS.AVIS.READ, { 
                                                                product_id: String(product.id) 
                                                            })
                                                            
                                                            let avisList = []
                                                            if (Array.isArray(avisData)) {
                                                                avisList = avisData
                                                            } else if (Array.isArray(avisData?.data)) {
                                                                avisList = avisData.data
                                                            } else if (avisData?.data && typeof avisData.data === 'object') {
                                                                const dataValues = Object.values(avisData.data)
                                                                if (dataValues.length > 0 && Array.isArray(dataValues[0])) {
                                                                    avisList = dataValues[0]
                                                                } else {
                                                                    avisList = dataValues.filter(item => item && typeof item === 'object' && (item.rating || item.comment))
                                                                }
                                                            }
                                                            
                                                            setAvis(avisList || [])
                                                            
                                                            // Recalculer les stats
                                                            if (avisList && avisList.length > 0) {
                                                                const sum = avisList.reduce((acc, a) => acc + (parseInt(a.rating) || 0), 0)
                                                                setAvisStats({ 
                                                                    total: avisList.length, 
                                                                    moyenne: sum / avisList.length 
                                                                })
                                                            } else {
                                                                setAvisStats({ total: 0, moyenne: 0 })
                                                            }
                                                        } catch (reloadErr) {
                                                            console.error('Erreur lors du rechargement des avis:', reloadErr)
                                                        }
                                                    } catch (err) {
                                                        alert('Erreur lors de l\'enregistrement de votre avis: ' + handleApiError(err))
                                                    } finally {
                                                        setSubmittingAvis(false)
                                                    }
                                                }}
                                            >
                                                <div className="form-group">
                                                    <label htmlFor="user_name">Votre nom</label>
                                                    <input
                                                        type="text"
                                                        id="user_name"
                                                        value={avisForm.user_name}
                                                        onChange={(e) => setAvisForm({ ...avisForm, user_name: e.target.value })}
                                                        required
                                                        placeholder="Votre nom"
                                                    />
                                                </div>
                                                <div className="form-group">
                                                    <label htmlFor="rating">Note</label>
                                                    <div className="rating-input">
                                                        {[1, 2, 3, 4, 5].map(star => (
                                                            <button
                                                                key={star}
                                                                type="button"
                                                                className={`star-btn ${star <= avisForm.rating ? 'active' : ''}`}
                                                                onClick={() => setAvisForm({ ...avisForm, rating: star })}
                                                            >
                                                                <svg width="24" height="24" viewBox="0 0 24 24" fill={star <= avisForm.rating ? "#fbbf24" : "none"} stroke="#fbbf24">
                                                                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                                                                </svg>
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="form-group">
                                                    <label htmlFor="comment">Votre commentaire</label>
                                                    <textarea
                                                        id="comment"
                                                        value={avisForm.comment}
                                                        onChange={(e) => setAvisForm({ ...avisForm, comment: e.target.value })}
                                                        required
                                                        rows="4"
                                                        placeholder="Partagez votre expérience..."
                                                    />
                                                </div>
                                                <button type="submit" className="btn-submit-avis" disabled={submittingAvis}>
                                                    {submittingAvis ? 'Envoi...' : 'Publier mon avis'}
                                                </button>
                                            </form>
                                        </div>
                                    )}

                                    <div className="avis-list">
                                        {avis && avis.length > 0 ? (
                                            avis.map((avi, index) => {
                                                if (!avi) return null
                                                
                                                return (
                                                    <div key={avi.id || `avis-${index}`} className="avis-item">
                                                        <div className="avis-item-header">
                                                            <div className="avis-user">
                                                                <div className="avis-user-avatar">
                                                                    {avi.user_name ? avi.user_name.charAt(0).toUpperCase() : 'A'}
                                                                </div>
                                                                <div className="avis-user-info">
                                                                    <h4>{avi.user_name || 'Anonyme'}</h4>
                                                                    <div className="avis-rating-small">
                                                                        {[1, 2, 3, 4, 5].map(star => {
                                                                            const rating = parseInt(avi.rating) || 0
                                                                            return (
                                                                                <svg 
                                                                                    key={star} 
                                                                                    width="16" 
                                                                                    height="16" 
                                                                                    viewBox="0 0 24 24" 
                                                                                    fill={star <= rating ? "#fbbf24" : "none"} 
                                                                                    stroke="#fbbf24"
                                                                                >
                                                                                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                                                                                </svg>
                                                                            )
                                                                        })}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            {avi.created_at && (
                                                                <span className="avis-date">
                                                                    {new Date(avi.created_at).toLocaleDateString('fr-FR')}
                                                                </span>
                                                            )}
                                                        </div>
                                                        {avi.comment && (
                                                            <p className="avis-comment">{avi.comment}</p>
                                                        )}
                                                    </div>
                                                )
                                            })
                                        ) : (
                                            <div className="no-avis">
                                                <p>Aucun avis pour ce produit. Soyez le premier à en laisser un!</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {activeTab === 'faqs' && (
                                <div className="faqs-section">
                                    {faqs && faqs.length > 0 ? (
                                        <div className="faqs-list">
                                            {faqs.map((faq, index) => {
                                                const isExpanded = expandedFaqs[faq.id || `faq-${index}`]
                                                
                                                return (
                                                    <div key={faq.id || `faq-${index}`} className="faq-item">
                                                        <div 
                                                            className="faq-question-header"
                                                            onClick={() => toggleFaqAnswer(faq.id || `faq-${index}`)}
                                                            style={{ cursor: 'pointer' }}
                                                        >
                                                            <div className="faq-question-content">
                                                                <button 
                                                                    className="faq-toggle-btn"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation()
                                                                        toggleFaqAnswer(faq.id || `faq-${index}`)
                                                                    }}
                                                                    title={isExpanded ? 'Masquer la réponse' : 'Afficher la réponse'}
                                                                >
                                                                    <svg 
                                                                        width="20" 
                                                                        height="20" 
                                                                        viewBox="0 0 24 24" 
                                                                        fill="none" 
                                                                        stroke="currentColor" 
                                                                        strokeWidth="2"
                                                                        style={{ 
                                                                            transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)', 
                                                                            transition: 'transform 0.3s' 
                                                                        }}
                                                                    >
                                                                        <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round"/>
                                                                    </svg>
                                                                </button>
                                                                <h4 className="faq-question-text">
                                                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginRight: '0.5rem', verticalAlign: 'middle' }}>
                                                                        <circle cx="12" cy="12" r="10"/>
                                                                        <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/>
                                                                        <path d="M12 17h.01"/>
                                                                    </svg>
                                                                    {faq.question || 'Question sans titre'}
                                                                </h4>
                                                            </div>
                                                        </div>
                                                        {isExpanded && (
                                                            <div className="faq-answer">
                                                                <p>{faq.answer || 'Aucune réponse disponible'}</p>
                                                            </div>
                                                        )}
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    ) : (
                                        <div className="no-faqs">
                                            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ marginBottom: '1rem', opacity: 0.5 }}>
                                                <circle cx="12" cy="12" r="10"/>
                                                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/>
                                                <path d="M12 17h.01"/>
                                            </svg>
                                            <p>Aucune FAQ disponible pour ce produit</p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal d'aperçu de fichier */}
            {previewFile && (
                <div className="file-preview-modal" onClick={handleClosePreview}>
                    <div className="file-preview-content" onClick={(e) => e.stopPropagation()}>
                        <div className="file-preview-header">
                            <div className="preview-header-info">
                                <h3>{getFileName(previewFile, 0)}</h3>
                                {(() => {
                                    const formattedSize = getFormattedFileSize(previewFile)
                                    return formattedSize && formattedSize !== 'Taille inconnue' && (
                                        <span className="preview-file-size">
                                            {formattedSize}
                                        </span>
                                    )
                                })()}
                            </div>
                            <button className="close-preview-btn" onClick={handleClosePreview} title="Fermer">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <line x1="18" y1="6" x2="6" y2="18"/>
                                    <line x1="6" y1="6" x2="18" y2="18"/>
                                </svg>
                            </button>
                        </div>
                        <div className="file-preview-body">
                            {previewLoading && !previewError && (
                                <div className="preview-loading">
                                    <div className="loading-spinner"></div>
                                    <p>Chargement de l'aperçu...</p>
                                </div>
                            )}
                            
                            {(() => {
                                const fileType = getFileType(previewFile)
                                const fileUrl = getFileUrl(previewFile)
                                
                                // Vérifier si c'est un PDF (même si le type est "document")
                                const isPdf = fileType === 'pdf' || (fileUrl && fileUrl.toLowerCase().endsWith('.pdf'))
                                
                                if (previewError) {
                                    return (
                                        <div className="preview-error">
                                            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ opacity: 0.5, marginBottom: '1rem' }}>
                                                <circle cx="12" cy="12" r="10"/>
                                                <line x1="12" y1="8" x2="12" y2="12"/>
                                                <line x1="12" y1="16" x2="12.01" y2="16"/>
                                            </svg>
                                            <p>Impossible de charger l'aperçu du fichier</p>
                                            <p className="error-hint">Le fichier peut être corrompu ou inaccessible</p>
                                            <button 
                                                className="btn-download-from-preview"
                                                onClick={() => {
                                                    handleDownloadFile(previewFile)
                                                }}
                                            >
                                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                                                    <polyline points="7 10 12 15 17 10"/>
                                                    <line x1="12" y1="15" x2="12" y2="3"/>
                                                </svg>
                                                Télécharger le fichier
                                            </button>
                                        </div>
                                    )
                                }
                                
                                if (!previewError && fileType === 'image') {
                                    return (
                                        <div className="preview-image-container">
                                            <img 
                                                src={fileUrl} 
                                                alt={getFileName(previewFile, 0)}
                                                className="preview-image"
                                                onLoad={() => {
                                                    setPreviewLoading(false)
                                                    setPreviewError(false)
                                                }}
                                                onError={() => {
                                                    setPreviewLoading(false)
                                                    setPreviewError(true)
                                                }}
                                            />
                                        </div>
                                    )
                                }
                                
                                if (!previewError && isPdf) {
                                    return (
                                        <div className="preview-pdf-container">
                                            <iframe 
                                                src={fileUrl} 
                                                className="preview-iframe"
                                                title={`Aperçu PDF - ${getFileName(previewFile, 0)}`}
                                                onLoad={() => {
                                                    setPreviewLoading(false)
                                                    setPreviewError(false)
                                                }}
                                                onError={() => {
                                                    setPreviewLoading(false)
                                                    setPreviewError(true)
                                                }}
                                            />
                                        </div>
                                    )
                                }
                                
                                return (
                                    <div className="preview-unsupported">
                                        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ opacity: 0.5 }}>
                                            <path d="M20 13V10.6569C20 9.83935 20 9.4306 19.8478 9.06306C19.6955 8.69552 19.4065 8.40649 18.8284 7.82843L14.0919 3.09188C13.593 2.593 13.3436 2.34355 13.0345 2.19575C12.9702 2.165 12.9044 2.13772 12.8372 2.11401C12.5141 2 12.1614 2 11.4558 2C8.21082 2 6.58831 2 5.48933 2.88607C5.26731 3.06508 5.06508 3.26731 4.88607 3.48933C4 4.58831 4 6.21082 4 9.45584V13M13 2.5V3C13 5.82843 13 7.24264 13.8787 8.12132C14.7574 9 16.1716 9 19 9H19.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/>
                                        </svg>
                                        <p>Aperçu non disponible pour ce type de fichier</p>
                                        <p className="unsupported-hint">Vous pouvez télécharger le fichier pour l'ouvrir avec une application appropriée</p>
                                        <button 
                                            className="btn-download-from-preview"
                                            onClick={() => {
                                                handleDownloadFile(previewFile)
                                            }}
                                        >
                                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                                                <polyline points="7 10 12 15 17 10"/>
                                                <line x1="12" y1="15" x2="12" y2="3"/>
                                            </svg>
                                            Télécharger le fichier
                                        </button>
                                    </div>
                                )
                            })()}
                        </div>
                        <div className="file-preview-footer">
                            <div className="preview-footer-info">
                                <span className="preview-file-type">
                                    Type: {getFileType(previewFile).toUpperCase()}
                                </span>
                            </div>
                            <button 
                                className="btn-download-from-preview"
                                onClick={() => {
                                    handleDownloadFile(previewFile)
                                }}
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                                    <polyline points="7 10 12 15 17 10"/>
                                    <line x1="12" y1="15" x2="12" y2="3"/>
                                </svg>
                                Télécharger
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default DetailScreen