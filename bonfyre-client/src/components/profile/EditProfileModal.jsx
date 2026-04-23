import { useState } from 'react';
import toast from 'react-hot-toast';
import { userApi } from '../../api/userApi';
import useAuthStore from '../../store/authStore';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../ui/Button';
import StatusDot from '../ui/StatusDot';

const STATUS_OPTIONS = [
  { value: 'online', label: 'Online' },
  { value: 'idle', label: 'Idle' },
  { value: 'dnd', label: 'Do Not Disturb' },
  { value: 'offline', label: 'Invisible' },
];

export default function EditProfileModal({ isOpen, onClose, onSaved }) {
  const { user, setUser } = useAuthStore();

  const [formData, setFormData] = useState({
    displayName: user?.displayName || '',
    bio: user?.bio || '',
    status: user?.status || 'online',
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError(null);
  };

  const handleStatusChange = (status) => {
    setFormData({ ...formData, status });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);

    try {
      const updated = await userApi.updateMe(formData);

      // Merge updated fields into existing user object (preserves email, id, etc.)
      setUser({
        ...user,
        displayName: updated.displayName,
        bio: updated.bio,
        status: updated.status,
        friendCount: updated.friendCount ?? user?.friendCount ?? 0,
        postCount: updated.postCount ?? user?.postCount ?? 0,
      });

      toast.success('Profile updated! 🔥');

      if (onSaved) onSaved(updated);
      onClose();
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.errors?.[Object.keys(err.response?.data?.errors || {})[0]]?.[0] ||
        'Failed to update profile';
      setError(message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Profile">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label="Display Name"
          id="displayName"
          value={formData.displayName}
          onChange={handleChange}
          placeholder={user?.username}
          maxLength={100}
        />

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="bio"
            className="text-xs font-bold uppercase text-discord-text-secondary tracking-wide"
          >
            Bio
          </label>
          <textarea
            id="bio"
            name="bio"
            value={formData.bio}
            onChange={handleChange}
            placeholder="Tell the community about yourself..."
            maxLength={500}
            rows={4}
            className="
              bg-discord-bg-input text-discord-text-primary placeholder-discord-text-muted
              px-3 py-2.5 rounded border border-transparent
              focus:outline-none focus:ring-2 focus:ring-discord-primary
              transition-colors duration-150
              resize-none
            "
          />
          <span className="text-xs text-discord-text-muted text-right">
            {formData.bio.length}/500
          </span>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-xs font-bold uppercase text-discord-text-secondary tracking-wide">
            Status
          </label>
          <div className="flex flex-col gap-1">
            {STATUS_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => handleStatusChange(option.value)}
                className={`
                  flex items-center gap-3 px-3 py-2 rounded
                  transition-colors duration-150 text-left
                  ${formData.status === option.value
                    ? 'bg-discord-primary text-white'
                    : 'bg-discord-bg-input hover:bg-discord-bg-hover text-discord-text-primary'}
                `}
              >
                <StatusDot status={option.value} />
                <span className="text-sm font-medium">{option.label}</span>
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="text-sm text-discord-red bg-red-950/30 border border-discord-red/30 rounded p-2">
            {error}
          </div>
        )}

        <div className="flex gap-2 justify-end mt-2">
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button type="submit" loading={isSaving}>
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
}