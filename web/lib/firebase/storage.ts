import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from './client';

export interface UploadResult {
  downloadUrl: string;
  storagePath: string;
}

/**
 * Upload an issue report image to Firebase Storage
 */
export async function uploadComplaintImage(
  userId: string,
  file: File
): Promise<UploadResult> {
  const timestamp = Date.now();
  const fileExtension = file.name.split('.').pop() || 'jpg';
  // Use a clean and organized folder hierarchy
  const storagePath = `complaints/${userId}/${timestamp}.${fileExtension}`;
  const storageRef = ref(storage, storagePath);

  const metadata = {
    contentType: file.type || 'image/jpeg',
    customMetadata: {
      uploadedBy: userId,
      uploadedAt: new Date().toISOString(),
    },
  };

  const snapshot = await uploadBytes(storageRef, file, metadata);
  const downloadUrl = await getDownloadURL(snapshot.ref);

  return {
    downloadUrl,
    storagePath,
  };
}

/**
 * Upload resolution proof images (before/after comparison)
 */
export async function uploadResolutionProof(
  complaintId: string,
  file: File
): Promise<UploadResult> {
  const fileExtension = file.name.split('.').pop() || 'jpg';
  const storagePath = `resolutions/${complaintId}/proof_${Date.now()}.${fileExtension}`;
  const storageRef = ref(storage, storagePath);

  const metadata = {
    contentType: file.type || 'image/jpeg',
    customMetadata: {
      complaintId,
      uploadedAt: new Date().toISOString(),
    },
  };

  const snapshot = await uploadBytes(storageRef, file, metadata);
  const downloadUrl = await getDownloadURL(snapshot.ref);

  return {
    downloadUrl,
    storagePath,
  };
}
