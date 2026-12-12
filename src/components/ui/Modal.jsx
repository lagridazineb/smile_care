import { useEffect } from 'react'
import { X } from 'lucide-react'

export default function Modal({ open, onClose, title, children, wide }) {
  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose?.()
    }
    if (open) document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6">
      <div className="modal-backdrop absolute inset-0" onClick={onClose} />
      <div
        className={`modal-panel relative w-full ${wide ? 'max-w-[600px]' : 'max-w-[400px]'} max-h-[min(84vh,640px)] flex flex-col`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="flex items-center justify-between px-5 pt-4 pb-3 shrink-0">
          <h3 className="display font-extrabold text-[16px] text-ink">{title}</h3>
          <button onClick={onClose} aria-label="Fermer" className="icon-btn bg-turquoise/10 text-turquoise-deep hover:bg-turquoise/20">
            <X size={15} />
          </button>
        </div>
        <div className="modal-body overflow-y-auto px-5 pb-5">{children}</div>
      </div>
    </div>
  )
}
