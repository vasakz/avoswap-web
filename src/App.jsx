import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/layout/Layout'
import PagePlaceholder from './components/common/PagePlaceholder'
import ProtectedRoute from './components/common/ProtectedRoute'
import GuestRoute from './components/common/GuestRoute'
import NotFound from './pages/NotFound/NotFound'
import Landing from './pages/Landing/Landing'
import Register from './pages/Auth/Register/Register'
import Login from './pages/Auth/Login/Login'
import Home from './pages/Home/Home'
import AddListing from './pages/AddListing/AddListing'
import Nearby from './pages/Nearby/Nearby'
import MySwaps from './pages/MySwaps/MySwaps'
import SwapDetail from './pages/SwapDetail/SwapDetail'
import Meetup from './pages/Meetup/Meetup'
import Rate from './pages/Rate/Rate'
import Profile from './pages/Profile/Profile'
import Notifications from './pages/Notifications/Notifications'
import HowItWorks from './pages/Info/HowItWorks'
import Safety from './pages/Info/Safety'
import Faq from './pages/Info/Faq'
import Contact from './pages/Info/Contact'
import useAuthListener from './hooks/useAuthListener'
import useNotificationsListener from './hooks/useNotificationsListener'

export default function App() {
  useAuthListener()
  useNotificationsListener()

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/safety" element={<Safety />} />
        <Route path="/faq" element={<Faq />} />
        <Route path="/contact" element={<Contact />} />

        <Route element={<GuestRoute />}>
          <Route path="/signup" element={<Register />} />
          <Route path="/login" element={<Login />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/home" element={<Home />} />
          <Route path="/add-listing" element={<AddListing />} />
          <Route path="/nearby" element={<Nearby />} />
          <Route path="/my-swaps" element={<MySwaps />} />
          <Route path="/my-avocados" element={<Navigate to="/my-swaps" replace />} />
          <Route path="/swaps/:swapId" element={<SwapDetail />} />
          <Route path="/meetup/:swapId" element={<Meetup />} />
          <Route path="/rate/:swapId" element={<Rate />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/report" element={<PagePlaceholder title="Report a problem" />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}