import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { MdAccountCircle, MdLogout, MdSettings, MdKeyboardArrowDown } from 'react-icons/md'
import { useAuth } from '../context/AuthContext'
import './UserMenu.css'

function UserMenu() {
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef(null)
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  // Fermer le menu si on clique en dehors
  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
    setIsOpen(false)
  }

  const handleSettings = () => {
    navigate('/settings')
    setIsOpen(false)
  }

  return (
    <div className="user-menu" ref={menuRef}>
      <button 
        className="user-menu-trigger"
        onClick={() => setIsOpen(!isOpen)}
      >
        <MdAccountCircle className="user-icon" />
        <span className="user-name">{user?.name || 'Admin'}</span>
        <MdKeyboardArrowDown className={`chevron ${isOpen ? 'open' : ''}`} />
      </button>

      {isOpen && (
        <div className="user-menu-dropdown">
          <div className="user-menu-header">
            <div className="user-info">
              <div className="user-email">{user?.email}</div>
              <div className="user-role">{user?.role || 'Administrateur'}</div>
            </div>
          </div>
          
          <div className="user-menu-divider"></div>
          
          <button className="user-menu-item" onClick={handleSettings}>
            <MdSettings className="menu-item-icon" />
            <span>Paramètres</span>
          </button>
          
          <div className="user-menu-divider"></div>
          
          <button className="user-menu-item logout" onClick={handleLogout}>
            <MdLogout className="menu-item-icon" />
            <span>Déconnexion</span>
          </button>
        </div>
      )}
    </div>
  )
}

export default UserMenu

