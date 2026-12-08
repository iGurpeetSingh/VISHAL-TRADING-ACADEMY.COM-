import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from './Compontes/Navbar'
import Footer from './Compontes/Footer'
import Home from './pages/Home'
import About from './pages/About'
import Contact from './pages/Contact'
import Registration from './pages/Registration'
import './index.css'

function App() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleEnrollClick = () => {
    window.location.assign('/register')
  }

  return (
    <Router>
      <div className="app">
        <Navbar onEnrollClick={handleEnrollClick} scrolled={scrolled} />
        <Routes>
          <Route path="/" element={<Home onEnrollClick={handleEnrollClick} />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/register" element={<Registration />} />
        </Routes>
        <Footer />
      </div>
    </Router>
  )
}

export default App
