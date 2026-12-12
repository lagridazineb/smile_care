export default function Contact() {
  return (
    <section className="px-5 sm:px-8 pt-12 pb-20 max-w-[900px] mx-auto">
      <h1 className="display font-extrabold text-[32px] sm:text-[44px] text-ink text-center anim-up">Contact</h1>
      <div className="grid sm:grid-cols-2 gap-5 mt-10">
        <div className="glass card-lift rounded-[26px] p-6">
          <h3 className="font-bold text-[15.5px]">Adresse</h3>
          <p className="text-[13.5px] text-ink-soft mt-1.5">18 Boulevard Zerktouni, Casablanca</p>
        </div>
        <div className="glass card-lift rounded-[26px] p-6">
          <h3 className="font-bold text-[15.5px]">Téléphone</h3>
          <p className="text-[13.5px] text-ink-soft mt-1.5">0522-990011</p>
        </div>
        <div className="glass card-lift rounded-[26px] p-6">
          <h3 className="font-bold text-[15.5px]">Email</h3>
          <p className="text-[13.5px] text-ink-soft mt-1.5">contact@smilecare.ma</p>
        </div>
        <div className="glass card-lift rounded-[26px] p-6">
          <h3 className="font-bold text-[15.5px]">Horaires</h3>
          <p className="text-[13.5px] text-ink-soft mt-1.5">Lun–Sam · 9h00–19h00</p>
        </div>
      </div>
    </section>
  )
}
