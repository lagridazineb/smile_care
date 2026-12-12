import { useState } from 'react'
import { Send } from 'lucide-react'
import { useStore } from '../../lib/store'
import { useAuth } from '../../lib/auth'
import { formatDateTime } from '../../lib/format'
import PageHeader from '../../components/ui/PageHeader'
import EmptyState from '../../components/ui/EmptyState'

export default function Chat() {
  const { state, add } = useStore()
  const { session } = useAuth()
  const [text, setText] = useState('')

  function send(e) {
    e.preventDefault()
    if (!text.trim()) return
    add('chat', { author: `${session?.prenom} ${session?.nom}`, role: session?.role, text, date: new Date().toISOString() })
    setText('')
  }

  return (
    <div>
      <PageHeader title="Chat" subtitle="Communication interne entre l'administrateur, les assistantes et les dentistes." />

      <div className="glass-strong rounded-2xl p-4 h-[420px] flex flex-col">
        <div className="flex-1 overflow-y-auto flex flex-col gap-2 pr-1">
          {state.chat.length === 0 && <EmptyState label="Aucun message pour le moment." />}
          {state.chat.map((m) => {
            const mine = m.author === `${session?.prenom} ${session?.nom}`
            return (
              <div key={m.id} className={`max-w-[75%] rounded-2xl px-3.5 py-2.5 ${mine ? 'self-end' : 'self-start'}`} style={{ background: mine ? 'linear-gradient(135deg,#14B8A6,#0F766E)' : 'rgba(255,255,255,0.7)', color: mine ? 'white' : 'inherit' }}>
                {!mine && <p className="text-[11px] font-semibold opacity-70 mb-0.5">{m.author}</p>}
                <p className="text-[13.5px]">{m.text}</p>
                <p className={`text-[10px] mt-1 ${mine ? 'text-white/70' : 'text-ink-soft'}`}>{formatDateTime(m.date)}</p>
              </div>
            )
          })}
        </div>
        <form onSubmit={send} className="flex gap-2 mt-3">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Écrire un message..."
            className="flex-1 rounded-full px-4 py-2.5 text-[13.5px] border bg-white/70"
            style={{ borderColor: 'rgba(20,184,166,0.25)' }}
          />
          <button type="submit" className="w-11 h-11 rounded-full flex items-center justify-center btn-primary shrink-0"><Send size={16} /></button>
        </form>
      </div>
    </div>
  )
}
