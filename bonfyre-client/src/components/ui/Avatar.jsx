import StatusDot from './StatusDot';
import { cloudinaryUrl } from '../../api/cloudinary';

export default function Avatar({
  username,
  displayName,
  status,
  avatarUrl,
  size = 'md',
  showStatus = true,
  ring = false,
}) {
  const sizes = {
    sm: 'w-8 h-8 text-sm',
    md: 'w-10 h-10 text-base',
    lg: 'w-20 h-20 text-3xl',
    xl: 'w-28 h-28 text-4xl',
    '2xl': 'w-32 h-32 text-5xl',
  };

  const imgSizes = {
    sm: 64,
    md: 80,
    lg: 160,
    xl: 224,
    '2xl': 256,
  };

  const statusSizes = {
    sm: 'sm',
    md: 'sm',
    lg: 'md',
    xl: 'lg',
    '2xl': 'lg',
  };

  const initial = (displayName?.[0] || username?.[0] || '?').toUpperCase();
  const optimizedUrl = avatarUrl ? cloudinaryUrl(avatarUrl, { width: imgSizes[size], height: imgSizes[size] }) : null;

  return (
    <div className="relative inline-block flex-shrink-0">
      <div
        className={`
          ${sizes[size]}
          ${avatarUrl ? 'bg-discord-bg-input' : 'bg-discord-primary'}
          rounded-full flex items-center justify-center overflow-hidden
          text-white font-bold
          ${ring ? 'ring-4 ring-discord-bg-main' : ''}
        `}
      >
        {optimizedUrl ? (
          <img
            src={optimizedUrl}
            alt={displayName || username}
            className="w-full h-full object-cover"
            draggable={false}
          />
        ) : (
          initial
        )}
      </div>
      {showStatus && (
        <div className="absolute bottom-0 right-0">
          <StatusDot status={status} size={statusSizes[size]} ring />
        </div>
      )}
    </div>
  );
}