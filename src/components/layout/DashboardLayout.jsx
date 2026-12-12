import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import TopBar from './TopBar'

export default function DashboardLayout({ nav, basePath }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="min-h-screen flex">
      <div className="ambient" />
      <Sidebar nav={nav} open={open} onClose={() => setOpen(false)} />
      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar onMenuClick={() => setOpen(true)} basePath={basePath} />
        <main className="p-4 sm:p-6 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
