import { useStore } from '../../lib/store'
import { formatDateTime } from '../../lib/format'
import PageHeader from '../../components/ui/PageHeader'
import EmptyState from '../../components/ui/EmptyState'

export default function ActivityLog() {
  const { state } = useStore()
  const log = [...state.activityLog].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <div>
      <PageHeader title="Journal d'activité" subtitle="Toutes les actions importantes effectuées dans le système." />
      {log.length === 0 ? (
        <EmptyState label="Aucune activité enregistrée." />
      ) : (
        <div className="glass rounded-2xl p-2">
          {log.map((l) => (
            <div key={l.id} className="flex items-start justify-between gap-4 px-4 py-3 border-b last:border-0" style={{ borderColor: 'rgba(20,184,166,0.08)' }}>
              <div>
                <p className="text-[13px] font-medium">{l.action}</p>
                <p className="text-[11.5px] text-ink-soft mt-0.5">{l.actor}</p>
              </div>
              <span className="text-[11.5px] text-ink-soft whitespace-nowrap">{formatDateTime(l.date)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
