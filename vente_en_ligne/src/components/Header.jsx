import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import './Header.css'

function Header() {
    const [isMenuOpen, setIsMenuOpen] = useState(false)

    const toggleMenu = () => {
        setIsMenuOpen(!isMenuOpen)
    }

    const closeMenu = () => {
        setIsMenuOpen(false)
    }

    return (
        <header className="header">
            <div className="header-container">
                <Link to="/" className="logo" onClick={closeMenu}>
                    <span className="logo-text">Chariow</span>
                </Link>

                <nav className="nav-menu">
                    <Link to="/" className="nav-link">Produits</Link>
                    <Link to="/apropos" className="nav-link">À propos</Link>
                    <Link to="/contacts" className="nav-link">Contact</Link>
                </nav>

                <div className="header-actions">
                    <button className="search-btn" aria-label="Rechercher">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="11" cy="11" r="8"></circle>
                            <path d="m21 21-4.35-4.35"></path>
                        </svg>
                    </button>
                    <Link to="/payement" className="cart-btn" aria-label="Panier">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="9" cy="21" r="1"></circle>
                            <circle cx="20" cy="21" r="1"></circle>
                            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                        </svg>
                        <span className="cart-badge">0</span>
                    </Link>
                    <button
                        className="menu-toggle"
                        onClick={toggleMenu}
                        aria-label="Menu"
                        aria-expanded={isMenuOpen}
                    >
                        {isMenuOpen ? (
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <line x1="18" y1="6" x2="6" y2="18"></line>
                                <line x1="6" y1="6" x2="18" y2="18"></line>
                            </svg>
                        ) : (
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <line x1="3" y1="12" x2="21" y2="12"></line>
                                <line x1="3" y1="6" x2="21" y2="6"></line>
                                <line x1="3" y1="18" x2="21" y2="18"></line>
                            </svg>
                        )}
                    </button>
                </div>
            </div>

            {/* Overlay pour fermer le menu */}
            {isMenuOpen && (
                <div className="menu-overlay" onClick={closeMenu}></div>
            )}

            {/* Menu mobile drawer */}
            <div className={`mobile-menu ${isMenuOpen ? 'open' : ''}`}>
                <div className="mobile-menu-header">
                    <span className="mobile-menu-title">Menu</span>
                    <button className="menu-close-btn" onClick={closeMenu} aria-label="Fermer le menu">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                </div>
                <nav className="mobile-nav-menu">
                    <Link to="/" className="mobile-nav-link" onClick={closeMenu}>
                        Produits
                    </Link>
                    <Link to="/apropos" className="mobile-nav-link" onClick={closeMenu}>
                        À propos
                    </Link>
                    <Link to="/contacts" className="mobile-nav-link" onClick={closeMenu}>
                        Contact
                    </Link>
                </nav>
            </div>
        </header>
    )
}

export default Header