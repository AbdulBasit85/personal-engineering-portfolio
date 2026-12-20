import { useMemo, useState } from 'react'
import type { PrototypeConfig, PrototypeWidget } from '../../shared/types'

function Stats({ items }: { items: { label: string; value: string }[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {items.map((item) => (
        <div key={item.label} className="rounded-2xl border border-line p-4">
          <p className="text-xs uppercase tracking-[0.16em] text-muted">{item.label}</p>
          <p className="mt-2 text-2xl">{item.value}</p>
        </div>
      ))}
    </div>
  )
}

function DataTable({ widget }: { widget: Extract<PrototypeWidget, { type: 'table' }> }) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const filterIndex = widget.filterColumn ? widget.columns.indexOf(widget.filterColumn) : -1
  const options = filterIndex >= 0 ? [...new Set(widget.rows.map((row) => row[filterIndex]))] : []
  const rows = widget.rows.filter((row) => {
    const matchesQuery = row.join(' ').toLowerCase().includes(query.toLowerCase())
    const matchesFilter = filter === 'all' || filterIndex < 0 || row[filterIndex] === filter
    return matchesQuery && matchesFilter
  })

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2">
        {widget.searchable !== false ? (
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search records"
            className="rounded-full border border-line bg-transparent px-3 py-2 text-sm"
          />
        ) : null}
        {options.length ? (
          <select value={filter} onChange={(event) => setFilter(event.target.value)} className="rounded-full border border-line bg-ink px-3 py-2 text-sm">
            <option value="all">All</option>
            {options.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        ) : null}
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead>
            <tr>
              {widget.columns.map((column) => (
                <th key={column} className="border-b border-line px-3 py-2 text-muted">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index}>
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex} className="border-b border-line/60 px-3 py-2">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function Chart({ widget }: { widget: Extract<PrototypeWidget, { type: 'chart' }> }) {
  const max = Math.max(...widget.values, 1)
  return (
    <div className="space-y-2">
      {widget.labels.map((label, index) => (
        <div key={label} className="grid grid-cols-[120px_1fr_40px] items-center gap-3 text-sm">
          <span className="text-muted">{label}</span>
          <div className="h-2 rounded-full bg-white/10">
            <div className="h-2 rounded-full bg-accent" style={{ width: `${(widget.values[index] / max) * 100}%` }} />
          </div>
          <span>{widget.values[index]}</span>
        </div>
      ))}
    </div>
  )
}

function Approvals({ widget }: { widget: Extract<PrototypeWidget, { type: 'approvals' }> }) {
  const [items, setItems] = useState(widget.items)
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line p-4">
          <div>
            <p>{item.title}</p>
            <p className="text-xs text-muted">
              {item.requester} · {item.status}
            </p>
          </div>
          {item.status === 'pending' ? (
            <div className="flex gap-2">
              <button
                type="button"
                className="rounded-full bg-ivory px-3 py-1 text-xs text-ink"
                onClick={() => setItems((current) => current.map((entry) => (entry.id === item.id ? { ...entry, status: 'approved' } : entry)))}
              >
                Approve
              </button>
              <button
                type="button"
                className="rounded-full border border-line px-3 py-1 text-xs"
                onClick={() => setItems((current) => current.map((entry) => (entry.id === item.id ? { ...entry, status: 'rejected' } : entry)))}
              >
                Reject
              </button>
            </div>
          ) : null}
        </div>
      ))}
    </div>
  )
}

function Kanban({ widget }: { widget: Extract<PrototypeWidget, { type: 'kanban' }> }) {
  const [columns, setColumns] = useState(widget.columns)
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {columns.map((column, columnIndex) => (
        <div key={column.name} className="rounded-2xl border border-line p-3">
          <p className="text-sm font-medium">{column.name}</p>
          <div className="mt-3 space-y-2">
            {column.cards.map((card) => (
              <button
                key={card.title}
                type="button"
                className="w-full rounded-xl bg-white/5 px-3 py-2 text-left text-sm"
                onClick={() => {
                  const nextIndex = (columnIndex + 1) % columns.length
                  setColumns((current) =>
                    current.map((entry, index) => {
                      if (index === columnIndex) return { ...entry, cards: entry.cards.filter((item) => item.title !== card.title) }
                      if (index === nextIndex) return { ...entry, cards: [...entry.cards, { ...card, status: entry.name }] }
                      return entry
                    }),
                  )
                }}
              >
                {card.title}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function WidgetView({ widget }: { widget: PrototypeWidget }) {
  if (widget.type === 'stats') return <Stats items={widget.items} />
  if (widget.type === 'table') return <DataTable widget={widget} />
  if (widget.type === 'chart') return <Chart widget={widget} />
  if (widget.type === 'kanban') return <Kanban widget={widget} />
  if (widget.type === 'approvals') return <Approvals widget={widget} />
  if (widget.type === 'form') {
    return (
      <form className="grid gap-3" onSubmit={(event) => event.preventDefault()}>
        {widget.fields.map((field) => (
          <label key={field.name} className="grid gap-1 text-sm">
            {field.label}
            {field.kind === 'textarea' ? (
              <textarea className="rounded-2xl border border-line bg-transparent p-3" />
            ) : field.kind === 'select' ? (
              <select className="rounded-2xl border border-line bg-ink p-3">
                {(field.options ?? []).map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            ) : (
              <input className="rounded-2xl border border-line bg-transparent p-3" />
            )}
          </label>
        ))}
        <button type="submit" className="w-fit rounded-full bg-ivory px-4 py-2 text-sm text-ink">
          Save simulation
        </button>
      </form>
    )
  }
  return (
    <dl className="grid gap-2 text-sm">
      {widget.fields.map((field) => (
        <div key={field.label} className="flex justify-between gap-4 border-b border-line py-2">
          <dt className="text-muted">{field.label}</dt>
          <dd>{field.value}</dd>
        </div>
      ))}
    </dl>
  )
}

export function PrototypeRenderer({ config }: { config: PrototypeConfig }) {
  const [viewId, setViewId] = useState(config.navigation[0]?.id || config.views[0]?.id)
  const view = useMemo(() => config.views.find((item) => item.id === viewId) ?? config.views[0], [config.views, viewId])
  const light = config.theme === 'light'

  return (
    <div className={`overflow-hidden rounded-[28px] border ${light ? 'border-black/10 bg-[#f4f1e8] text-[#161616]' : 'border-line bg-panel'}`}>
      <div className="border-b border-line px-4 py-3 text-xs uppercase tracking-[0.18em] text-brass">
        Simulation · fictional sample data · not a live system
      </div>
      <div className="grid md:grid-cols-[200px_1fr]">
        <nav className="border-b border-line p-4 md:border-b-0 md:border-r">
          <p className="mb-3 font-medium">{config.title}</p>
          <div className="flex flex-wrap gap-2 md:flex-col">
            {config.navigation.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setViewId(item.id)}
                className={`rounded-full px-3 py-2 text-left text-sm ${viewId === item.id ? 'bg-white/10' : 'text-muted'}`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </nav>
        <div className="space-y-5 p-4">
          <h3 className="text-xl">{view?.title}</h3>
          {view?.widgets.map((widget, index) => (
            <section key={index} className="rounded-3xl border border-line p-4">
              {'title' in widget && widget.title ? <h4 className="mb-3 text-sm uppercase tracking-[0.16em] text-muted">{widget.title}</h4> : null}
              <WidgetView widget={widget} />
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
