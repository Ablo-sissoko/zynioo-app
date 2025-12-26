import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Carde.css'

function Carde({ product }) {
    const navigate = useNavigate()
    const { id, title, description, discount_price, price, discount, image, category, rating, avisCount } = product || {
        id: 1,
        title: 'Produit Digital Premium',
        description: 'Description du produit digital avec toutes les fonctionnalités incluses',
        discount_price: 2500,
        price: 500,
        discount: 40,
        image: 'https://via.placeholder.com/300x200?text=Produit+Digital',
        category: 'Logiciel',
        rating: 4.5,
        avisCount: 0
    }

    const handleBuyNow = (e) => {
        e.preventDefault()
        e.stopPropagation()
        navigate(`/payement?id=${id}`)
    }


    const handleCardClick = () => {
        navigate(`/detail/${product.id}`, { state: { product } })
    }

    return (
        <div className="product-card" onClick={handleCardClick}>
            <Link to={`/detail/${product.id}`} className="card-link" onClick={(e) => e.stopPropagation()}>
                <div className="card-image-container">
                    <img src={image} alt={title} className="card-image" />
                    <div className="card-overlay">
                        <span className="card-category">{category}</span>
                        {discount && discount > 0 && (
                            <span className="card-discount">-{discount}%</span>
                        )}
                    </div>
                </div>
                
                <div className="card-content">
                    <h3 className="card-title">{title}</h3>
                    <p className="card-description">{description}</p>
                    <div className="card-rating">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                        </svg>
                        <span>{rating || 0}</span>
                        <span className="rating-count">
                            ({avisCount || 0} {avisCount === 1 ? 'avis' : 'avis'})
                        </span>
                    </div>
                    <div className="card-footer">
                        
                        <div className="card-price">
                            {discount_price ? (
                                <>
                                    <span className="price-original">{price} FCFA</span>
                                    <span className="price-amount">{discount_price} FCFA</span>
                                </>
                            ) : (
                                <span className="price-amount">{price} FCFA</span>
                            )}
                        </div>
                    </div>
                </div>
            </Link>
            
            <button className="card-add-btn" onClick={handleBuyNow}>
                Acheter maintenant
            </button>
        </div>
    )
}

export default Carde