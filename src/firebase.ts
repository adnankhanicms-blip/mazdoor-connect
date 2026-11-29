import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import { getDownloadURL, getStorage, ref, uploadBytes } from 'firebase/storage';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const BOOTSTRAP_ADMIN_EMAIL = 'adnankhan.icms@gmail.com';

// Synchronized constants from firebase-blueprint.json
export const FIREBASE_CONSTANTS = {
  PHONE_REGEX: /^(\+92|0)?3[0-9]{9}$/,
  ID_REGEX: /^[a-zA-Z0-9_-]+$/,
  MAX_NAME_LEN: 80,
  MAX_TITLE_LEN: 120,
  MAX_DESC_LEN: 1500,
  MAX_BIO_LEN: 500,
  MAX_COMMENT_LEN: 600,
  MAX_MSG_LEN: 1000,
  MAX_PHOTO_DATA_LEN: 120000,
  MIN_WAGE_PKR: 200,
  MAX_WAGE_PKR: 100000,
};

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

function compressImageToDataUrl(file: File, maxDim = 360, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;
        if (width > height && width > maxDim) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else if (height > maxDim) {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas not supported'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export async function uploadProfilePhoto(uid: string, file: File): Promise<string> {
  const compressedDataUrl = await compressImageToDataUrl(file, 360, 0.72);
  try {
    const res = await fetch(compressedDataUrl);
    const blob = await res.blob();
    const storageRef = ref(storage, `profilePhotos/${uid}_${Date.now()}.jpg`);
    const uploadPromise = uploadBytes(storageRef, blob, { contentType: 'image/jpeg' }).then(
      (snap) => getDownloadURL(snap.ref)
    );
    const timeoutPromise = new Promise<string>((_, reject) =>
      setTimeout(() => reject(new Error('Storage timeout')), 4500)
    );
    return await Promise.race([uploadPromise, timeoutPromise]);
  } catch {
    if (compressedDataUrl.length <= FIREBASE_CONSTANTS.MAX_PHOTO_DATA_LEN) {
      return compressedDataUrl;
    }
    return await compressImageToDataUrl(file, 240, 0.55);
  }
}
