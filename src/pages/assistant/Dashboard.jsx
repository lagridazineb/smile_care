import { Link } from 'react-router-dom'
import { UserPlus, CalendarPlus, Armchair, CalendarClock, Globe, Hourglass, CheckCircle2 } from 'lucide-react'
import { useStore } from '../../lib/store'
import { useAuth } from '../../lib/auth'
import { todayISO, DOCTOR_NAME } from '../../lib/format'
import PageHeader from '../../components/ui/PageHeader'
import StatCard from '../../components/ui/StatCard'
import Badge from '../../components/ui/Badge'

export default function AssistantDashboard() {
  const { state, getDentist, getTreatment } = useStore()
  const { session } = useAuth()
  const today = todayISO()
  const apptsToday = state.appointments.filter((a) => a.date === today).sort((a, b) => a.time.localeCompare(b.time))
  const onlineRequests = state.appointments.filter((a) => a.status === 'Demandé')

  return (
    <div>
      <PageHeader
        title={`Bonjour, ${session?.prenom || ''}`}
        subtitle="Voici votre journée à la réception."
        actions={
          <Link to="/assistant/appointments" className="btn-primary rounded-full px-4 py-2.5 text-[13px] font-semibold flex items-center gap-1.5">
            <CalendarPlus size={15} /> Nouveau rendez-vous
          </Link>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={CalendarClock} label="Rendez-vous aujourd'hui" value={apptsToday.length} />
        <StatCard icon={Globe} label="Demandes en ligne" value={onlineRequests.length} tone="warn" />
        <StatCard icon={Hourglass} label="En salle d'attente" value={apptsToday.filter((a) => a.status === 'Arrivé' || a.status === 'En attente').length} />
        <StatCard icon={CheckCircle2} label="Terminés" value={apptsToday.filter((a) => a.status === 'Terminé').length} tone="good" />
      </div>

      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        <Link to="/assistant/patients" className="glass rounded-2xl p-5 flex items-center gap-3 hover:-translate-y-0.5 transition-transform">
          <div className="w-10 h-10 rounded-full flex items-center justify-center bg-turquoise/10"><UserPlus size={18} /></div>
          <div>
            <p className="font-semibold text-[13.5px]">Nouveau patient</p>
            <p className="text-[11.5px] text-ink-soft">Créer une fiche rapide</p>
          </div>
        </Link>
        <Link to="/assistant/appointments" className="glass rounded-2xl p-5 flex items-center gap-3 hover:-translate-y-0.5 transition-transform">
          <div className="w-10 h-10 rounded-full flex items-center justify-center bg-turquoise/10"><CalendarPlus size={18} /></div>
          <div>
            <p className="font-semibold text-[13.5px]">Nouveau rendez-vous</p>
            <p className="text-[11.5px] text-ink-soft">Réserver un créneau</p>
          </div>
        </Link>
        <Link to="/assistant/waiting-room" className="glass rounded-2xl p-5 flex items-center gap-3 hover:-translate-y-0.5 transition-transform">
          <div className="w-10 h-10 rounded-full flex items-center justify-center bg-turquoise/10"><Armchair size={18} /></div>
          <div>
            <p className="font-semibold text-[13.5px]">Salle d'attente</p>
            <p className="text-[11.5px] text-ink-soft">Voir les arrivées</p>
          </div>
        </Link>
      </div>

      <p className="text-[13px] font-semibold text-ink-soft mb-3">Agenda du jour</p>
      <div className="glass rounded-2xl p-2">
        {apptsToday.length === 0 && <p className="text-[13px] text-ink-soft p-4">Aucun rendez-vous aujourd'hui.</p>}
        {apptsToday.map((a) => (
          <div key={a.id} className="flex items-center justify-between px-4 py-3 border-b last:border-0" style={{ borderColor: 'rgba(20,184,166,0.08)' }}>
            <div>
              <p className="text-[13.5px] font-semibold">{a.time} · {a.patientName}</p>
              <p className="text-[11.5px] text-ink-soft">
                {DOCTOR_NAME} · {getTreatment(a.treatmentId)?.name}
              </p>
            </div>
            <Badge>{a.status}</Badge>
          </div>
        ))}
      </div>
    </div>
  )
}
