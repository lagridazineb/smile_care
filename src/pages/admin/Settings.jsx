import { useState } from 'react'
import { useStore } from '../../lib/store'
import PageHeader from '../../components/ui/PageHeader'
import { Field, TextInput } from '../../components/ui/Field'

export default function Settings() {
  const { state, dispatch } = useStore()
  const [form, setForm] = useState(state.clinicSettings)
  const [saved, setSaved] = useState(false)

  function save(e) {
    e.preventDefault()
    dispatch({ type: 'UPDATE_SETTINGS', payload: form })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div>
      <PageHeader title="Paramétrage" subtitle="Informations générales du cabinet." />
      <form onSubmit={save} className="glass-strong rounded-[26px] p-6 max-w-lg">
        <Field label="Nom du docteur (affiché partout dans le système)">
          <TextInput value={form.doctorName || ''} placeholder="ex. Dr. BENNANI" onChange={(e) => setForm({ ...form, doctorName: e.target.value })} />
        </Field>
        <Field label="Nom du cabinet"><TextInput value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} /></Field>
        <Field label="Adresse"><TextInput value={form.adresse} onChange={(e) => setForm({ ...form, adresse: e.target.value })} /></Field>
        <Field label="Téléphone"><TextInput value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} /></Field>
        <Field label="Email"><TextInput value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
        <Field label="Horaires"><TextInput value={form.horaires} onChange={(e) => setForm({ ...form, horaires: e.target.value })} /></Field>
        <Field label="Devise"><TextInput value={form.devise} disabled /></Field>
        <p className="text-[11.5px] text-ink-soft -mt-2 mb-4">La devise est fixée sur le Dirham marocain (MAD / DH) dans tout le système.</p>
        <button type="submit" className="btn-primary w-full rounded-full py-3 font-semibold text-[14px]">
          {saved ? 'Enregistré ✓' : 'Enregistrer'}
        </button>
      </form>
    </div>
  )
}
