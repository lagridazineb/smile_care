import LoginForm from './LoginForm'

export default function AssistantLogin() {
  return (
    <LoginForm
      role="assistant"
      title="Espace Assistante"
      subtitle="Accédez à l'espace réception."
      placeholder="assistante"
      demo="assistante"
      redirect="/assistant/dashboard"
      altLink={{ to: '/admin/login', label: 'Connexion administrateur →' }}
    />
  )
}
