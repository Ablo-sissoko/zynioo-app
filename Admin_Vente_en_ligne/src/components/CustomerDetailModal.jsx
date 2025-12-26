import { MdClose, MdEmail, MdPhone, MdLocationOn, MdShoppingCart } from 'react-icons/md'
import './CustomerDetailModal.css'

function CustomerDetailModal({ customer, onClose }) {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF'
    }).format(amount)
  }

  const getStatusColor = (status) => {
    const colors = {
      completed: '#10b981',
      pending: '#f59e0b',
      processing: '#3b82f6',
      cancelled: '#ef4444'
    }
    return colors[status] || '#64748b'
  }

  const getStatusLabel = (status) => {
    const labels = {
      completed: 'Terminé',
      pending: 'En attente',
      processing: 'En cours',
      cancelled: 'Annulé'
    }
    return labels[status] || status
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="customer-detail-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Détails du client</h2>
          <button className="modal-close" onClick={onClose}>
            <MdClose />
          </button>
        </div>

        <div className="customer-detail-content">
          {/* Informations personnelles */}
          <div className="detail-section">
            <h3>Informations personnelles</h3>
            <div className="customer-info-grid">
              <div className="info-item">
                <MdEmail className="info-icon" />
                <div>
                  <div className="info-label">Email</div>
                  <div className="info-value">{customer.email}</div>
                </div>
              </div>
              <div className="info-item">
                <MdPhone className="info-icon" />
                <div>
                  <div className="info-label">Téléphone</div>
                  <div className="info-value">{customer.phone}</div>
                </div>
              </div>
              <div className="info-item full-width">
                <MdLocationOn className="info-icon" />
                <div>
                  <div className="info-label">Adresse</div>
                  <div className="info-value">{customer.address}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Statistiques */}
          <div className="detail-section">
            <h3>Statistiques</h3>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon-wrapper">
                  <MdShoppingCart />
                </div>
                <div className="stat-info">
                  <div className="stat-label">Total commandes</div>
                  <div className="stat-number">{customer.totalOrders}</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon-wrapper">
                  <MdShoppingCart />
                </div>
                <div className="stat-info">
                  <div className="stat-label">Total dépensé</div>
                  <div className="stat-number">{formatCurrency(customer.totalSpent)}</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon-wrapper">
                  <MdShoppingCart />
                </div>
                <div className="stat-info">
                  <div className="stat-label">Panier moyen</div>
                  <div className="stat-number">
                    {customer.totalOrders > 0 
                      ? formatCurrency(customer.totalSpent / customer.totalOrders)
                      : formatCurrency(0)
                    }
                  </div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon-wrapper">
                  <MdShoppingCart />
                </div>
                <div className="stat-info">
                  <div className="stat-label">Dernière commande</div>
                  <div className="stat-number">{customer.lastOrderDate}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Historique des commandes */}
          <div className="detail-section">
            <h3>Historique des commandes</h3>
            {customer.orders && customer.orders.length > 0 ? (
              <div className="orders-history">
                {customer.orders.map(order => (
                  <div key={order.id} className="order-history-item">
                    <div className="order-history-info">
                      <div className="order-history-number">{order.orderNumber}</div>
                      <div className="order-history-date">{order.date}</div>
                      <div className="order-history-products">
                        {order.products.map((product, idx) => (
                          <span key={idx} className="product-badge">
                            {product.title} x{product.quantity}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="order-history-details">
                      <div className="order-history-amount">
                        {formatCurrency(order.totalAmount)}
                      </div>
                      <div 
                        className="order-history-status"
                        style={{ color: getStatusColor(order.status) }}
                      >
                        {getStatusLabel(order.status)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-orders">
                <p>Aucune commande pour ce client</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default CustomerDetailModal

