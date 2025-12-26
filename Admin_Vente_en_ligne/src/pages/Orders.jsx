import { useState, useMemo } from 'react'
import { 
  MdSearch, 
  MdFilterList,
  MdClose,
  MdVisibility,
  MdDownload
} from 'react-icons/md'
import { mockOrders } from '../data/mockData'
import OrderDetailModal from '../components/OrderDetailModal'
import './Orders.css'

function Orders() {
  const [orders, setOrders] = useState(mockOrders)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('Tous')
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
  const [showFilters, setShowFilters] = useState(false)

  const statusOptions = ['Tous', 'completed', 'pending', 'processing', 'cancelled']

  // Filtrer les commandes
  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const matchesSearch = 
        order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customerEmail.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesStatus = statusFilter === 'Tous' || order.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [orders, searchTerm, statusFilter])

  const handleViewDetails = (order) => {
    setSelectedOrder(order)
    setIsDetailModalOpen(true)
  }

  const handleStatusChange = (orderId, newStatus) => {
    setOrders(orders.map(order => 
      order.id === orderId ? { ...order, status: newStatus } : order
    ))
  }

  const handleExport = () => {
    // Créer un CSV des commandes filtrées
    const headers = ['Numéro', 'Client', 'Email', 'Montant', 'Statut', 'Date', 'Méthode de paiement']
    const rows = filteredOrders.map(order => [
      order.orderNumber,
      order.customerName,
      order.customerEmail,
      order.totalAmount,
      order.status,
      order.date,
      order.paymentMethod
    ])

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `commandes_${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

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
    <div className="orders-page">
      <div className="page-header">
        <div>
          <h1>Commandes</h1>
          <p>Suivez et gérez toutes vos commandes</p>
        </div>
        <button className="export-btn" onClick={handleExport}>
          <MdDownload />
          Exporter
        </button>
      </div>

      {/* Barre de recherche et filtres */}
      <div className="orders-toolbar">
        <div className="search-section">
          <div className="search-input-wrapper">
            <MdSearch className="search-icon" />
            <input
              type="text"
              placeholder="Rechercher une commande..."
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

        <div className="filters-section">
          <button 
            className={`filter-toggle ${showFilters ? 'active' : ''}`}
            onClick={() => setShowFilters(!showFilters)}
          >
            <MdFilterList />
            Filtres
          </button>

          {showFilters && (
            <div className="filters-dropdown">
              <div className="filter-group">
                <label>Statut</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="filter-select"
                >
                  {statusOptions.map(status => (
                    <option key={status} value={status}>
                      {status === 'Tous' ? 'Tous' : getStatusLabel(status)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Statistiques */}
      <div className="orders-stats">
        <div className="stat-item">
          <span className="stat-label">Total commandes:</span>
          <span className="stat-value">{orders.length}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Résultats:</span>
          <span className="stat-value">{filteredOrders.length}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Montant total:</span>
          <span className="stat-value">
            {formatCurrency(filteredOrders.reduce((sum, order) => sum + order.totalAmount, 0))}
          </span>
        </div>
      </div>

      {/* Tableau des commandes */}
      <div className="orders-table-container">
        <table className="orders-table">
          <thead>
            <tr>
              <th>Numéro</th>
              <th>Client</th>
              <th>Produits</th>
              <th>Montant</th>
              <th>Statut</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.length > 0 ? (
              filteredOrders.map(order => (
                <tr key={order.id}>
                  <td className="order-number">{order.orderNumber}</td>
                  <td>
                    <div className="customer-info">
                      <div className="customer-name">{order.customerName}</div>
                      <div className="customer-email">{order.customerEmail}</div>
                    </div>
                  </td>
                  <td>
                    <div className="products-list">
                      {order.products.map((product, idx) => (
                        <span key={idx} className="product-tag">
                          {product.title} x{product.quantity}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="order-amount">{formatCurrency(order.totalAmount)}</td>
                  <td>
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className="status-select"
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
                  </td>
                  <td className="order-date">{order.date}</td>
                  <td>
                    <button 
                      className="action-btn view"
                      onClick={() => handleViewDetails(order)}
                    >
                      <MdVisibility />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="no-orders">
                  Aucune commande trouvée
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal de détails */}
      {isDetailModalOpen && selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          onClose={() => {
            setIsDetailModalOpen(false)
            setSelectedOrder(null)
          }}
          onStatusChange={(newStatus) => {
            handleStatusChange(selectedOrder.id, newStatus)
          }}
        />
      )}
    </div>
  )
}

export default Orders
