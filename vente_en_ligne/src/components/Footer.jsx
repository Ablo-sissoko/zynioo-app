import React from 'react'
import { Link } from 'react-router-dom'
import './Footer.css'

function Footer() {
    return (
        <footer className="footer">
            <div className="footer-container">
                <div className="footer-section">
                    <h3 className="footer-title">Chariow</h3>
                    <p className="footer-description">
                        Votre destination pour les produits digitaux de qualité. 
                        Découvrez une large sélection de produits numériques.
                    </p>
                    <div className="social-links">
                        <a href="#" className="social-link" aria-label="Facebook">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
                            </svg>
                        </a>
                        <a href="#" className="social-link" aria-label="Twitter">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"/>
                            </svg>
                        </a>
                        <a href="#" className="social-link" aria-label="Instagram">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" fill="white"/>
                                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                            </svg>
                        </a>
                    </div>
                </div>

                <div className="footer-section">
                    <h4 className="footer-heading">Navigation</h4>
                    <ul className="footer-links">
                        <li><Link to="/" className="footer-link">Accueil</Link></li>
                        <li><Link to="/" className="footer-link">Produits</Link></li>
                        <li><Link to="/" className="footer-link">Catégories</Link></li>
                        <li><Link to="/" className="footer-link">Nouveautés</Link></li>
                    </ul>
                </div>

                <div className="footer-section">
                    <h4 className="footer-heading">Support</h4>
                    <ul className="footer-links">
                        <li><Link to="/" className="footer-link">Centre d'aide</Link></li>
                        <li><Link to="/" className="footer-link">Contact</Link></li>
                        <li><Link to="/" className="footer-link">FAQ</Link></li>
                        <li><Link to="/" className="footer-link">Retours</Link></li>
                    </ul>
                </div>

                <div className="footer-section">
                    <h4 className="footer-heading">Légal</h4>
                    <ul className="footer-links">
                        <li><Link to="/" className="footer-link">Conditions d'utilisation</Link></li>
                        <li><Link to="/" className="footer-link">Politique de confidentialité</Link></li>
                        <li><Link to="/" className="footer-link">Mentions légales</Link></li>
                        <li><Link to="/" className="footer-link">CGV</Link></li>
                    </ul>
                </div>
            </div>

            <div className="footer-bottom">
                <div className="footer-bottom-container">
                    <p className="footer-copyright">
                        © {new Date().getFullYear()} Chariow. Tous droits réservés.
                    </p>
                    <div className="footer-payment">
                        <span className="payment-text">Paiements sécurisés:</span>
                        <div className="payment-icons">
                            <span className="payment-icon">💳</span>
                            <span className="payment-icon">🔒</span>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    )
}

export default Footer