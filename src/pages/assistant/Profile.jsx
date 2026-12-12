import { useAuth } from '../../lib/auth'
import { useStore } from '../../lib/store'
import PageHeader from '../../components/ui/PageHeader'

export default function Profile() {
  const { session } = useAuth()
  const { state } = useStore()
  const staff = state.staff.find((s) => s.id === session?.id)

  return (
    <div>
      <PageHeader title="Mon profil" subtitle="Informations de votre compte." />
      <div className="glass-strong rounded-[26px] p-6 max-w-md">
        <div className="w-16 h-16 rounded-full flex items-center justify-center text-white text-[20px] font-bold bg-gradient-to-br from-turquoise to-turquoise-deep mb-4">
          {session?.prenom?.[0]}{session?.nom?.[0]}
        </div>
        <p className="text-[16px] font-bold">{session?.prenom} {session?.nom}</p>
        <p className="text-[13px] text-ink-soft">Assistante · @{session?.username}</p>

        {staff?.permissions && (
          <div className="mt-5">
            <p className="text-[12.5px] font-semibold text-ink-soft mb-2">Vos accès</p>
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(staff.permissions).filter(([, v]) => v).map(([k]) => (
                <span key={k} className="badge" style={{ background: 'rgba(20,184,166,0.12)', color: 'var(--turquoise-deep)' }}>{k}</span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
