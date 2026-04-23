import { useCallback, useState } from 'react';
import Cropper from 'react-easy-crop';
import { ZoomIn, ZoomOut } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import getCroppedImageBlob from '../../utils/cropImage';
import { uploadToCloudinary } from '../../api/cloudinary';

/**
 * Modal for picking an image file, cropping it to a shape, and uploading to Cloudinary.
 *
 * Props:
 * - isOpen, onClose
 * - title - modal title ("Update Avatar" / "Update Banner")
 * - aspect - crop aspect ratio (1 for square avatar, 3 for banner)
 * - cropShape - 'round' or 'rect'
 * - onUploaded(url) - callback with the Cloudinary secure URL
 */
export default function AvatarCropModal({
  isOpen,
  onClose,
  title = 'Update Image',
  aspect = 1,
  cropShape = 'round',
  onUploaded,
}) {
  const [imageSrc, setImageSrc] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const onCropComplete = useCallback((_croppedArea, pixels) => {
    setCroppedAreaPixels(pixels);
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please choose an image file.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error('Image must be smaller than 10MB.');
      return;
    }

    const reader = new FileReader();
    reader.addEventListener('load', () => setImageSrc(reader.result));
    reader.readAsDataURL(file);
  };

  const handleCancel = () => {
    if (uploading) return;
    setImageSrc(null);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
    setProgress(0);
    onClose();
  };

  const handleSave = async () => {
    if (!imageSrc || !croppedAreaPixels) return;

    setUploading(true);
    setProgress(0);

    try {
      const blob = await getCroppedImageBlob(imageSrc, croppedAreaPixels);

      const url = await uploadToCloudinary(blob, (pct) => setProgress(pct));

      onUploaded(url);

      setImageSrc(null);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setCroppedAreaPixels(null);
      setProgress(0);

      onClose();
    } catch (err) {
      toast.error(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleCancel} title={title} maxWidth="max-w-xl">
      {!imageSrc ? (
        <div>
          <label
            htmlFor="image-upload-input"
            className="
              flex flex-col items-center justify-center
              w-full h-56 border-2 border-dashed border-discord-border rounded-lg
              cursor-pointer hover:border-discord-primary hover:bg-discord-bg-hover
              transition-colors
            "
          >
            <div className="text-discord-text-muted text-4xl mb-2">📷</div>
            <div className="text-sm font-semibold text-discord-text-primary mb-1">
              Click to choose an image
            </div>
            <div className="text-xs text-discord-text-muted">
              JPG, PNG, or WebP · Max 10MB
            </div>
          </label>
          <input
            id="image-upload-input"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="relative w-full h-64 bg-discord-bg-darkest rounded overflow-hidden">
            <Cropper
              image={imageSrc}
              crop={crop}
              zoom={zoom}
              aspect={aspect}
              cropShape={cropShape}
              showGrid={false}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={onCropComplete}
            />
          </div>

          <div className="flex items-center gap-3">
            <ZoomOut className="w-4 h-4 text-discord-text-muted flex-shrink-0" />
            <input
              type="range"
              min="1"
              max="3"
              step="0.05"
              value={zoom}
              onChange={(e) => setZoom(parseFloat(e.target.value))}
              disabled={uploading}
              className="flex-1 accent-discord-primary"
            />
            <ZoomIn className="w-4 h-4 text-discord-text-muted flex-shrink-0" />
          </div>

          {uploading && (
            <div>
              <div className="flex items-center justify-between text-xs text-discord-text-muted mb-1">
                <span>Uploading...</span>
                <span>{progress}%</span>
              </div>
              <div className="h-1.5 bg-discord-bg-darkest rounded-full overflow-hidden">
                <div
                  className="h-full bg-discord-primary transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              onClick={() => setImageSrc(null)}
              disabled={uploading}
            >
              Choose different
            </Button>
            <Button onClick={handleSave} loading={uploading}>
              Save
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}