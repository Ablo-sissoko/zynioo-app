import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { SidebarProvider } from './context/SidebarContext'
import ProtectedRoute from './components/ProtectedRoute'
import AdminLayout from './layouts/AdminLayout'
import Login from './pages/Login'
import CreateBoutique from './pages/CreateBoutique'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import FAQs from './pages/FAQs'
import Coupons from './pages/Coupons'
import Avis from './pages/Avis'
import Campagnes from './pages/Campagnes'
import Orders from './pages/Orders'
import Customers from './pages/Customers'
import Settings from './pages/Settings'
import './App.css'



function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SidebarProvider>
          <Routes>
            
            <Route path="/login" element={<Login />} />
            <Route path="/create-boutique" element={<CreateBoutique />} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="products" element={<Products />} />
              <Route path="faqs" element={<FAQs />} />
              <Route path="formations" element={<Navigate to="/products" replace />} />
              <Route path="coupons" element={<Coupons />} />
              <Route path="avis" element={<Avis />} />
              <Route path="campagnes" element={<Campagnes />} />
              <Route path="orders" element={<Orders />} />
              <Route path="customers" element={<Customers />} />
              <Route path="settings" element={<Settings />} />
            </Route>
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </SidebarProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App

