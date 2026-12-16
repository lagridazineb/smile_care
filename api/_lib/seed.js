import { uid, todayISO } from './util.js'

const today = todayISO()

export const seedDentists = [
  { id: 'dent_1', nom: 'Docteur', prenom: '', specialite: 'Chirurgien-dentiste', telephone: '', couleur: '#14B8A6' },
]

export const seedTreatments = [
  { id: 'act_1', name: 'Consultation', category: 'Général', price: 200, duration: 20, description: "Examen bucco-dentaire complet." },
  { id: 'act_2', name: 'Détartrage', category: 'Prévention', price: 400, duration: 30, description: "Élimination du tartre et de la plaque." },
  { id: 'act_3', name: 'Blanchiment', category: 'Esthétique', price: 1200, duration: 45, description: "Blanchiment dentaire professionnel." },
  { id: 'act_4', name: 'Implantologie', category: 'Chirurgie', price: 6500, duration: 90, description: "Pose d'implant dentaire." },
  { id: 'act_5', name: 'Orthodontie (mensuel)', category: 'Orthodontie', price: 900, duration: 30, description: "Suivi orthodontique mensuel." },
  { id: 'act_6', name: 'Couronne céramique', category: 'Prothèse', price: 2500, duration: 60, description: "Couronne céramo-céramique." },
  { id: 'act_7', name: 'Facette céramique', category: 'Esthétique', price: 2200, duration: 60, description: "Facette dentaire en céramique." },
  { id: 'act_8', name: 'Obturation composite', category: 'Soins conservateurs', price: 350, duration: 30, description: "Soin d'une carie." },
  { id: 'act_9', name: 'Traitement radiculaire', category: 'Endodontie', price: 1100, duration: 60, description: "Dévitalisation / traitement de racine." },
  { id: 'act_10', name: 'Détartrage + surfaçage', category: 'Parodontologie', price: 700, duration: 45, description: "Traitement parodontal." },
  { id: 'act_11', name: 'Extraction chirurgicale', category: 'Chirurgie', price: 800, duration: 40, description: "Extraction dentaire chirurgicale." },
  { id: 'act_12', name: 'Soins pédiatriques', category: 'Pédodontie', price: 300, duration: 25, description: "Soin dentaire pour enfant." },
  { id: 'act_13', name: 'Urgence dentaire', category: 'Urgence', price: 350, duration: 20, description: "Prise en charge d'urgence." },
]

export const seedPatients = [
  {
    id: 'pat_1', nom: 'Benali', prenom: 'Ahmed', dateNaissance: '1988-04-12', telephone: '0662-114455',
    email: 'ahmed.benali@example.com', adresse: '12 Rue Ibn Sina', ville: 'Casablanca', cin: 'BE45210',
    mutuelle: 'CNOPS', cnss: '', cnops: '112233', profession: 'Ingénieur', status: 'actif', createdAt: today,
  },
  {
    id: 'pat_2', nom: 'Fassi', prenom: 'Salma', dateNaissance: '1995-09-02', telephone: '0663-556677',
    email: 'salma.fassi@example.com', adresse: '5 Avenue Mohammed V', ville: 'Rabat', cin: 'RA33211',
    mutuelle: 'CNSS', cnss: '445566', cnops: '', profession: 'Enseignante', status: 'actif', createdAt: today,
  },
  {
    id: 'pat_3', nom: 'Amrani', prenom: 'Youssef', dateNaissance: '1979-01-20', telephone: '0664-889900',
    email: '', adresse: '30 Rue Zerktouni', ville: 'Marrakech', cin: 'MA10982',
    mutuelle: 'Aucune', cnss: '', cnops: '', profession: 'Commerçant', status: 'inactif', createdAt: today,
  },
]

export const seedAppointments = [
  {
    id: 'apt_1', patientId: 'pat_1', patientName: 'Ahmed Benali', telephone: '0662-114455',
    dentistId: 'dent_1', treatmentId: 'act_2', date: today, time: '09:00', duration: 30,
    price: 400, status: 'Confirmé', source: 'reception', notes: '',
  },
  {
    id: 'apt_2', patientId: 'pat_2', patientName: 'Salma Fassi', telephone: '0663-556677',
    dentistId: 'dent_1', treatmentId: 'act_1', date: today, time: '10:30', duration: 20,
    price: 200, status: 'Confirmé', source: 'reception', notes: '',
  },
  {
    id: 'apt_3', patientId: null, patientName: 'Nadia Chraibi', telephone: '0665-223344',
    dentistId: 'dent_1', treatmentId: 'act_4', date: today, time: '14:00', duration: 90,
    price: 6500, status: 'Demandé', source: 'online', notes: 'Douleur depuis 2 jours',
  },
]

export const seedPayments = [
  { id: 'pay_1', patientId: 'pat_1', appointmentId: 'apt_1', date: today, mode: 'Espèces', montant: 200, note: 'Acompte détartrage' },
]

export const seedProcedures = [
  { id: 'proc_1', patientId: 'pat_1', acteId: 'act_2', dents: ['26'], price: 400, remise: 0, date: today, dentistId: 'dent_1', status: 'Terminé', notes: '' },
]

export const seedOdontogram = {
  pat_1: { '26': { status: 'carie', notes: 'À surveiller' }, '36': { status: 'obture', notes: '' } },
}

export const seedTreatmentPlans = [
  {
    id: 'plan_1', patientId: 'pat_1', createdAt: today, status: 'En cours',
    items: [
      { id: 'pi_1', dent: '14', acteId: 'act_6', price: 2500, status: 'À faire' },
      { id: 'pi_2', dent: '26', acteId: 'act_2', price: 400, status: 'Terminé' },
    ],
  },
]

export const seedInvoices = []
export const seedQuotes = []
export const seedExpenses = [
  { id: 'exp_1', date: today, category: 'Loyer', description: 'Loyer du cabinet', supplier: 'Propriétaire', amount: 8000, mode: 'Virement', notes: '' },
  { id: 'exp_2', date: today, category: 'Fournitures', description: 'Gants et masques', supplier: 'MedicoStock', amount: 650, mode: 'Espèces', notes: '' },
]
export const seedProducts = [
  { id: 'prod_1', name: 'Gants latex (boîte)', category: 'Consommable', supplier: 'MedicoStock', quantity: 12, minQuantity: 10, unitPrice: 65, expiry: '2027-01-01' },
  { id: 'prod_2', name: 'Anesthésique (carpule)', category: 'Médicament', supplier: 'PharmaDent', quantity: 30, minQuantity: 20, unitPrice: 12, expiry: '2026-11-15' },
  { id: 'prod_3', name: 'Composite dentaire', category: 'Matériel', supplier: 'DentSupply', quantity: 4, minQuantity: 5, unitPrice: 180, expiry: '2027-06-01' },
]
export const seedSuppliers = [
  { id: 'sup_1', name: 'MedicoStock', telephone: '0522-334455', email: 'contact@medicostock.ma', address: 'Zone industrielle, Casablanca' },
  { id: 'sup_2', name: 'DentSupply', telephone: '0522-556677', email: 'contact@dentsupply.ma', address: 'Rue des Fabriques, Rabat' },
]
export const seedSms = []
export const seedTasks = [
  { id: 'task_1', title: 'Commander des gants', assignedTo: 'Nadia (Assistante)', priority: 'Moyenne', dueDate: today, status: 'À faire' },
]
export const seedNotes = []
export const seedDocuments = []
export const seedProsthetics = []
export const seedImaging = []
export const seedPrescriptions = []
export const seedCareSheets = []
export const seedActivityLog = [
  { id: uid('log'), date: new Date().toISOString(), actor: 'Système', action: 'Initialisation de la base de données de démonstration' },
]
export const seedStaff = [
  { id: 'staff_admin', role: 'admin', username: 'admin', password: '1234', nom: 'Admin', prenom: 'Principal' },
  { id: 'staff_assist_1', role: 'assistant', username: 'assistante', password: '1234', nom: 'Réception', prenom: 'Assistante', permissions: { patients: true, appointments: true, calendar: true, waitingRoom: true, payments: true, invoices: true, sms: true } },
]
export const seedChat = []
export const seedClinicSettings = {
  doctorName: 'Dr. VOTRE NOM',
  nom: 'Mon cabinet dentaire',
  adresse: 'Votre adresse, Ville',
  telephone: '05 00 00 00 00',
  email: 'contact@votre-cabinet.ma',
  horaires: 'Lun–Sam · 9h00–19h00',
  devise: 'MAD',
}
