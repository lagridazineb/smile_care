export default function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 mb-6 anim-up">
      <div>
        <h1 className="display font-extrabold text-[24px] sm:text-[29px] text-ink leading-tight">{title}</h1>
        {subtitle && <p className="text-[13.5px] text-ink-soft mt-1 max-w-2xl">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  )
}
