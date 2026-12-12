import { useStore } from '../../lib/store'
import SimpleCrudPage from '../../components/ui/SimpleCrudPage'
import Badge from '../../components/ui/Badge'

export default function Tasks() {
  const { state } = useStore()
  const assignees = state.staff.map((s) => ({ value: `${s.prenom} ${s.nom} (${s.role === 'admin' ? 'Admin' : 'Assistante'})`, label: `${s.prenom} ${s.nom}` }))

  return (
    <SimpleCrudPage
      entity="tasks"
      title="Tâches"
      subtitle="Suivi des tâches internes de l'équipe."
      emptyValues={{ title: '', assignedTo: '', priority: 'Moyenne', dueDate: new Date().toISOString().slice(0, 10), status: 'À faire' }}
      fields={[
        { key: 'title', label: 'Tâche', type: 'text', required: true },
        { key: 'assignedTo', label: 'Assignée à', type: 'select', options: assignees },
        { key: 'priority', label: 'Priorité', type: 'select', options: ['Basse', 'Moyenne', 'Haute'].map((p) => ({ value: p, label: p })) },
        { key: 'dueDate', label: 'Échéance', type: 'date' },
        { key: 'status', label: 'Statut', type: 'select', options: ['À faire', 'En cours', 'Terminé'].map((s) => ({ value: s, label: s })) },
      ]}
      columns={[
        { key: 'title', label: 'Tâche', render: (t) => <span className="font-semibold">{t.title}</span> },
        { key: 'assignedTo', label: 'Assignée à' },
        { key: 'priority', label: 'Priorité' },
        { key: 'dueDate', label: 'Échéance' },
        { key: 'status', label: 'Statut', render: (t) => <Badge>{t.status}</Badge> },
      ]}
    />
  )
}
