import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  MdTrendingUp, 
  MdShoppingCart, 
  MdInventory, 
  MdPeople,
  MdArrowForward
} from 'react-icons/md'
import api from '../api/config/axios'
import { ENDPOINTS, CLE_PUBLIC } from '../api/config/constants'
import { handleApiError } from '../api/utils/errorHandler'
import './Dashboard.css'

function Dashboard() {
  const [stats, setStats] = useState({
    revenue: { total: 0},
    orders: { total: 0},
    products: { total: 0},
    customers: { total: 0}
  })
  const [recentOrders, setRecentOrders] = useState([])
  const [popularProducts, setPopularProducts] = useState([])
  const [salesData, setSalesData] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    setLoading(true)
    try {
      // Charger les produits pour calculer les stats - appel API direct
      const productsData = await api.post(ENDPOINTS.PRODUCTS.READ, { cle_public: CLE_PUBLIC })
      const productsList = Array.isArray(productsData?.data || productsData) 
        ? (productsData.data || productsData)
        : []
      
      // Calculer les statistiques
      const totalRevenue = productsList.reduce((sum, p) => {
        const price = parseFloat(p.price) || 0
        const sales = parseInt(p.sales || 0)
        return sum + (price * sales)
      }, 0)
      
      const totalProducts = productsList.length
      const publishedProducts = productsList.filter(p => p.status === 'published' || !p.status).length
      
      // Produits populaires (top 4 par ventes)
      const sortedProducts = [...productsList]
        .sort((a, b) => (parseInt(b.sales || 0)) - (parseInt(a.sales || 0)))
        .slice(0, 4)
        .map(item => ({
          id: item.id || item.product_id,
          title: item.name || item.title,
          image:  item.image_url || 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=400&h=300&fit=crop',
          sales: parseInt(item.price || 0),
          revenue: (parseFloat(item.price) || 0) * (parseInt(item.sales || 0))
        }))
      
      setStats(
        {
          revenue: { total: totalRevenue },
          orders: { total: 0 },
          products: { total: totalProducts },
          customers: { total: publishedProducts }
        }
      )
      
      // Commandes récentes mockées (à remplacer par des données réelles si disponibles)
      setRecentOrders([])

      
      setPopularProducts(sortedProducts)
      
    } catch (err) {
      console.error('Erreur lors du chargement du dashboard:', err)
      handleApiError(err)
    } finally {
      setLoading(false)
    }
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

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="loading-container">
          <p>Chargement du tableau de bord...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <div>
          <h1>Tableau de bord</h1>
          <p>Vue d'ensemble de votre activité</p>
        </div>
      </div>

      {/* Statistiques principales */}
      <div className="stats-grid">
        <div className="stat-card revenue">
          <div className="stat-icon-wrapper">
            <MdTrendingUp />
          </div>
          <div className="stat-content">
            <div className="stat-label">Revenus</div>
            <div className="stat-value">{formatCurrency(stats.revenue.total)}</div>
            <div className="stat-change positive">
              <MdTrendingUp /> +{stats.revenue.change}% {stats.revenue.period}
            </div>
          </div>
        </div>

        <div className="stat-card orders">
          <div className="stat-icon-wrapper">
            <MdShoppingCart />
          </div>
          <div className="stat-content">
            <div className="stat-label">Commandes</div>
            <div className="stat-value">{stats.orders.total}</div>
            <div className="stat-change positive">
              <MdTrendingUp /> +{stats.orders.change}% {stats.orders.period}
            </div>
          </div>
        </div>

        <div className="stat-card products">
          <div className="stat-icon-wrapper">
            <MdInventory />
          </div>
          <div className="stat-content">
            <div className="stat-label">Produits</div>
            <div className="stat-value">{stats.products.total}</div>
            <div className="stat-change positive">
              <MdTrendingUp /> +{stats.products.change} {stats.products.period}
            </div>
          </div>
        </div>

        <div className="stat-card customers">
          <div className="stat-icon-wrapper">
            <MdPeople />
          </div>
          <div className="stat-content">
            <div className="stat-label">Clients</div>
            <div className="stat-value">{stats.customers.total}</div>
            <div className="stat-change positive">
              <MdTrendingUp /> +{stats.customers.change}% {stats.customers.period}
            </div>
          </div>
        </div>
      </div>

      {/* Graphique des ventes et commandes récentes */}
      <div className="dashboard-grid">
        <div className="chart-card">
          <h2 className="card-title">Évolution des ventes</h2>
          <div className="chart-container">
            <div className="bar-chart">
              {salesData.map((item, index) => (
                <div key={index} className="bar-item">
                  <div className="bar-wrapper">
                    <div 
                      className="bar"
                      style={{ 
                        height: `${(item.sales / 70000) * 100}%`,
                        backgroundColor: '#3b82f6'
                      }}
                    >
                      <span className="bar-value">{formatCurrency(item.sales)}</span>
                    </div>
                  </div>
                  <div className="bar-label">{item.month}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="recent-orders-card">
          <div className="card-header">
            <h2 className="card-title">Commandes récentes</h2>
            <button 
              className="view-all-btn"
              onClick={() => navigate('/orders')}
            >
              Voir tout <MdArrowForward />
            </button>
          </div>
          <div className="orders-list">
            {recentOrders.map((order) => (
              <div key={order.id} className="order-item">
                <div className="order-info">
                  <div className="order-number">{order.orderNumber}</div>
                  <div className="order-customer">{order.customer}</div>
                  <div className="order-product">{order.product}</div>
                </div>
                <div className="order-details">
                  <div className="order-amount">{formatCurrency(order.amount)}</div>
                  <div 
                    className="order-status"
                    style={{ color: getStatusColor(order.status) }}
                  >
                    {getStatusLabel(order.status)}
                  </div>
                  <div className="order-date">{order.date}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Produits populaires */}
      <div className="popular-products-card">
        <div className="card-header">
          <h2 className="card-title">Produits populaires</h2>
          <button 
            className="view-all-btn"
            onClick={() => navigate('/products')}
          >
            Voir tout <MdArrowForward />
          </button>
        </div>
        <div className="products-grid">
          {popularProducts.map((product) => (
            <div key={product.id} className="popular-product-item">
              <div className="product-image">
                <img src={product.image} alt={product.title} />
              </div>
              <div className="product-info">
                <h3 className="product-title">{product.title}</h3>
                <div className="product-stats">
                  <div className="product-stat">
                    <span className="stat-label">Ventes:</span>
                    <span className="stat-value">{product.sales}</span>
                  </div>
                  <div className="product-stat">
                    <span className="stat-label">Revenus:</span>
                    <span className="stat-value">{formatCurrency(product.revenue)}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Dashboard
