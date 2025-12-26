import { MdNotifications, MdSearch, MdMenu } from 'react-icons/md'
import UserMenu from './UserMenu'
import { useSidebar } from '../context/SidebarContext'
import './Header.css'

function Header() {
  const { toggleSidebar } = useSidebar()

  return (
    <header className="admin-header">
      <div className="header-left">
        <button 
          className="mobile-menu-btn"
          onClick={toggleSidebar}
          aria-label="Toggle menu"
        >
          <MdMenu />
        </button>
        <div className="search-box">
          <MdSearch className="search-icon" />
          <input
            type="text"
            placeholder="Rechercher..."
            className="search-input"
          />
        </div>
      </div>

      <div className="header-right">
        <button className="header-icon-btn">
          <MdNotifications />
          <span className="notification-badge">3</span>
        </button>
        <UserMenu />
      </div>
    </header>
  )
}

export default Header

