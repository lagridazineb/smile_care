import LoginForm from './LoginForm'

export default function AdminLogin() {
  return (
    <LoginForm
      role="admin"
      title="Espace Administrateur"
      subtitle="Connectez-vous pour gérer votre cabinet."
      placeholder="admin"
      demo="admin"
      redirect="/admin/dashboard"
      altLink={{ to: '/assistant/login', label: 'Connexion assistante →' }}
    />
  )
}
