/**
 * Uploads a file (or Blob) to Cloudinary using the unsigned preset.
 * Returns the secure URL of the uploaded image.
 *
 * @param {File|Blob} file - the image to upload
 * @param {(progress: number) => void} [onProgress] - optional progress callback (0-100)
 * @returns {Promise<string>} the secure_url from Cloudinary
 */
export async function uploadToCloudinary(file, onProgress) {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    throw new Error('Cloudinary is not configured. Check your .env file.');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', uploadPreset);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`);

    if (onProgress) {
      xhr.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable) {
          const percent = Math.round((event.loaded / event.total) * 100);
          onProgress(percent);
        }
      });
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText);
          resolve(data.secure_url);
        } catch {
          reject(new Error('Invalid response from Cloudinary'));
        }
      } else {
        let message = 'Upload failed';
        try {
          const errorData = JSON.parse(xhr.responseText);
          message = errorData.error?.message || message;
        } catch {}
        reject(new Error(message));
      }
    };

    xhr.onerror = () => reject(new Error('Upload failed: network error'));

    xhr.send(formData);
  });
}

/**
 * Build a Cloudinary URL with on-the-fly transformations for display.
 * @param {string} url - the original secure_url from Cloudinary
 * @param {object} options - { width, height, quality }
 */
export function cloudinaryUrl(url, { width, height, crop = 'fill', quality = 'auto' } = {}) {
  if (!url || !url.includes('cloudinary.com')) return url;

  const transforms = [];
  if (width) transforms.push(`w_${width}`);
  if (height) transforms.push(`h_${height}`);
  if (crop && (width || height)) transforms.push(`c_${crop}`);
  if (quality) transforms.push(`q_${quality}`);
  transforms.push('f_auto');

  return url.replace('/upload/', `/upload/${transforms.join(',')}/`);
}