/**
 * Upload limits shared by the client (to warn before sending) and the server
 * (to enforce). Kept free of `server-only` so client components can import it.
 *
 * Next.js caps Server Action request bodies separately — see
 * `experimental.serverActions.bodySizeLimit` in next.config.ts, which must stay
 * a little above MAX_IMAGE_UPLOAD_BYTES to leave room for multipart overhead.
 */
export const MAX_IMAGE_UPLOAD_MB = 5;
export const MAX_IMAGE_UPLOAD_BYTES = MAX_IMAGE_UPLOAD_MB * 1024 * 1024;

/** Returns a warning message when the file is too big to upload, else null. */
export function getImageSizeWarning(file: File): string | null {
  if (file.size <= MAX_IMAGE_UPLOAD_BYTES) return null;
  const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
  return `"${file.name}" is ${sizeMb}MB — images must be ${MAX_IMAGE_UPLOAD_MB}MB or smaller. Compress or resize it and try again.`;
}
