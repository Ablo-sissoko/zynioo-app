import { useState, useMemo } from 'react'
import { 
  MdSearch, 
  MdClose,
  MdVisibility
} from 'react-icons/md'
import { mockCustomers, mockOrders } from '../data/mockData'
import CustomerDetailModal from '../components/CustomerDetailModal'
import './Customers.css'

function Customers() {
  const [customers, setCustomers] = useState(mockCustomers)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)

  // Filtrer les clients
  const filteredCustomers = useMemo(() => {
    return customers.filter(customer => {
      return (
        customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.phone.includes(searchTerm)
      )
    })
  }, [customers, searchTerm])

  const handleViewDetails = (customer) => {
    // Récupérer les commandes du client
    const customerOrders = mockOrders.filter(order => 
      customer.orders.includes(order.id)
    )
    setSelectedCustomer({ ...customer, orders: customerOrders })
    setIsDetailModalOpen(true)
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF'
    }).format(amount)
  }

  return (
    <div className="customers-page">
      <div className="page-header">
        <div>
          <h1>Clients</h1>
          <p>Gérez vos clients et leurs informations</p>
        </div>
      </div>

      {/* Barre de recherche */}
      <div className="customers-toolbar">
        <div className="search-section">
          <div className="search-input-wrapper">
            <MdSearch className="search-icon" />
            <input
              type="text"
              placeholder="Rechercher un client..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            {searchTerm && (
              <button 
                className="clear-search"
                onClick={() => setSearchTerm('')}
              >
                <MdClose />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Statistiques */}
      <div className="customers-stats">
        <div className="stat-item">
          <span className="stat-label">Total clients:</span>
          <span className="stat-value">{customers.length}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Résultats:</span>
          <span className="stat-value">{filteredCustomers.length}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Clients actifs:</span>
          <span className="stat-value">
            {customers.filter(c => c.status === 'active').length}
          </span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Total dépensé:</span>
          <span className="stat-value">
            {formatCurrency(filteredCustomers.reduce((sum, c) => sum + c.totalSpent, 0))}
          </span>
        </div>
      </div>

      {/* Tableau des clients */}
      <div className="customers-table-container">
        <table className="customers-table">
          <thead>
            <tr>
              <th>Client</th>
              <th>Contact</th>
              <th>Adresse</th>
              <th>Commandes</th>
              <th>Total dépensé</th>
              <th>Dernière commande</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredCustomers.length > 0 ? (
              filteredCustomers.map(customer => (
                <tr key={customer.id}>
                  <td>
                    <div className="customer-info-cell">
                      <div className="customer-avatar-small">
                        {customer.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="customer-name-cell">
                        <div className="customer-name">{customer.name}</div>
                        <div className="customer-id">ID: {customer.id}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="contact-info">
                      <div className="contact-email">{customer.email}</div>
                      <div className="contact-phone">{customer.phone}</div>
                    </div>
                  </td>
                  <td>
                    <div className="address-cell">{customer.address}</div>
                  </td>
                  <td>
                    <div className="orders-count">{customer.totalOrders}</div>
                  </td>
                  <td>
                    <div className="total-spent">{formatCurrency(customer.totalSpent)}</div>
                  </td>
                  <td>
                    <div className="last-order-date">{customer.lastOrderDate}</div>
                  </td>
                  <td>
                    <div className={`status-badge ${customer.status}`}>
                      {customer.status === 'active' ? 'Actif' : 'Inactif'}
                    </div>
                  </td>
                  <td>
                    <button 
                      className="action-btn view"
                      onClick={() => handleViewDetails(customer)}
                      title="Voir les détails"
                    >
                      <MdVisibility />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="no-customers">
                  Aucun client trouvé
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal de détails */}
      {isDetailModalOpen && selectedCustomer && (
        <CustomerDetailModal
          customer={selectedCustomer}
          onClose={() => {
            setIsDetailModalOpen(false)
            setSelectedCustomer(null)
          }}
        />
      )}
    </div>
  )
}

export default Customers
