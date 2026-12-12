import { useMemo } from 'react'
import { useStore } from '../../lib/store'
import { formatDH, formatDate } from '../../lib/format'
import PageHeader from '../../components/ui/PageHeader'
import StatCard from '../../components/ui/StatCard'

export default function Accounting() {
  const { state, revenueBetween, expensesBetween, patientTotals } = useStore()

  const now = new Date()
  const yearStart = `${now.getFullYear()}-01-01`
  const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`
  const today = now.toISOString().slice(0, 10)

  const revenueYear = revenueBetween(yearStart, today)
  const revenueMonth = revenueBetween(monthStart, today)
  const expensesYear = expensesBetween(yearStart, today)
  const expensesMonth = expensesBetween(monthStart, today)
  const profitYear = revenueYear - expensesYear
  const profitMonth = revenueMonth - expensesMonth

  const creances = useMemo(() => state.patients.reduce((s, p) => s + patientTotals(p.id).remaining, 0), [state.patients, patientTotals])

  const expensesByCategory = useMemo(() => {
    const map = {}
    state.expenses.forEach((e) => { map[e.category] = (map[e.category] || 0) + Number(e.amount) })
    return Object.entries(map).sort((a, b) => b[1] - a[1])
  }, [state.expenses])

  return (
    <div>
      <PageHeader title="Comptabilité" subtitle="Recettes, dépenses et bénéfice, calculés automatiquement." />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Recettes (mois)" value={formatDH(revenueMonth)} />
        <StatCard label="Dépenses (mois)" value={formatDH(expensesMonth)} />
        <StatCard label="Bénéfice (mois)" value={formatDH(profitMonth)} tone={profitMonth >= 0 ? 'good' : 'danger'} />
        <StatCard label="Créances (impayés)" value={formatDH(creances)} tone="warn" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <StatCard label="Recettes (année)" value={formatDH(revenueYear)} />
        <StatCard label="Dépenses (année)" value={formatDH(expensesYear)} />
        <StatCard label="Bénéfice (année)" value={formatDH(profitYear)} tone={profitYear >= 0 ? 'good' : 'danger'} />
      </div>

      <p className="font-semibold text-[14px] mb-3">Dépenses par catégorie</p>
      <div className="glass rounded-2xl p-2 mb-8">
        {expensesByCategory.length === 0 && <p className="text-[13px] text-ink-soft p-4">Aucune dépense enregistrée.</p>}
        {expensesByCategory.map(([cat, amount]) => (
          <div key={cat} className="flex justify-between px-4 py-3 border-b last:border-0" style={{ borderColor: 'rgba(20,184,166,0.08)' }}>
            <span className="text-[13px]">{cat}</span>
            <span className="text-[13px] font-semibold">{formatDH(amount)}</span>
          </div>
        ))}
      </div>

      <p className="font-semibold text-[14px] mb-3">Dernières dépenses</p>
      <div className="glass rounded-2xl overflow-x-auto">
        <table className="data-table">
          <thead><tr><th>Date</th><th>Catégorie</th><th>Description</th><th>Montant</th></tr></thead>
          <tbody>
            {[...state.expenses].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8).map((e) => (
              <tr key={e.id}><td>{formatDate(e.date)}</td><td>{e.category}</td><td>{e.description}</td><td>{formatDH(e.amount)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
