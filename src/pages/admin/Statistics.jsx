import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import { useStore } from '../../lib/store'
import { formatDH, DOCTOR_NAME } from '../../lib/format'
import PageHeader from '../../components/ui/PageHeader'
import StatCard from '../../components/ui/StatCard'

const COLORS = ['#14B8A6', '#A7F3D0', '#FFDCCB', '#8B5CF6', '#F59E0B', '#3B82F6', '#EC4899']

export default function Statistics() {
  const { state, getTreatment, getDentist } = useStore()

  const revenueByMonth = useMemo(() => {
    const map = {}
    state.payments.forEach((p) => {
      const key = p.date.slice(0, 7)
      map[key] = (map[key] || 0) + Number(p.montant)
    })
    return Object.entries(map).sort(([a], [b]) => a.localeCompare(b)).slice(-6).map(([month, revenue]) => ({ month, revenue }))
  }, [state.payments])

  const revenueByTreatment = useMemo(() => {
    const map = {}
    state.procedures.forEach((p) => {
      const name = getTreatment(p.acteId)?.name || 'Autre'
      map[name] = (map[name] || 0) + Number(p.price)
    })
    return Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 6)
  }, [state.procedures, getTreatment])

  const appointmentsByDentist = useMemo(() => {
    const map = {}
    state.appointments.forEach((a) => {
      const name = DOCTOR_NAME
      map[name] = (map[name] || 0) + 1
    })
    return Object.entries(map).map(([name, value]) => ({ name, value }))
  }, [state.appointments, getDentist])

  const paymentMethods = useMemo(() => {
    const map = {}
    state.payments.forEach((p) => { map[p.mode] = (map[p.mode] || 0) + Number(p.montant) })
    return Object.entries(map).map(([name, value]) => ({ name, value }))
  }, [state.payments])

  const newPatients = state.patients.length
  const completed = state.appointments.filter((a) => a.status === 'Terminé').length
  const cancelled = state.appointments.filter((a) => a.status === 'Annulé').length
  const noShow = state.appointments.filter((a) => a.status === 'Absent').length
  const totalRevenue = state.payments.reduce((s, p) => s + Number(p.montant), 0)
  const avgAppointmentValue = state.appointments.length ? totalRevenue / state.appointments.length : 0

  return (
    <div>
      <PageHeader title="Statistiques" subtitle="Analyse complète de l'activité du cabinet." />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Patients enregistrés" value={newPatients} />
        <StatCard label="Rendez-vous terminés" value={completed} tone="good" />
        <StatCard label="Annulés / Absents" value={cancelled + noShow} tone="danger" />
        <StatCard label="Valeur moyenne / RDV" value={formatDH(Math.round(avgAppointmentValue))} />
      </div>

      <div className="grid lg:grid-cols-2 gap-5 mb-8">
        <div className="glass rounded-2xl p-5">
          <p className="font-semibold text-[14px] mb-3">Chiffre d'affaires par mois</p>
          <div style={{ width: '100%', height: 240 }}>
            <ResponsiveContainer>
              <BarChart data={revenueByMonth}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(20,184,166,0.12)" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => formatDH(v)} />
                <Bar dataKey="revenue" fill="#14B8A6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass rounded-2xl p-5">
          <p className="font-semibold text-[14px] mb-3">Revenu par traitement</p>
          <div style={{ width: '100%', height: 240 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={revenueByTreatment} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80}>
                  {revenueByTreatment.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v) => formatDH(v)} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass rounded-2xl p-5">
          <p className="font-semibold text-[14px] mb-3">Rendez-vous par dentiste</p>
          <div style={{ width: '100%', height: 240 }}>
            <ResponsiveContainer>
              <BarChart data={appointmentsByDentist} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(20,184,166,0.12)" />
                <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={110} />
                <Tooltip />
                <Bar dataKey="value" fill="#A7F3D0" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass rounded-2xl p-5">
          <p className="font-semibold text-[14px] mb-3">Moyens de paiement</p>
          <div style={{ width: '100%', height: 240 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={paymentMethods} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80}>
                  {paymentMethods.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v) => formatDH(v)} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
