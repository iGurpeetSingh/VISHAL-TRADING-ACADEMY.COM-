import { useEffect, useState } from 'react'
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import Navbar from './Compontes/Navbar'
import Footer from './Compontes/Footer'
import Home from './pages/Home'
import About from './pages/About'
import Contact from './pages/Contact'
import Registration from './pages/Registration'
import OwnerPortal from './OwnerPortal'
import './index.css'

function AppContent() {
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const isOwnerRoute = location.pathname.startsWith('/owner')

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleEnrollClick = () => window.location.assign('/register')

  return (
    <div className="app">
      {!isOwnerRoute && <Navbar onEnrollClick={handleEnrollClick} scrolled={scrolled} />}
      <Routes>
        <Route path="/" element={<Home onEnrollClick={handleEnrollClick} />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/register" element={<Registration />} />
        <Route path="/owner/*" element={<OwnerPortal />} />
      </Routes>
      {!isOwnerRoute && <Footer />}
    </div>
  )
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  )
}

export default App
