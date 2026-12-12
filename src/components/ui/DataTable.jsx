import EmptyState from './EmptyState'

/**
 * columns: [{ key, label, render?: (row) => node }]
 * rows: array of records (must include `id`)
 */
export default function DataTable({ columns, rows, emptyLabel = 'Aucune donnée pour le moment.', onRowClick }) {
  if (!rows || rows.length === 0) return <EmptyState label={emptyLabel} />

  return (
    <div className="glass rounded-2xl overflow-x-auto anim-up">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.id}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              style={onRowClick ? { cursor: 'pointer' } : undefined}
            >
              {columns.map((c) => (
                <td key={c.key}>{c.render ? c.render(row) : row[c.key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
