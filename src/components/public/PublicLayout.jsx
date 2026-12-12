import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'

export default function PublicLayout() {
  return (
    <>
      <div className="ambient" />
      <Navbar />
      <Outlet />
      <Footer />
    </>
  )
}
