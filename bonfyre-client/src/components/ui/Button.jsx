export default function Button({
  children,
  type = 'button',
  variant = 'primary',
  disabled = false,
  loading = false,
  onClick,
  className = '',
  ...props
}) {
  const base =
    'px-4 py-2.5 rounded font-medium text-sm transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-discord-bg-dark disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary:
      'bg-discord-primary hover:bg-indigo-500 text-white focus:ring-discord-primary',
    secondary:
      'bg-discord-bg-input hover:bg-discord-bg-hover text-discord-text-primary focus:ring-discord-border',
    danger:
      'bg-discord-red hover:bg-red-600 text-white focus:ring-discord-red',
    ghost:
      'bg-transparent hover:underline text-discord-primary',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`${base} ${variants[variant]} ${className}`}
      {...props}
    >
      {loading ? 'Loading...' : children}
    </button>
  );
}