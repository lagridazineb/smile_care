import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useStore } from '../../lib/store'
import { todayISO, DOCTOR_NAME } from '../../lib/format'
import Badge from '../ui/Badge'
import PageHeader from '../ui/PageHeader'

const HOURS = Array.from({ length: 10 }, (_, i) => 9 + i) // 09:00 .. 18:00

function addDays(iso, n) {
  const d = new Date(iso)
  d.setDate(d.getDate() + n)
  return d.toISOString().slice(0, 10)
}
function startOfWeek(iso) {
  const d = new Date(iso)
  const day = (d.getDay() + 6) % 7 // Monday = 0
  d.setDate(d.getDate() - day)
  return d.toISOString().slice(0, 10)
}

export default function CalendarPage() {
  const { state, getDentist, getTreatment } = useStore()
  const [view, setView] = useState('semaine')
  const [anchor, setAnchor] = useState(todayISO())

  const apptsByDate = useMemo(() => {
    const map = {}
    state.appointments.forEach((a) => {
      if (a.status === 'Annulé') return
      map[a.date] = map[a.date] || []
      map[a.date].push(a)
    })
    return map
  }, [state.appointments])

  function shift(n) {
    if (view === 'jour') setAnchor(addDays(anchor, n))
    if (view === 'semaine') setAnchor(addDays(anchor, n * 7))
    if (view === 'mois') {
      const d = new Date(anchor)
      d.setMonth(d.getMonth() + n)
      setAnchor(d.toISOString().slice(0, 10))
    }
  }

  return (
    <div>
      <PageHeader
        title="Agenda"
        subtitle="Vue d'ensemble des rendez-vous du cabinet."
        actions={
          <div className="flex gap-1.5">
            {['jour', 'semaine', 'mois'].map((v) => (
              <button key={v} onClick={() => setView(v)} className="px-3.5 py-2 rounded-full text-[12.5px] font-medium capitalize" style={{ background: view === v ? 'var(--turquoise)' : 'rgba(20,184,166,0.08)', color: view === v ? 'white' : 'var(--ink-soft)' }}>
                {v}
              </button>
            ))}
          </div>
        }
      />

      <div className="flex items-center justify-between mb-4">
        <button onClick={() => shift(-1)} className="w-9 h-9 rounded-full flex items-center justify-center bg-turquoise/10"><ChevronLeft size={16} /></button>
        <p className="font-semibold text-[14px]">{new Date(anchor).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
        <button onClick={() => shift(1)} className="w-9 h-9 rounded-full flex items-center justify-center bg-turquoise/10"><ChevronRight size={16} /></button>
      </div>

      {view === 'jour' && <DayView date={anchor} appts={(apptsByDate[anchor] || []).sort((a, b) => a.time.localeCompare(b.time))} getDentist={getDentist} getTreatment={getTreatment} />}
      {view === 'semaine' && <WeekView anchor={anchor} apptsByDate={apptsByDate} getDentist={getDentist} />}
      {view === 'mois' && <MonthView anchor={anchor} apptsByDate={apptsByDate} onPickDay={(iso) => { setAnchor(iso); setView('jour') }} />}
    </div>
  )
}

function DayView({ appts, getDentist, getTreatment }) {
  return (
    <div className="glass rounded-2xl p-4">
      {HOURS.map((h) => {
        const label = `${String(h).padStart(2, '0')}:00`
        const hourAppts = appts.filter((a) => a.time.startsWith(String(h).padStart(2, '0')))
        return (
          <div key={h} className="flex gap-4 py-2 border-b last:border-0" style={{ borderColor: 'rgba(20,184,166,0.08)' }}>
            <div className="w-14 text-[12px] text-ink-soft pt-1">{label}</div>
            <div className="flex-1 flex flex-col gap-1.5">
              {hourAppts.map((a) => (
                <div key={a.id} className="rounded-xl px-3 py-2" style={{ background: 'rgba(20,184,166,0.08)' }}>
                  <p className="text-[13px] font-semibold">{a.time} · {a.patientName}</p>
                  <p className="text-[11.5px] text-ink-soft">{DOCTOR_NAME} · {getTreatment(a.treatmentId)?.name}</p>
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function WeekView({ anchor, apptsByDate, getDentist }) {
  const start = startOfWeek(anchor)
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i))
  return (
    <div className="grid grid-cols-7 gap-2">
      {days.map((iso) => (
        <div key={iso} className="glass rounded-2xl p-2.5 min-h-[220px]">
          <p className="text-[11.5px] font-semibold text-center mb-2">
            {new Date(iso).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric' })}
          </p>
          <div className="flex flex-col gap-1.5">
            {(apptsByDate[iso] || []).sort((a, b) => a.time.localeCompare(b.time)).map((a) => (
              <div key={a.id} className="rounded-lg px-2 py-1.5" style={{ background: 'rgba(20,184,166,0.1)' }}>
                <p className="text-[10.5px] font-semibold truncate">{a.time} {a.patientName}</p>
                <p className="text-[9.5px] text-ink-soft truncate">{DOCTOR_NAME}</p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function MonthView({ anchor, apptsByDate, onPickDay }) {
  const d = new Date(anchor)
  const year = d.getFullYear()
  const month = d.getMonth()
  const first = new Date(year, month, 1)
  const startOffset = (first.getDay() + 6) % 7
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells = [...Array(startOffset).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)]

  return (
    <div className="glass rounded-2xl p-4">
      <div className="grid grid-cols-7 gap-1 text-center mb-2">
        {['Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa', 'Di'].map((d) => <span key={d} className="text-[11px] text-ink-soft">{d}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((day, i) => {
          if (!day) return <div key={i} />
          const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
          const count = (apptsByDate[iso] || []).length
          return (
            <button key={i} onClick={() => onPickDay(iso)} className="rounded-xl p-2 text-left h-16" style={{ background: count ? 'rgba(20,184,166,0.1)' : 'rgba(255,255,255,0.5)' }}>
              <p className="text-[12px] font-semibold">{day}</p>
              {count > 0 && <p className="text-[10px] text-turquoise-deep font-semibold">{count} RDV</p>}
            </button>
          )
        })}
      </div>
    </div>
  )
}
