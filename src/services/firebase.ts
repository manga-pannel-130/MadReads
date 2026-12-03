import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as fbSignOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  setDoc,
  getDocFromServer,
  onSnapshot,
  query,
  orderBy,
  updateDoc,
  deleteDoc,
  arrayUnion,
  arrayRemove,
  increment,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { CommunityPost } from '../types';

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export { signInWithPopup, fbSignOut, onAuthStateChanged };
export type { FirebaseUser };

export const OFFICIAL_ADMIN_EMAILS = [
  'vmadlabs@gmail.com',
  'vishalmadhav.s@gmail.com',
];

export const isOfficialAdminEmail = (email?: string | null): boolean => {
  if (!email) return false;
  return OFFICIAL_ADMIN_EMAILS.includes(email.trim().toLowerCase());
};

export interface PublicReaderProfile {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  photoUrl?: string;
  isOfficialAdmin?: boolean;
  readingInterests: string[];
  currentStreak: number;
  updatedAt?: string;
}

// Error logging helper conforming to FirestoreErrorInfo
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
        auth.currentUser?.providerData?.map((p) => ({
          providerId: p.providerId,
          email: p.email,
        })) || [],
    },
    operationType,
    path,
  };
  const serialized = JSON.stringify(errInfo);
  console.error('Firestore Error: ', serialized);
  throw new Error(serialized);
}

// Test connection on boot
export async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firebase client is offline or initializing.');
    }
  }
}

// Subscribe to real-time community posts
export function subscribeCommunityPosts(
  onUpdate: (posts: CommunityPost[]) => void,
  onError?: (err: any) => void
) {
  const postsCollection = collection(db, 'community_posts');
  const q = query(postsCollection, orderBy('createdAt', 'desc'));

  return onSnapshot(
    q,
    (snapshot) => {
      const posts: CommunityPost[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        const post: CommunityPost = {
          id: docSnap.id,
          authorId: data.authorId || '',
          authorName: data.authorName || 'MadReads Member',
          authorHandle: data.authorHandle || '@reader',
          authorAvatar: data.authorAvatar || '🐛',
          authorPhotoUrl: data.authorPhotoUrl || undefined,
          isOfficialAdmin: Boolean(data.isOfficialAdmin),
          type: data.type || 'recommendation',
          content: data.content || '',
          bookAttached: data.bookAttached,
          pagesLogged: data.pagesLogged,
          likesCount: typeof data.likesCount === 'number' ? data.likesCount : (data.likedBy?.length || 0),
          likedBy: Array.isArray(data.likedBy) ? data.likedBy : [],
          isLiked: Array.isArray(data.likedBy) && auth.currentUser
            ? data.likedBy.includes(auth.currentUser.uid)
            : false,
          comments: Array.isArray(data.comments) ? data.comments : [],
          commentsCount: typeof data.commentsCount === 'number' ? data.commentsCount : (Array.isArray(data.comments) ? data.comments.length : 0),
          timestamp: data.timestampFormatted || 'Just now',
          createdAt: data.createdAt,
        };
        posts.push(post);
      });
      onUpdate(posts);
    },
    (error) => {
      console.error('Firestore community_posts subscription error:', error);
      if (onError) onError(error);
    }
  );
}

// Subscribe to real public readers for Community Search & Following
export function subscribePublicReaders(
  onUpdate: (readers: PublicReaderProfile[]) => void,
  onError?: (err: any) => void
) {
  const readersCol = collection(db, 'public_readers');
  return onSnapshot(
    readersCol,
    (snapshot) => {
      const readers: PublicReaderProfile[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        readers.push({
          id: data.id || docSnap.id,
          name: data.name || 'Reader',
          handle: data.handle || '@reader',
          avatar: data.avatar || '🐛',
          photoUrl: data.photoUrl || undefined,
          isOfficialAdmin: Boolean(data.isOfficialAdmin),
          readingInterests: Array.isArray(data.readingInterests) ? data.readingInterests : [],
          currentStreak: typeof data.currentStreak === 'number' ? data.currentStreak : 0,
          updatedAt: data.updatedAt,
        });
      });
      onUpdate(readers);
    },
    (error) => {
      console.error('Firestore public_readers subscription error:', error);
      if (onError) onError(error);
    }
  );
}

// Sync signed-in user's public profile (non-PII)
export async function upsertPublicReaderProfile(profile: PublicReaderProfile) {
  if (!auth.currentUser || auth.currentUser.uid !== profile.id) return;
  const path = `public_readers/${profile.id}`;
  try {
    const payload: Record<string, any> = {
      id: profile.id,
      name: (profile.name || 'Reader').slice(0, 80),
      handle: (profile.handle || '@reader').slice(0, 50),
      avatar: (profile.avatar || '🐛').slice(0, 20),
      isOfficialAdmin: Boolean(profile.isOfficialAdmin && isOfficialAdminEmail(auth.currentUser.email)),
      readingInterests: (profile.readingInterests || []).slice(0, 20),
      currentStreak: Number(profile.currentStreak) || 0,
      updatedAt: new Date().toISOString(),
    };
    if (profile.photoUrl && profile.photoUrl.length <= 200000) {
      payload.photoUrl = profile.photoUrl;
    }
    await setDoc(doc(db, 'public_readers', profile.id), payload, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Create a real community post (strictly conforming to blueprint & Firestore rules)
export async function createCommunityPost(postData: {
  authorId: string;
  authorName: string;
  authorHandle: string;
  authorAvatar: string;
  authorPhotoUrl?: string;
  isOfficialAdmin: boolean;
  type: 'recommendation' | 'progress' | 'review' | 'readathon_finish';
  content: string;
  bookAttached?: any;
  pagesLogged?: number;
}) {
  try {
    const postCol = collection(db, 'community_posts');
    const payload: Record<string, any> = {
      authorId: auth.currentUser?.uid || postData.authorId,
      authorName: (postData.authorName || 'Reader').slice(0, 80),
      authorHandle: (postData.authorHandle || '@reader').slice(0, 50),
      authorAvatar: (postData.authorAvatar || '🐛').slice(0, 20),
      isOfficialAdmin: Boolean(postData.isOfficialAdmin && isOfficialAdminEmail(auth.currentUser?.email)),
      type: postData.type,
      content: postData.content.slice(0, 3000),
      likesCount: 0,
      likedBy: [],
      comments: [],
      commentsCount: 0,
      timestampFormatted: 'Just now',
      createdAt: new Date().toISOString(),
    };
    if (postData.authorPhotoUrl && postData.authorPhotoUrl.length <= 200000) {
      payload.authorPhotoUrl = postData.authorPhotoUrl;
    }
    if (postData.bookAttached !== undefined) {
      payload.bookAttached = postData.bookAttached;
    }
    if (typeof postData.pagesLogged === 'number') {
      payload.pagesLogged = postData.pagesLogged;
    }
    const docRef = await addDoc(postCol, payload);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'community_posts');
  }
}

// Toggle like on a community post
export async function toggleLikePost(postId: string, userId: string, currentlyLiked: boolean) {
  const path = `community_posts/${postId}`;
  try {
    const postRef = doc(db, 'community_posts', postId);
    if (currentlyLiked) {
      await updateDoc(postRef, {
        likedBy: arrayRemove(userId),
        likesCount: increment(-1),
      });
    } else {
      await updateDoc(postRef, {
        likedBy: arrayUnion(userId),
        likesCount: increment(1),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// Add comment to a community post
export async function addCommentToPost(
  postId: string,
  comment: {
    id: string;
    authorId: string;
    authorName: string;
    isOfficialAdmin: boolean;
    text: string;
    timestamp: string;
  }
) {
  const path = `community_posts/${postId}`;
  try {
    const postRef = doc(db, 'community_posts', postId);
    await updateDoc(postRef, {
      comments: arrayUnion(comment),
      commentsCount: increment(1),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// Delete post (author or official admin)
export async function deleteCommunityPost(postId: string) {
  const path = `community_posts/${postId}`;
  try {
    const postRef = doc(db, 'community_posts', postId);
    await deleteDoc(postRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
