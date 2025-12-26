import React, { useState } from 'react'
import { MdEmail, MdPhone, MdWhatsapp, MdLocationOn, MdAccessTime, MdSend } from 'react-icons/md'
import './Contacts.css'

function Contacts() {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        phone: '',
        email: '',
        message: ''
    })

    const [focusedField, setFocusedField] = useState(null)

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        })
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        console.log('Formulaire soumis:', formData)
        alert('Merci pour votre message ! Nous vous répondrons dans les plus brefs délais.')
        setFormData({ firstName: '', lastName: '', phone: '', email: '', message: '' })
    }

    return (
        <div className="contacts-wrapper">
            <div className="contacts-container">
                {/* Header Section */}
                <div className="contacts-header">
                    <h1 className="contacts-title">Contactez-nous</h1>
                    <p className="contacts-subtitle">
                        Une question ? Un problème ? Notre équipe est à votre écoute pour vous accompagner.
                    </p>
                </div>

                {/* Contact Information List */}
                <div className="contact-info-section">
                    <div className="contact-info-item">
                        <div className="contact-info-icon">
                            <MdPhone />
                        </div>
                        <div className="contact-info-content">
                            <div className="contact-info-label">Appelez-nous</div>
                            <a href="tel:+33123456789" className="contact-info-link">
                                +33 1 23 45 67 89
                            </a>
                        </div>
                    </div>

                    <div className="contact-info-item">
                        <div className="contact-info-icon">
                            <MdWhatsapp />
                        </div>
                        <div className="contact-info-content">
                            <div className="contact-info-label">Ecrivez-nous sur WhatsApp</div>
                            <a href="https://wa.me/33123456789" target="_blank" rel="noopener noreferrer" className="contact-info-link">
                                https://wa.me/33123456789
                            </a>
                        </div>
                    </div>

                    <div className="contact-info-item">
                        <div className="contact-info-icon">
                            <MdEmail />
                        </div>
                        <div className="contact-info-content">
                            <div className="contact-info-label">Envoyez-nous un email</div>
                            <a href="mailto:contact@chariow.com" target="_blank" rel="noopener noreferrer" className="contact-info-link">
                                contact@chariow.com
                            </a>
                        </div>
                    </div>

                    <div className="contact-info-item">
                        <div className="contact-info-icon">
                            <MdLocationOn />
                        </div>
                        <div className="contact-info-content">
                            <div className="contact-info-label">Adresse</div>
                            <div className="contact-info-text">
                                123 Rue de la Technologie<br />75001 Paris, France
                            </div>
                        </div>
                    </div>

                    <div className="contact-info-item">
                        <div className="contact-info-icon">
                            <MdAccessTime />
                        </div>
                        <div className="contact-info-content">
                            <div className="contact-info-label">Horaires</div>
                            <div className="contact-info-text">
                                Lun - Ven: 9h - 18h<br />Sam: 10h - 16h
                            </div>
                        </div>
                    </div>
                </div>

                {/* Contact Form - Full Width */}
                <div className="contact-form-section">
                    <div className="form-header">
                        <h2 className="form-title">Envoyez-nous un message</h2>
                        <p className="form-description">
                            Remplissez le formulaire ci-dessous et nous vous répondrons rapidement.
                        </p>
                    </div>

                    <form className="contact-form" onSubmit={handleSubmit}>
                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="firstName" className={`form-label ${focusedField === 'firstName' ? 'focused' : ''}`}>
                                    Prénom<span className="required"> </span>
                                </label>
                                <input
                                    type="text"
                                    id="firstName"
                                    name="firstName"
                                    value={formData.firstName}
                                    onChange={handleChange}
                                    onFocus={() => setFocusedField('firstName')}
                                    onBlur={() => setFocusedField(null)}
                                    className="form-input"
                                    placeholder="Votre prénom"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="lastName" className={`form-label ${focusedField === 'lastName' ? 'focused' : ''}`}>
                                    Nom<span className="required"> </span>
                                </label>
                                <input
                                    type="text"
                                    id="lastName"
                                    name="lastName"
                                    value={formData.lastName}
                                    onChange={handleChange}
                                    onFocus={() => setFocusedField('lastName')}
                                    onBlur={() => setFocusedField(null)}
                                    className="form-input"
                                    placeholder="Votre nom"
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="phone" className={`form-label ${focusedField === 'phone' ? 'focused' : ''}`}>
                                    Téléphone<span className="required"> </span>
                                </label>
                                <input
                                    type="tel"
                                    id="phone"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    onFocus={() => setFocusedField('phone')}
                                    onBlur={() => setFocusedField(null)}
                                    className="form-input"
                                    placeholder="+223 XX XX XX XX"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="email" className={`form-label ${focusedField === 'email' ? 'focused' : ''}`}>
                                    Email<span className="required"> </span>
                                </label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    onFocus={() => setFocusedField('email')}
                                    onBlur={() => setFocusedField(null)}
                                    className="form-input"
                                    placeholder="votre@email.com"
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="message" className={`form-label ${focusedField === 'message' ? 'focused' : ''}`}>
                                Message<span className="required"> </span>
                            </label>
                            <textarea
                                id="message"
                                name="message"
                                value={formData.message}
                                onChange={handleChange}
                                onFocus={() => setFocusedField('message')}
                                onBlur={() => setFocusedField(null)}
                                className="form-textarea"
                                rows="6"
                                placeholder="Dites-nous comment nous pouvons vous aider..."
                                required
                            ></textarea>
                        </div>

                        <button type="submit" className="form-submit">
                            <span>Envoyer le message</span>
                            <MdSend className="submit-icon" />
                        </button>
                    </form>
                </div>
            </div>
        </div>
    )
}

export default Contacts
