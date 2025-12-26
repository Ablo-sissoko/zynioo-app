import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layoute from './components/Layoute'
import DetailScreen from './screens/DetailScreen'
import PayementScreen from './screens/PayementScreen'
import HomeScreen from './screens/HomeScreen'
import Apropos from './screens/Apropos'
import Contacts from './screens/Contacts'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layoute />}>
          <Route index element={<HomeScreen />} />
          <Route path="detail/:id" element={<DetailScreen />} />
          <Route path="payement" element={<PayementScreen />} />
          <Route path="apropos" element={<Apropos />} />
          <Route path="contacts" element={<Contacts />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App