import { useRef, useState } from 'react';
import { Image as ImageIcon, X, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuthStore from '../../store/authStore';
import usePostStore from '../../store/postStore';
import { postApi } from '../../api/postApi';
import { uploadToCloudinary, cloudinaryUrl } from '../../api/cloudinary';
import Avatar from '../ui/Avatar';

const MAX_LENGTH = 2000;

export default function PostComposer() {
  const { user } = useAuthStore();
  const { addPost } = usePostStore();

  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleTextareaChange = (e) => {
    setContent(e.target.value);
    // Auto-grow
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 300)}px`;
  };

  const handlePickImage = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = ''; // reset so same file can be re-picked

    if (!file.type.startsWith('image/')) {
      toast.error('Please pick an image file.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Image must be smaller than 10MB.');
      return;
    }

    setUploadingImage(true);
    setUploadProgress(0);

    try {
      const url = await uploadToCloudinary(file, (pct) => setUploadProgress(pct));
      setImageUrl(url);
      toast.success('Image uploaded');
    } catch (err) {
      toast.error(err.message || 'Upload failed');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleRemoveImage = () => {
    setImageUrl(null);
  };

  const handleSubmit = async () => {
    const trimmed = content.trim();
    if (!trimmed) {
      toast.error('Write something first!');
      return;
    }
    if (trimmed.length > MAX_LENGTH) {
      toast.error(`Post is too long (${trimmed.length}/${MAX_LENGTH}).`);
      return;
    }

    setSubmitting(true);
    try {
      const newPost = await postApi.create({ content: trimmed, imageUrl });
      addPost(newPost);
      toast.success('Posted! 🔥');

      setContent('');
      setImageUrl(null);
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post');
    } finally {
      setSubmitting(false);
    }
  };

  const charCount = content.length;
  const nearLimit = charCount > MAX_LENGTH * 0.9;
  const overLimit = charCount > MAX_LENGTH;
  const canSubmit = content.trim().length > 0 && !overLimit && !submitting && !uploadingImage;

  return (
    <div className="border-b border-discord-border">
      <div className="px-6 py-5">
        <div className="flex gap-3">
          <Avatar
            username={user?.username}
            displayName={user?.displayName}
            status={user?.status}
            avatarUrl={user?.avatarUrl}
            size="md"
            showStatus={false}
          />
          <div className="flex-1 flex flex-col gap-3 min-w-0">
            <textarea
              ref={textareaRef}
              value={content}
              onChange={handleTextareaChange}
              placeholder={`What's on your mind, ${user?.displayName || user?.username}?`}
              rows={1}
              className="
                w-full bg-transparent resize-none outline-none
                text-discord-text-primary placeholder-discord-text-muted
                text-lg leading-relaxed
              "
              style={{ minHeight: '40px' }}
            />

            {imageUrl && (
              <div className="relative inline-block">
                <img
                  src={cloudinaryUrl(imageUrl, { width: 600 })}
                  alt="Attached"
                  className="max-w-full max-h-80 rounded-lg border border-discord-border object-contain bg-discord-bg-darkest"
                />
                <button
                  onClick={handleRemoveImage}
                  className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-black/80 rounded-full text-white transition-colors"
                  aria-label="Remove image"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {uploadingImage && (
              <div>
                <div className="flex items-center justify-between text-xs text-discord-text-muted mb-1">
                  <span>Uploading image...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="h-1.5 bg-discord-bg-darkest rounded-full overflow-hidden">
                  <div
                    className="h-full bg-discord-primary transition-all"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1 text-discord-text-muted">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  onClick={handlePickImage}
                  disabled={uploadingImage || !!imageUrl}
                  className="
                    p-2 rounded-full hover:bg-discord-bg-hover text-discord-primary
                    transition-colors disabled:opacity-40 disabled:cursor-not-allowed
                  "
                  aria-label="Add image"
                  title={imageUrl ? 'Remove current image first' : 'Add image'}
                >
                  <ImageIcon className="w-5 h-5" />
                </button>
              </div>

              <div className="flex items-center gap-3">
                {charCount > 0 && (
                  <span
                    className={`text-xs ${
                      overLimit
                        ? 'text-discord-red font-bold'
                        : nearLimit
                        ? 'text-discord-yellow'
                        : 'text-discord-text-muted'
                    }`}
                  >
                    {charCount}/{MAX_LENGTH}
                  </span>
                )}
                <button
                  onClick={handleSubmit}
                  disabled={!canSubmit}
                  className={`
                    px-5 py-1.5 rounded-full text-sm font-bold
                    transition-colors flex items-center gap-2
                    ${canSubmit
                      ? 'bg-discord-primary hover:bg-indigo-500 text-white'
                      : 'bg-discord-primary/40 text-white/60 cursor-not-allowed'}
                  `}
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Post
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}