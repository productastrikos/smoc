import { useState } from 'react'
import { motion } from 'framer-motion'

const STATUS_STYLES = {
  Active: 'badge-green',
  Normal: 'badge-green',
  Resolved: 'badge-green',
  Warning: 'badge-amber',
  'In Progress': 'badge-amber',
  Curtailed: 'badge-amber',
  Charging: 'badge-blue',
  Offline: 'badge-red',
  Critical: 'badge-red',
  Tampered: 'badge-red',
  Discharging: 'badge-purple',
  Open: 'badge-red',
  Low: 'badge-green',
  Medium: 'badge-amber',
  High: 'badge-amber',
}

function SeverityBadge({ value }) {
  const cls = STATUS_STYLES[value] || 'badge-blue'
  return <span className={cls}>{value}</span>
}

export default function Table({ columns, data, onRowClick, maxHeight = '340px' }) {
  const [sortCol, setSortCol] = useState(null)
  const [sortDir, setSortDir] = useState('asc')

  const handleSort = (col) => {
    if (sortCol === col) setSortDir(sortDir === 'asc' ? 'desc' : 'asc')
    else { setSortCol(col); setSortDir('asc') }
  }

  const sorted = sortCol
    ? [...data].sort((a, b) => {
        const av = a[sortCol]; const bv = b[sortCol]
        if (av < bv) return sortDir === 'asc' ? -1 : 1
        if (av > bv) return sortDir === 'asc' ? 1 : -1
        return 0
      })
    : data

  return (
    <div className="overflow-auto rounded-lg border border-border-color" style={{ maxHeight }}>
      <table className="w-full text-sm">
        <thead className="sticky top-0 z-10">
          <tr className="bg-bg-secondary border-b border-border-color">
            {columns.map((col) => (
              <th
                key={col.key}
                onClick={() => col.sortable !== false && handleSort(col.key)}
                className={`px-4 py-2.5 text-left text-xs font-semibold text-slate-400 uppercase tracking-wide whitespace-nowrap ${col.sortable !== false ? 'cursor-pointer hover:text-white' : ''}`}
              >
                <span className="flex items-center gap-1">
                  {col.label}
                  {sortCol === col.key && (
                    <span className="text-accent-blue">{sortDir === 'asc' ? '↑' : '↓'}</span>
                  )}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row, i) => (
            <motion.tr
              key={row.id || i}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.02 }}
              onClick={() => onRowClick && onRowClick(row)}
              className={`border-b border-border-color/50 transition-colors ${onRowClick ? 'cursor-pointer hover:bg-white/5' : ''} ${i % 2 === 0 ? '' : 'bg-white/[0.02]'}`}
            >
              {columns.map((col) => (
                <td key={col.key} className="px-4 py-2.5 text-slate-300 whitespace-nowrap">
                  {col.render ? col.render(row[col.key], row) : col.status ? <SeverityBadge value={row[col.key]} /> : row[col.key]}
                </td>
              ))}
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
