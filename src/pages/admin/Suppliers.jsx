import SimpleCrudPage from '../../components/ui/SimpleCrudPage'

export default function Suppliers() {
  return (
    <SimpleCrudPage
      entity="suppliers"
      title="Fournisseurs"
      subtitle="Contacts et informations des fournisseurs du cabinet."
      emptyValues={{ name: '', telephone: '', email: '', address: '' }}
      fields={[
        { key: 'name', label: 'Nom', type: 'text', required: true },
        { key: 'telephone', label: 'Téléphone', type: 'text' },
        { key: 'email', label: 'Email', type: 'text' },
        { key: 'address', label: 'Adresse', type: 'textarea' },
      ]}
    />
  )
}
