import { NavLink } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { 
  MdDashboard, 
  MdInventory, 
  MdCategory,
  MdHelpOutline,
  MdSchool,
  MdShoppingCart, 
  MdPeople,
  MdSettings,
  MdMenu,
  MdClose,
  MdLocalOffer,
  MdStar,
  MdCampaign
} from 'react-icons/md'
import { useSidebar } from '../context/SidebarContext'
import './Sidebar.css'

function Sidebar() {
  const { isOpen, toggleSidebar } = useSidebar()
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 1024)
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const menuItems = [
    { path: '/dashboard', icon: MdDashboard, label: 'Tableau de bord' },
    { path: '/products', icon: MdInventory, label: 'Produits' },
    { path: '/orders', icon: MdShoppingCart, label: 'Commandes' },
    { path: '/customers', icon: MdPeople, label: 'Clients' },
    { path: '/coupons', icon: MdLocalOffer, label: 'Coupons' },
    { path: '/avis', icon: MdStar, label: 'Avis' },
    { path: '/campagnes', icon: MdCampaign, label: 'Campagnes' },
    { path: '/faqs', icon: MdHelpOutline, label: 'FAQs' },
    { path: '/settings', icon: MdSettings, label: 'Paramètres' },
  ]

  const handleNavClick = () => {
    // Fermer la sidebar sur mobile/tablette après clic
    if (isMobile) {
      toggleSidebar()
    }
  }

  return (
    <>
      <div className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <h2 className="sidebar-logo">Chariow Admin</h2>
          <button 
            className="sidebar-toggle"
            onClick={toggleSidebar}
          >
            {isOpen ? <MdClose /> : <MdMenu />}
          </button>
        </div>
        
        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `nav-item ${isActive ? 'active' : ''}`
                }
                onClick={handleNavClick}
              >
                <Icon className="nav-icon" />
                {isOpen && <span className="nav-label">{item.label}</span>}
              </NavLink>
            )
          })}
        </nav>
      </div>
      
      {/* Overlay pour mobile/tablette - affiché quand sidebar est ouverte */}
      {isOpen && isMobile && (
        <div 
          className="sidebar-overlay"
          onClick={toggleSidebar}
        />
      )}
    </>
  )
}

export default Sidebar

