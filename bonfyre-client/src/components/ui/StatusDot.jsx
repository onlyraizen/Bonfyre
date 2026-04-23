export default function StatusDot({ status = 'offline', size = 'md', ring = false }) {
  const colors = {
    online: 'bg-discord-green',
    idle: 'bg-discord-yellow',
    dnd: 'bg-discord-red',
    offline: 'bg-gray-500',
  };

  const sizes = {
    sm: 'w-2 h-2',
    md: 'w-3 h-3',
    lg: 'w-4 h-4',
  };

  return (
    <span
      className={`
        inline-block rounded-full flex-shrink-0
        ${colors[status] || colors.offline}
        ${sizes[size]}
        ${ring ? 'ring-2 ring-discord-bg-dark' : ''}
      `}
      title={status}
    />
  );
}