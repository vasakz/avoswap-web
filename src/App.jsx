import { Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout'
import PagePlaceholder from './components/common/PagePlaceholder'
import NotFound from './pages/NotFound/NotFound'
import Register from './pages/Auth/Register/Register'
import Login from './pages/Auth/Login/Login'
import useAuthListener from './hooks/useAuthListener'

const pages = [
  { path: '/', title: 'Landing' },
  { path: '/how-it-works', title: 'How it works' },
  { path: '/safety', title: 'Safety' },
  { path: '/faq', title: 'FAQ' },
  { path: '/contact', title: 'Contact' },
  { path: '/home', title: 'Let’s get started' },
  { path: '/add-listing', title: 'Add listing' },
  { path: '/nearby', title: 'Nearby avocados' },
  { path: '/meetup', title: 'Swap accepted' },
  { path: '/rate', title: 'Rate your avocado' },
  { path: '/report', title: 'Report a problem' },
  { path: '/my-avocados', title: 'My avocados' },
]

export default function App() {
  useAuthListener()
  return (
    <Routes>
      <Route element={<Layout />}>
        {pages.map((page) => (
          <Route
            key={page.path}
            path={page.path}
            element={<PagePlaceholder title={page.title} />}
          />
        ))}
        <Route path="/signup" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}