import { useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import Academics from './pages/Academics.jsx'
import Faculty from './pages/Faculty.jsx'
import CampusMap from './pages/CampusMap.jsx'
import Scholarships from './pages/Scholarships.jsx'
import Clubs from './pages/Clubs.jsx'
import Chatbot from './pages/Chatbot.jsx'
import Admin from './pages/Admin.jsx'
import NotFound from './pages/NotFound.jsx'

export default function App() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="academics" element={<Academics />} />
        <Route path="academics/:section" element={<Academics />} />
        <Route path="faculty" element={<Faculty />} />
        <Route path="map" element={<CampusMap />} />
        <Route path="scholarships" element={<Scholarships />} />
        <Route path="clubs" element={<Clubs />} />
        <Route path="sathi" element={<Chatbot />} />
        <Route path="admin" element={<Admin />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
