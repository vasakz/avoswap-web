import { Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout'
import PagePlaceholder from './components/common/PagePlaceholder'
import ProtectedRoute from './components/common/ProtectedRoute'
import GuestRoute from './components/common/GuestRoute'
import NotFound from './pages/NotFound/NotFound'
import Register from './pages/Auth/Register/Register'
import Login from './pages/Auth/Login/Login'
import Home from './pages/Home/Home'
import AddListing from './pages/AddListing/AddListing'
import Nearby from './pages/Nearby/Nearby'
import MySwaps from './pages/MySwaps/MySwaps'
import Meetup from './pages/Meetup/Meetup'
import useAuthListener from './hooks/useAuthListener'

const publicPages = [
  { path: '/', title: 'Landing' },
  { path: '/how-it-works', title: 'How it works' },
  { path: '/safety', title: 'Safety' },
  { path: '/faq', title: 'FAQ' },
  { path: '/contact', title: 'Contact' },
]

const privatePages = [
  { path: '/rate', title: 'Rate your avocado' },
  { path: '/report', title: 'Report a problem' },
  { path: '/my-avocados', title: 'My avocados' },
]

export default function App() {
  useAuthListener()

  return (
    <Routes>
      <Route element={<Layout />}>
        {publicPages.map((page) => (
          <Route
            key={page.path}
            path={page.path}
            element={<PagePlaceholder title={page.title} />}
          />
        ))}

        <Route element={<GuestRoute />}>
          <Route path="/signup" element={<Register />} />
          <Route path="/login" element={<Login />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/home" element={<Home />} />
          <Route path="/add-listing" element={<AddListing />} />
          <Route path="/nearby" element={<Nearby />} />
          <Route path="/my-swaps" element={<MySwaps />} />
          <Route path="/meetup/:swapId" element={<Meetup />} />
          {privatePages.map((page) => (
            <Route
              key={page.path}
              path={page.path}
              element={<PagePlaceholder title={page.title} />}
            />
          ))}
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}