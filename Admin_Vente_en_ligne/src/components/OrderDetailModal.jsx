import { MdClose } from 'react-icons/md'
import './OrderDetailModal.css'

function OrderDetailModal({ order, onClose, onStatusChange }) {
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
      <div className="order-detail-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Détails de la commande</h2>
          <button className="modal-close" onClick={onClose}>
            <MdClose />
          </button>
        </div>

        <div className="order-detail-content">
          {/* Informations générales */}
          <div className="detail-section">
            <h3>Informations de la commande</h3>
            <div className="detail-grid">
              <div className="detail-item">
                <span className="detail-label">Numéro de commande:</span>
                <span className="detail-value">{order.orderNumber}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Date:</span>
                <span className="detail-value">{order.date}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Statut:</span>
                <select
                  value={order.status}
                  onChange={(e) => onStatusChange(e.target.value)}
                  className="status-select-detail"
                  style={{ 
                    color: getStatusColor(order.status),
                    borderColor: getStatusColor(order.status)
                  }}
                >
                  <option value="pending">En attente</option>
                  <option value="processing">En cours</option>
                  <option value="completed">Terminé</option>
                  <option value="cancelled">Annulé</option>
                </select>
              </div>
              <div className="detail-item">
                <span className="detail-label">Méthode de paiement:</span>
                <span className="detail-value">{order.paymentMethod}</span>
              </div>
            </div>
          </div>

          {/* Informations client */}
          <div className="detail-section">
            <h3>Informations client</h3>
            <div className="detail-grid">
              <div className="detail-item">
                <span className="detail-label">Nom:</span>
                <span className="detail-value">{order.customerName}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Email:</span>
                <span className="detail-value">{order.customerEmail}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Adresse:</span>
                <span className="detail-value">{order.shippingAddress}</span>
              </div>
            </div>
          </div>

          {/* Produits */}
          <div className="detail-section">
            <h3>Produits commandés</h3>
            <div className="products-detail-list">
              {order.products.map((product, index) => (
                <div key={index} className="product-detail-item">
                  <div className="product-detail-info">
                    <div className="product-detail-title">{product.title}</div>
                    <div className="product-detail-meta">
                      Quantité: {product.quantity} × {formatCurrency(product.price)}
                    </div>
                  </div>
                  <div className="product-detail-total">
                    {formatCurrency(product.price * product.quantity)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Total */}
          <div className="detail-section total-section">
            <div className="total-row">
              <span className="total-label">Total:</span>
              <span className="total-amount">{formatCurrency(order.totalAmount)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default OrderDetailModal

