export default function Input({
  label,
  id,
  type = 'text',
  value,
  onChange,
  placeholder,
  required = false,
  error,
  autoComplete,
  ...props
}) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={id}
          className="text-xs font-bold uppercase text-discord-text-secondary tracking-wide"
        >
          {label}
          {required && <span className="text-discord-red ml-0.5">*</span>}
        </label>
      )}
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        autoComplete={autoComplete}
        className={`
          bg-discord-bg-input text-discord-text-primary placeholder-discord-text-muted
          px-3 py-2.5 rounded border
          focus:outline-none focus:ring-2
          transition-colors duration-150
          ${error
            ? 'border-discord-red focus:ring-discord-red'
            : 'border-transparent focus:ring-discord-primary'}
        `}
        {...props}
      />
      {error && (
        <span className="text-xs text-discord-red mt-0.5">{error}</span>
      )}
    </div>
  );
}