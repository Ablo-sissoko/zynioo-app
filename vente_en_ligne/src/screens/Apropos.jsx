import React from 'react'
import { 
    MdRocketLaunch, 
    MdSecurity, 
    MdFlashOn, 
    MdSupportAgent,
    MdStar,
    MdTrendingUp,
    MdPeople,
    MdVerified
} from 'react-icons/md'
import './Apropos.css'

function Apropos() {
    return (
        <div className="apropos-wrapper">
            <div className="apropos-container">
                {/* Hero Section */}
                <div className="apropos-hero">
                    <h1 className="apropos-title">À propos de Chariow</h1>
                    
                    
                </div>

                {/* Mission Section */}
                <section className="apropos-section mission-section">
                    <div className="mission-header">
                        <div className="mission-icon-wrapper">
                            <MdStar className="mission-icon" />
                        </div>
                        <h2 className="section-title">Notre Mission</h2>
                    </div>
                    <div className="mission-content">
                        <p className="mission-text">
                            Chariow est une plateforme dédiée à la vente de produits digitaux de qualité. 
                            Notre mission est de vous offrir un accès facile à des solutions numériques innovantes 
                            qui répondent à vos besoins professionnels et personnels. Nous croyons que chacun 
                            mérite d'avoir accès à des outils digitaux performants pour réaliser ses projets.
                        </p>
                    </div>
                </section>

                {/* Features Section */}
              

                {/* Values Section - KEEP AS IS */}
                <section className="apropos-section values-section">
                    <div className="values-content">
                        <div className="values-text">
                            <h2 className="section-title">Notre Engagement</h2>
                            <p className="section-description">
                                Chez Chariow, nous nous engageons à vous offrir une expérience d'achat exceptionnelle. 
                                Chaque produit est soigneusement sélectionné pour garantir votre satisfaction. 
                                Votre confiance est notre priorité et nous travaillons chaque jour pour la mériter.
                            </p>
                            <p className="section-description">
                                Nous croyons en la transparence, l'honnêteté et l'excellence dans tout ce que nous faisons. 
                                Notre objectif est de vous aider à réussir en vous fournissant les meilleurs outils digitaux 
                                disponibles sur le marché.
                            </p>
                        </div>
                        <div className="values-stats">
                            <div className="stat-item">
                                <div className="stat-icon">
                                    <MdPeople />
                                </div>
                                <div className="stat-content">
                                    <div className="stat-number">10K+</div>
                                    <div className="stat-label">Clients satisfaits</div>
                                </div>
                            </div>
                            <div className="stat-item">
                                <div className="stat-icon">
                                    <MdStar />
                                </div>
                                <div className="stat-content">
                                    <div className="stat-number">500+</div>
                                    <div className="stat-label">Produits disponibles</div>
                                </div>
                            </div>
                            <div className="stat-item">
                                <div className="stat-icon">
                                    <MdTrendingUp />
                                </div>
                                <div className="stat-content">
                                    <div className="stat-number">98%</div>
                                    <div className="stat-label">Taux de satisfaction</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    )
}

export default Apropos
