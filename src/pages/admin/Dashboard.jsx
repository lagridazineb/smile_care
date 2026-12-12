import { CalendarClock, Users, CheckCircle2, Hourglass, XCircle, Wallet, TrendingUp, CalendarRange, PiggyBank } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, LineChart, Line, CartesianGrid } from 'recharts'
import { Link } from 'react-router-dom'
import { useStore } from '../../lib/store'
import { useAuth } from '../../lib/auth'
import { formatDH, formatDateTime } from '../../lib/format'
import PageHeader from '../../components/ui/PageHeader'
import StatCard from '../../components/ui/StatCard'
import Badge from '../../components/ui/Badge'

export default function AdminDashboard() {
  const { state, dashboardStats } = useStore()
  const { session } = useAuth()
  const stats = dashboardStats()

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    const iso = d.toISOString().slice(0, 10)
    const revenue = state.payments.filter((p) => p.date === iso).reduce((s, p) => s + Number(p.montant), 0)
    const appts = state.appointments.filter((a) => a.date === iso).length
    return { day: d.toLocaleDateString('fr-FR', { weekday: 'short' }), revenue, appts }
  })

  const recentActivity = [...state.activityLog].slice(0, 6)

  return (
    <div>
      <PageHeader title={`Bonjour, ${session?.prenom || 'Admin'}`} subtitle="Voici un aperçu de votre cabinet aujourd'hui." />
      {!state.clinicSettings.doctorName || state.clinicSettings.doctorName === 'Dr. VOTRE NOM' ? (
        <Link to="/admin/settings" className="glass rounded-2xl p-4 mb-5 flex items-center justify-between gap-3 text-[13.5px] anim-up" style={{ borderColor: 'rgba(242,182,109,.6)' }}>
          <span><b>Bienvenue !</b> Commencez par renseigner le nom du docteur et les coordonnées du cabinet.</span>
          <span className="btn-primary rounded-full px-4 py-2 text-[12.5px] font-semibold whitespace-nowrap">Paramétrage →</span>
        </Link>
      ) : null}

      <p className="text-[13px] font-semibold text-ink-soft mb-3">Aujourd'hui</p>
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 mb-8">
        <StatCard icon={CalendarClock} label="Rendez-vous" value={stats.apptsToday} />
        <StatCard icon={Users} label="Patients du jour" value={stats.patientsToday} />
        <StatCard icon={CheckCircle2} label="Confirmés" value={stats.confirmed} tone="good" />
        <StatCard icon={CheckCircle2} label="Terminés" value={stats.completed} tone="good" />
        <StatCard icon={Hourglass} label="En attente" value={stats.waiting} tone="warn" />
        <StatCard icon={XCircle} label="Annulés" value={stats.cancelled} tone="danger" />
      </div>

      <p className="text-[13px] font-semibold text-ink-soft mb-3">Finances</p>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Wallet} label="CA aujourd'hui" value={formatDH(stats.revenueToday)} />
        <StatCard icon={TrendingUp} label="CA cette semaine" value={formatDH(stats.revenueWeek)} />
        <StatCard icon={CalendarRange} label="CA ce mois" value={formatDH(stats.revenueMonth)} />
        <StatCard icon={PiggyBank} label="CA cette année" value={formatDH(stats.revenueYear)} tone="good" />
      </div>

      <div className="grid lg:grid-cols-2 gap-5 mb-8">
        <div className="glass rounded-2xl p-5">
          <p className="font-semibold text-[14px] mb-3">Chiffre d'affaires (7 derniers jours)</p>
          <div style={{ width: '100%', height: 220 }}>
            <ResponsiveContainer>
              <LineChart data={last7Days}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(20,184,166,0.12)" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => formatDH(v)} contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 12px 30px rgba(15,118,110,.18)" }} />
                <Line type="monotone" dataKey="revenue" stroke="#0F9F90" strokeWidth={3} dot={{ r: 4, fill: "#fff", strokeWidth: 2 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="glass rounded-2xl p-5">
          <p className="font-semibold text-[14px] mb-3">Rendez-vous (7 derniers jours)</p>
          <div style={{ width: '100%', height: 220 }}>
            <ResponsiveContainer>
              <BarChart data={last7Days}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(20,184,166,0.12)" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 12px 30px rgba(15,118,110,.18)" }} />
                <Bar dataKey="appts" fill="#2DD4BF" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <p className="text-[13px] font-semibold text-ink-soft mb-3">Activité récente</p>
      <div className="glass rounded-2xl p-2">
        {recentActivity.length === 0 && <p className="text-[13px] text-ink-soft p-4">Aucune activité récente.</p>}
        {recentActivity.map((log) => (
          <div key={log.id} className="flex items-center justify-between px-4 py-3 border-b last:border-0" style={{ borderColor: 'rgba(20,184,166,0.08)' }}>
            <div>
              <p className="text-[13px] font-medium">{log.action}</p>
              <p className="text-[11.5px] text-ink-soft">{log.actor}</p>
            </div>
            <span className="text-[11.5px] text-ink-soft">{formatDateTime(log.date)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
