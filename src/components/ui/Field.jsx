export function Field({ label, children, className = '' }) {
  return (
    <label className={`block mb-2.5 ${className}`}>
      <span className="block text-[11.5px] font-semibold text-ink-soft mb-1 tracking-wide">{label}</span>
      {children}
    </label>
  )
}

export function TextInput(props) {
  return <input {...props} className={`input-base ${props.className || ''}`} />
}

export function Select({ children, ...props }) {
  return (
    <select {...props} className={`input-base ${props.className || ''}`}>
      {children}
    </select>
  )
}

export function TextArea(props) {
  return <textarea {...props} className={`input-base ${props.className || ''}`} />
}
