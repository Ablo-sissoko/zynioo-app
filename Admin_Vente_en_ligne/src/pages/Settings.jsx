import { useState } from 'react'
import { 
  MdSave,
  MdNotifications,
  MdSecurity,
  MdPeople,
  MdSettings as MdSettingsIcon,
  MdEmail,
  MdPhone,
  MdLanguage,
  MdPalette,
  MdLocationOn,
  MdEdit,
  MdDelete,
  MdAdd,
  MdShoppingCart,
  MdAnalytics,
  MdLock,
  MdTimer,
  MdVpnKey
} from 'react-icons/md'
import './Settings.css'

function Settings() {
  const [settings, setSettings] = useState({
    // Paramètres généraux
    storeName: 'Chariow',
    storeEmail: 'contact@chariow.com',
    storePhone: '+33 1 23 45 67 89',
    storeAddress: '123 Rue de la Technologie, 75001 Paris, France',
    language: 'fr',
    timezone: 'Europe/Paris',
    currency: 'XOF',
    
    // Notifications
    emailNotifications: true,
    orderNotifications: true,
    productNotifications: true,
    customerNotifications: false,
    
    // Sécurité
    twoFactorAuth: false,
    sessionTimeout: 30,
    passwordExpiry: 90,
    
    // Intégrations
    paymentGateway: 'stripe',
    emailService: 'smtp',
    analytics: true
  })

  const [adminUsers, setAdminUsers] = useState([
    {
      id: 1,
      name: 'Administrateur',
      email: 'admin@chariow.com',
      role: 'admin',
      status: 'active',
      lastLogin: '2024-01-15'
    },
    {
      id: 2,
      name: 'Modérateur',
      email: 'moderator@chariow.com',
      role: 'moderator',
      status: 'active',
      lastLogin: '2024-01-14'
    }
  ])

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }))
  }

  const handleSave = () => {
    alert('Paramètres sauvegardés avec succès!')
  }

  return (
    <div className="settings-page-new">
      <div className="settings-header">
        <div>
          <h1>Paramètres</h1>
          <p>Gérez la configuration de votre plateforme</p>
        </div>
        <button className="save-all-btn" onClick={handleSave}>
          <MdSave />
          Enregistrer tout
        </button>
      </div>

      <div className="settings-grid">
        {/* Section Général */}
        <div className="settings-card">
          <div className="card-header">
            <div className="card-icon general">
              <MdSettingsIcon />
            </div>
            <div>
              <h2>Informations générales</h2>
              <p>Configuration de base du magasin</p>
            </div>
          </div>
          
          <div className="card-content">
            <div className="input-group">
              <label>Nom du magasin</label>
              <input
                type="text"
                value={settings.storeName}
                onChange={(e) => handleSettingChange('storeName', e.target.value)}
                placeholder="Nom de votre magasin"
              />
            </div>

            <div className="input-group">
              <label>Email</label>
              <div className="input-with-icon-left">
                <MdEmail />
                <input
                  type="email"
                  value={settings.storeEmail}
                  onChange={(e) => handleSettingChange('storeEmail', e.target.value)}
                  placeholder="contact@example.com"
                />
              </div>
            </div>

            <div className="input-group">
              <label>Téléphone</label>
              <div className="input-with-icon-left">
                <MdPhone />
                <input
                  type="tel"
                  value={settings.storePhone}
                  onChange={(e) => handleSettingChange('storePhone', e.target.value)}
                  placeholder="+33 1 23 45 67 89"
                />
              </div>
            </div>

            <div className="input-group">
              <label>Adresse</label>
              <div className="input-with-icon-left">
                <MdLocationOn />
                <textarea
                  value={settings.storeAddress}
                  onChange={(e) => handleSettingChange('storeAddress', e.target.value)}
                  placeholder="Adresse complète"
                  rows="2"
                />
              </div>
            </div>

            <div className="input-row">
              <div className="input-group">
                <label>Langue</label>
                <div className="input-with-icon-left">
                  <MdLanguage />
                  <select
                    value={settings.language}
                    onChange={(e) => handleSettingChange('language', e.target.value)}
                  >
                    <option value="fr">Français</option>
                    <option value="en">English</option>
                    <option value="es">Español</option>
                  </select>
                </div>
              </div>

              <div className="input-group">
                <label>Devise</label>
                <select
                  value={settings.currency}
                  onChange={(e) => handleSettingChange('currency', e.target.value)}
                >
                  <option value="XOF">F CFA (XOF)</option>
                  <option value="EUR">Euro (EUR)</option>
                  <option value="USD">Dollar (USD)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Section Notifications */}
        <div className="settings-card">
          <div className="card-header">
            <div className="card-icon notifications">
              <MdNotifications />
            </div>
            <div>
              <h2>Notifications</h2>
              <p>Gérez vos alertes et notifications</p>
            </div>
          </div>
          
          <div className="card-content">
            <div className="toggle-item">
              <div className="toggle-info">
                <div className="toggle-icon">
                  <MdEmail />
                </div>
                <div>
                  <h3>Notifications par email</h3>
                  <p>Recevoir des notifications par email</p>
                </div>
              </div>
              <label className="switch">
                <input
                  type="checkbox"
                  checked={settings.emailNotifications}
                  onChange={(e) => handleSettingChange('emailNotifications', e.target.checked)}
                />
                <span className="slider"></span>
              </label>
            </div>

            <div className="toggle-item">
              <div className="toggle-info">
                <div className="toggle-icon">
                  <MdShoppingCart />
                </div>
                <div>
                  <h3>Notifications de commandes</h3>
                  <p>Alertes pour nouvelles commandes</p>
                </div>
              </div>
              <label className="switch">
                <input
                  type="checkbox"
                  checked={settings.orderNotifications}
                  onChange={(e) => handleSettingChange('orderNotifications', e.target.checked)}
                />
                <span className="slider"></span>
              </label>
            </div>

            <div className="toggle-item">
              <div className="toggle-info">
                <div className="toggle-icon">
                  <MdSettingsIcon />
                </div>
                <div>
                  <h3>Notifications de produits</h3>
                  <p>Alertes pour changements produits</p>
                </div>
              </div>
              <label className="switch">
                <input
                  type="checkbox"
                  checked={settings.productNotifications}
                  onChange={(e) => handleSettingChange('productNotifications', e.target.checked)}
                />
                <span className="slider"></span>
              </label>
            </div>

            <div className="toggle-item">
              <div className="toggle-info">
                <div className="toggle-icon">
                  <MdPeople />
                </div>
                <div>
                  <h3>Notifications de clients</h3>
                  <p>Alertes pour nouveaux clients</p>
                </div>
              </div>
              <label className="switch">
                <input
                  type="checkbox"
                  checked={settings.customerNotifications}
                  onChange={(e) => handleSettingChange('customerNotifications', e.target.checked)}
                />
                <span className="slider"></span>
              </label>
            </div>
          </div>
        </div>

        {/* Section Sécurité */}
        <div className="settings-card">
          <div className="card-header">
            <div className="card-icon security">
              <MdSecurity />
            </div>
            <div>
              <h2>Sécurité</h2>
              <p>Protection de votre compte</p>
            </div>
          </div>
          
          <div className="card-content">
            <div className="toggle-item">
              <div className="toggle-info">
                <div className="toggle-icon">
                  <MdLock />
                </div>
                <div>
                  <h3>Authentification à deux facteurs</h3>
                  <p>Double protection pour votre compte</p>
                </div>
              </div>
              <label className="switch">
                <input
                  type="checkbox"
                  checked={settings.twoFactorAuth}
                  onChange={(e) => handleSettingChange('twoFactorAuth', e.target.checked)}
                />
                <span className="slider"></span>
              </label>
            </div>

            <div className="input-group">
              <label>Délai d'expiration de session (minutes)</label>
              <div className="input-with-icon-left">
                <MdTimer />
                <input
                  type="number"
                  value={settings.sessionTimeout}
                  onChange={(e) => handleSettingChange('sessionTimeout', parseInt(e.target.value))}
                  min="5"
                  max="1440"
                  placeholder="30"
                />
              </div>
            </div>

            <div className="input-group">
              <label>Expiration du mot de passe (jours)</label>
              <div className="input-with-icon-left">
                <MdVpnKey />
                <input
                  type="number"
                  value={settings.passwordExpiry}
                  onChange={(e) => handleSettingChange('passwordExpiry', parseInt(e.target.value))}
                  min="30"
                  max="365"
                  placeholder="90"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section Intégrations */}
        <div className="settings-card">
          <div className="card-header">
            <div className="card-icon integrations">
              <MdPalette />
            </div>
            <div>
              <h2>Intégrations</h2>
              <p>Services externes et API</p>
            </div>
          </div>
          
          <div className="card-content">
            <div className="input-group">
              <label>Passerelle de paiement</label>
              <select
                value={settings.paymentGateway}
                onChange={(e) => handleSettingChange('paymentGateway', e.target.value)}
              >
                <option value="stripe">Stripe</option>
                <option value="paypal">PayPal</option>
                <option value="momo">Mobile Money</option>
              </select>
            </div>

            <div className="input-group">
              <label>Service d'email</label>
              <select
                value={settings.emailService}
                onChange={(e) => handleSettingChange('emailService', e.target.value)}
              >
                <option value="smtp">SMTP</option>
                <option value="sendgrid">SendGrid</option>
                <option value="mailchimp">Mailchimp</option>
              </select>
            </div>

            <div className="toggle-item">
              <div className="toggle-info">
                <div className="toggle-icon">
                  <MdAnalytics />
                </div>
                <div>
                  <h3>Analytics</h3>
                  <p>Activer le suivi analytique</p>
                </div>
              </div>
              <label className="switch">
                <input
                  type="checkbox"
                  checked={settings.analytics}
                  onChange={(e) => handleSettingChange('analytics', e.target.checked)}
                />
                <span className="slider"></span>
              </label>
            </div>
          </div>
        </div>

        {/* Section Utilisateurs */}
        <div className="settings-card full-width">
          <div className="card-header">
            <div className="card-icon users">
              <MdPeople />
            </div>
            <div className="header-content">
              <div>
                <h2>Utilisateurs administrateurs</h2>
                <p>Gérez les accès à l'administration</p>
              </div>
              <button className="add-user-btn-new">
                <MdAdd />
                Ajouter
              </button>
            </div>
          </div>
          
          <div className="card-content">
            <div className="users-table-wrapper">
              <table className="users-table-new">
                <thead>
                  <tr>
                    <th>Utilisateur</th>
                    <th>Email</th>
                    <th>Rôle</th>
                    <th>Statut</th>
                    <th>Dernière connexion</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {adminUsers.map(user => (
                    <tr key={user.id}>
                      <td>
                        <div className="user-info-new">
                          <div className="user-avatar-new">
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                          <span>{user.name}</span>
                        </div>
                      </td>
                      <td>{user.email}</td>
                      <td>
                        <span className="role-badge">{user.role}</span>
                      </td>
                      <td>
                        <span className="status-badge-new active">{user.status}</span>
                      </td>
                      <td>{user.lastLogin}</td>
                      <td>
                        <div className="action-buttons">
                          <button className="icon-btn edit" title="Modifier">
                            <MdEdit />
                          </button>
                          <button className="icon-btn delete" title="Supprimer">
                            <MdDelete />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Settings
