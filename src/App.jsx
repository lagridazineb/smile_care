import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { StoreProvider } from './lib/store'
import { AuthProvider } from './lib/auth'
import ProtectedRoute from './components/ProtectedRoute'

import PublicLayout from './components/public/PublicLayout'
import Home from './pages/public/Home'
import About from './pages/public/About'
import TreatmentsList from './pages/public/TreatmentsList'
import TreatmentDetail from './pages/public/TreatmentDetail'
import DentistsList from './pages/public/DentistsList'
import DentistDetail from './pages/public/DentistDetail'
import Contact from './pages/public/Contact'
import Appointment from './pages/public/Appointment'

import AdminLogin from './pages/auth/AdminLogin'
import AssistantLogin from './pages/auth/AssistantLogin'

import DashboardLayout from './components/layout/DashboardLayout'
import { adminNav, assistantNav } from './components/layout/navConfig'

import AdminDashboard from './pages/admin/Dashboard'
import TreatmentPlans from './pages/admin/TreatmentPlans'
import Quotes from './pages/admin/Quotes'
import CareSheets from './pages/admin/CareSheets'
import Prescriptions from './pages/admin/Prescriptions'
import Imaging from './pages/admin/Imaging'
import Prosthetics from './pages/admin/Prosthetics'
import Accounting from './pages/admin/Accounting'
import Expenses from './pages/admin/Expenses'
import Statistics from './pages/admin/Statistics'
import Stock from './pages/admin/Stock'
import Suppliers from './pages/admin/Suppliers'
import AdminNotes from './pages/admin/Notes'
import Staff from './pages/admin/Staff'
import Settings from './pages/admin/Settings'
import ActivityLog from './pages/admin/ActivityLog'

import AssistantDashboard from './pages/assistant/Dashboard'
import Profile from './pages/assistant/Profile'

import Patients from './pages/shared/Patients'
import Sms from './pages/shared/Sms'
import Tasks from './pages/shared/Tasks'
import Documents from './pages/shared/Documents'
import Chat from './pages/shared/Chat'

import PatientDetail from './components/patient/PatientDetail'
import AppointmentsPage from './components/appointments/Appointments'
import CalendarPage from './components/appointments/CalendarPage'
import OnlineAppointments from './components/appointments/OnlineAppointments'
import WaitingRoom from './components/appointments/WaitingRoom'
import Payments from './components/finance/Payments'
import Invoices from './components/finance/Invoices'
import Acts from './components/finance/Acts'

export default function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <AuthProvider>
          <Routes>
            {/* PUBLIC SITE */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/treatments" element={<TreatmentsList />} />
              <Route path="/treatments/:id" element={<TreatmentDetail />} />
              <Route path="/dentists" element={<DentistsList />} />
              <Route path="/dentists/:id" element={<DentistDetail />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/appointment" element={<Appointment />} />
            </Route>

            {/* AUTH */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/assistant/login" element={<AssistantLogin />} />

            {/* ADMIN */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute role="admin">
                  <DashboardLayout nav={adminNav} basePath="/admin" />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="patients" element={<Patients />} />
              <Route path="patients/:id" element={<PatientDetail />} />
              <Route path="appointments" element={<AppointmentsPage />} />
              <Route path="calendar" element={<CalendarPage />} />
              <Route path="online-appointments" element={<OnlineAppointments />} />
              <Route path="acts" element={<Acts />} />
              <Route path="treatment-plans" element={<TreatmentPlans />} />
              <Route path="payments" element={<Payments />} />
              <Route path="invoices" element={<Invoices />} />
              <Route path="quotes" element={<Quotes />} />
              <Route path="care-sheets" element={<CareSheets />} />
              <Route path="prescriptions" element={<Prescriptions />} />
              <Route path="imaging" element={<Imaging />} />
              <Route path="waiting-room" element={<WaitingRoom />} />
              <Route path="prosthetics" element={<Prosthetics />} />
              <Route path="accounting" element={<Accounting />} />
              <Route path="expenses" element={<Expenses />} />
              <Route path="statistics" element={<Statistics />} />
              <Route path="stock" element={<Stock />} />
              <Route path="suppliers" element={<Suppliers />} />
              <Route path="sms" element={<Sms />} />
              <Route path="tasks" element={<Tasks />} />
              <Route path="notes" element={<AdminNotes />} />
              <Route path="documents" element={<Documents />} />
              <Route path="staff" element={<Staff />} />
              <Route path="chat" element={<Chat />} />
              <Route path="settings" element={<Settings />} />
              <Route path="activity-log" element={<ActivityLog />} />
            </Route>

            {/* ASSISTANT */}
            <Route
              path="/assistant"
              element={
                <ProtectedRoute role="assistant">
                  <DashboardLayout nav={assistantNav} basePath="/assistant" />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<AssistantDashboard />} />
              <Route path="patients" element={<Patients />} />
              <Route path="patients/:id" element={<PatientDetail />} />
              <Route path="appointments" element={<AppointmentsPage />} />
              <Route path="calendar" element={<CalendarPage />} />
              <Route path="online-appointments" element={<OnlineAppointments />} />
              <Route path="waiting-room" element={<WaitingRoom />} />
              <Route path="payments" element={<Payments />} />
              <Route path="invoices" element={<Invoices />} />
              <Route path="acts" element={<Acts />} />
              <Route path="sms" element={<Sms />} />
              <Route path="tasks" element={<Tasks />} />
              <Route path="documents" element={<Documents />} />
              <Route path="chat" element={<Chat />} />
              <Route path="profile" element={<Profile />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </StoreProvider>
    </BrowserRouter>
  )
}
