import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import Header from '../components/Header'
import { useSidebar } from '../context/SidebarContext'
import './AdminLayout.css'

function AdminLayout() {
  const { isOpen } = useSidebar()

  return (
    <div className="admin-layout">
      <Sidebar />
      <div className={`admin-main ${isOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
        <Header />
        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AdminLayout

