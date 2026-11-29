import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  FIREBASE_CONSTANTS,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import { DEFAULT_LABOUR_CATEGORIES } from '../data/categories';
import { getCityCoords } from '../data/pakistanLocations';
import {
  AppNotification,
  ApplicationStatus,
  AvailabilityStatus,
  JobApplication,
  JobPosting,
  JobStatus,
  LabourCategory,
  LanguageCode,
  UserProfile,
  UserRole,
  WorkerProfile,
} from '../types';

export function normalizePakistaniPhone(raw: string): string {
  const digits = raw.replace(/[\s\-()]/g, '');
  if (digits.startsWith('+923') && digits.length === 13) {
    return '0' + digits.slice(3);
  }
  if (digits.startsWith('923') && digits.length === 12) {
    return '0' + digits.slice(2);
  }
  return digits;
}

export function isValidPakistaniPhone(raw: string): boolean {
  const normalized = normalizePakistaniPhone(raw);
  return FIREBASE_CONSTANTS.PHONE_REGEX.test(normalized);
}

export function formatWhatsAppLink(phone: string, prefillText?: string): string {
  const normalized = normalizePakistaniPhone(phone);
  const intl = normalized.startsWith('0') ? '92' + normalized.slice(1) : normalized.replace('+', '');
  const base = `https://wa.me/${intl}`;
  return prefillText ? `${base}?text=${encodeURIComponent(prefillText)}` : base;
}

export function getConversationId(uid1: string, uid2: string): string {
  return uid1 < uid2 ? `${uid1}_${uid2}` : `${uid2}_${uid1}`;
}

function clampStr(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

export async function checkPhoneAvailability(rawPhone: string, currentUid: string): Promise<{ available: boolean; ownerUid?: string }> {
  const normalized = normalizePakistaniPhone(rawPhone);
  const path = `phoneRegistry/${normalized}`;
  try {
    const snap = await getDoc(doc(db, 'phoneRegistry', normalized));
    if (!snap.exists()) return { available: true };
    const data = snap.data();
    return { available: data.uid === currentUid, ownerUid: data.uid };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function registerUserAccount(params: {
  uid: string;
  fullName: string;
  phone: string;
  email?: string;
  role: UserRole;
  province: string;
  district: string;
  city: string;
  area: string;
  photoUrl?: string;
  preferredLang?: LanguageCode;
}): Promise<UserProfile> {
  const normalizedPhone = normalizePakistaniPhone(params.phone);
  if (!isValidPakistaniPhone(normalizedPhone)) {
    throw new Error('Please enter a valid Pakistani mobile number (e.g. 03001234567).');
  }

  const avail = await checkPhoneAvailability(normalizedPhone, params.uid);
  if (!avail.available) {
    throw new Error('This mobile number is already registered to another Mazdoor Connect account. One mobile number can only have one account.');
  }

  const assignedRole: UserRole =
    params.email && params.email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase()
      ? 'admin'
      : params.role === 'worker'
        ? 'worker'
        : 'employer';

  const userPayload: Record<string, any> = {
    uid: params.uid,
    fullName: clampStr(params.fullName, FIREBASE_CONSTANTS.MAX_NAME_LEN),
    phone: normalizedPhone,
    role: assignedRole,
    province: clampStr(params.province || 'Khyber Pakhtunkhwa', 60),
    district: clampStr(params.district || params.city, 60),
    city: clampStr(params.city, 60),
    area: clampStr(params.area || '', 100),
    isBlocked: false,
    preferredLang: params.preferredLang || 'en',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (params.email) userPayload.email = clampStr(params.email, 120);
  if (params.photoUrl) userPayload.photoUrl = params.photoUrl.slice(0, FIREBASE_CONSTANTS.MAX_PHOTO_DATA_LEN);

  try {
    const batch = writeBatch(db);
    const phoneRef = doc(db, 'phoneRegistry', normalizedPhone);
    const existingPhone = await getDoc(phoneRef);
    if (!existingPhone.exists()) {
      batch.set(phoneRef, {
        uid: params.uid,
        phone: normalizedPhone,
        createdAt: serverTimestamp(),
      });
    }

    const userRef = doc(db, 'users', params.uid);
    batch.set(userRef, userPayload);

    const contactCollection = assignedRole === 'worker' ? 'workerContacts' : 'employerContacts';
    batch.set(doc(db, contactCollection, params.uid), {
      uid: params.uid,
      phone: normalizedPhone,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
    const createdSnap = await getDoc(userRef);
    return createdSnap.data() as UserProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${params.uid}`);
  }
}

export async function updateUserProfileFields(
  uid: string,
  updates: Partial<Pick<UserProfile, 'fullName' | 'province' | 'district' | 'city' | 'area' | 'photoUrl' | 'preferredLang' | 'role'>>
): Promise<void> {
  const payload: Record<string, any> = { updatedAt: serverTimestamp() };
  if (updates.fullName !== undefined) payload.fullName = clampStr(updates.fullName, 80);
  if (updates.province !== undefined) payload.province = clampStr(updates.province, 60);
  if (updates.district !== undefined) payload.district = clampStr(updates.district, 60);
  if (updates.city !== undefined) payload.city = clampStr(updates.city, 60);
  if (updates.area !== undefined) payload.area = clampStr(updates.area, 100);
  if (updates.photoUrl !== undefined) payload.photoUrl = updates.photoUrl.slice(0, FIREBASE_CONSTANTS.MAX_PHOTO_DATA_LEN);
  if (updates.preferredLang !== undefined) payload.preferredLang = updates.preferredLang;
  if (updates.role !== undefined && (updates.role === 'employer' || updates.role === 'worker')) {
    payload.role = updates.role;
  }

  try {
    await updateDoc(doc(db, 'users', uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function saveWorkerProfile(params: {
  uid: string;
  fullName: string;
  age?: number;
  phone: string;
  province: string;
  district: string;
  city: string;
  area: string;
  lat?: number;
  lng?: number;
  categories: string[];
  skills: string[];
  experienceYears: number;
  dailyWagePKR: number;
  availability: AvailabilityStatus;
  bio?: string;
  photoUrl?: string;
  isAdminUser?: boolean;
}): Promise<void> {
  const normalizedPhone = normalizePakistaniPhone(params.phone);
  const coords =
    params.lat !== undefined && params.lng !== undefined
      ? { lat: params.lat, lng: params.lng }
      : getCityCoords(params.city);

  const workerRef = doc(db, 'workers', params.uid);
  const existing = await getDoc(workerRef);

  const categories = params.categories.slice(0, 5).map((c) => clampStr(c, 80)).filter(Boolean);
  if (categories.length === 0) {
    throw new Error('Please select at least one labour category.');
  }

  const skills = params.skills.slice(0, 12).map((s) => clampStr(s, 60)).filter(Boolean);
  const wage = Math.min(Math.max(Math.round(params.dailyWagePKR), FIREBASE_CONSTANTS.MIN_WAGE_PKR), FIREBASE_CONSTANTS.MAX_WAGE_PKR);
  const exp = Math.min(Math.max(Math.round(params.experienceYears), 0), 70);

  try {
    const batch = writeBatch(db);
    if (!existing.exists()) {
      const payload: Record<string, any> = {
        uid: params.uid,
        fullName: clampStr(params.fullName, 80),
        province: clampStr(params.province, 60),
        district: clampStr(params.district, 60),
        city: clampStr(params.city, 60),
        area: clampStr(params.area, 100),
        categories,
        skills,
        experienceYears: exp,
        dailyWagePKR: wage,
        availability: params.availability,
        isApproved: params.isAdminUser ? true : false,
        isBlocked: false,
        ratingAvg: 0,
        ratingCount: 0,
        completedJobsCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (params.age && params.age >= 16 && params.age <= 90) payload.age = Math.round(params.age);
      if (coords) {
        payload.lat = coords.lat;
        payload.lng = coords.lng;
      }
      if (params.bio) payload.bio = clampStr(params.bio, 500);
      if (params.photoUrl) payload.photoUrl = params.photoUrl.slice(0, FIREBASE_CONSTANTS.MAX_PHOTO_DATA_LEN);
      batch.set(workerRef, payload);
    } else {
      const updatePayload: Record<string, any> = {
        fullName: clampStr(params.fullName, 80),
        province: clampStr(params.province, 60),
        district: clampStr(params.district, 60),
        city: clampStr(params.city, 60),
        area: clampStr(params.area, 100),
        categories,
        skills,
        experienceYears: exp,
        dailyWagePKR: wage,
        availability: params.availability,
        updatedAt: serverTimestamp(),
      };
      if (params.age && params.age >= 16 && params.age <= 90) updatePayload.age = Math.round(params.age);
      if (coords) {
        updatePayload.lat = coords.lat;
        updatePayload.lng = coords.lng;
      }
      if (params.bio !== undefined) updatePayload.bio = clampStr(params.bio, 500);
      if (params.photoUrl !== undefined) updatePayload.photoUrl = params.photoUrl.slice(0, FIREBASE_CONSTANTS.MAX_PHOTO_DATA_LEN);
      batch.update(workerRef, updatePayload);
    }

    if (isValidPakistaniPhone(normalizedPhone)) {
      batch.set(doc(db, 'workerContacts', params.uid), {
        uid: params.uid,
        phone: normalizedPhone,
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `workers/${params.uid}`);
  }
}

export async function toggleWorkerAvailability(uid: string, availability: AvailabilityStatus): Promise<void> {
  try {
    await updateDoc(doc(db, 'workers', uid), {
      availability,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `workers/${uid}`);
  }
}

export async function fetchContactPhone(role: 'worker' | 'employer', uid: string): Promise<string | null> {
  const col = role === 'worker' ? 'workerContacts' : 'employerContacts';
  try {
    const snap = await getDoc(doc(db, col, uid));
    if (snap.exists()) return snap.data().phone as string;
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `${col}/${uid}`);
  }
}

export async function createJobPosting(params: {
  employerId: string;
  employerName: string;
  employerPhone?: string;
  title: string;
  category: string;
  description: string;
  province: string;
  district: string;
  city: string;
  area: string;
  lat?: number;
  lng?: number;
  requiredWorkers: number;
  workingHours: string;
  dailyWagePKR: number;
}): Promise<string> {
  const jobId = `job_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const coords =
    params.lat !== undefined && params.lng !== undefined
      ? { lat: params.lat, lng: params.lng }
      : getCityCoords(params.city);

  const payload: Record<string, any> = {
    employerId: params.employerId,
    employerName: clampStr(params.employerName, 80),
    title: clampStr(params.title, 120),
    category: clampStr(params.category, 80),
    description: clampStr(params.description, 1500),
    province: clampStr(params.province, 60),
    district: clampStr(params.district, 60),
    city: clampStr(params.city, 60),
    area: clampStr(params.area, 100),
    requiredWorkers: Math.min(Math.max(Math.round(params.requiredWorkers), 1), 200),
    hiredCount: 0,
    workingHours: clampStr(params.workingHours, 60),
    dailyWagePKR: Math.min(Math.max(Math.round(params.dailyWagePKR), 200), 100000),
    status: 'open',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (coords) {
    payload.lat = coords.lat;
    payload.lng = coords.lng;
  }

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'jobs', jobId), payload);
    if (params.employerPhone && isValidPakistaniPhone(params.employerPhone)) {
      batch.set(doc(db, 'employerContacts', params.employerId), {
        uid: params.employerId,
        phone: normalizePakistaniPhone(params.employerPhone),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    return jobId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `jobs/${jobId}`);
  }
}

export async function updateJobStatus(jobId: string, status: JobStatus): Promise<void> {
  try {
    await updateDoc(doc(db, 'jobs', jobId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `jobs/${jobId}`);
  }
}

export async function createNotification(params: {
  userId: string;
  senderId: string;
  type: AppNotification['type'];
  title: string;
  body: string;
  linkScreen?: string;
  relatedId?: string;
}): Promise<void> {
  const notifId = `notif_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const payload: Record<string, any> = {
    userId: params.userId,
    senderId: params.senderId,
    type: params.type,
    title: clampStr(params.title, 120),
    body: clampStr(params.body, 300),
    isRead: false,
    createdAt: serverTimestamp(),
  };
  if (params.linkScreen) payload.linkScreen = clampStr(params.linkScreen, 60);
  if (params.relatedId) payload.relatedId = clampStr(params.relatedId, 128);

  try {
    await setDoc(doc(db, 'notifications', notifId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `notifications/${notifId}`);
  }
}

export async function applyForJob(params: {
  job: JobPosting;
  worker: WorkerProfile;
  coverNote?: string;
  proposedWagePKR: number;
}): Promise<void> {
  const appId = `${params.job.id}_${params.worker.uid}`;
  const appRef = doc(db, 'applications', appId);
  try {
    const existing = await getDoc(appRef);
    if (existing.exists()) {
      throw new Error('You have already applied for this job.');
    }

    const payload: Record<string, any> = {
      jobId: params.job.id,
      jobTitle: clampStr(params.job.title, 120),
      workerId: params.worker.uid,
      workerName: clampStr(params.worker.fullName, 80),
      workerCity: clampStr(params.worker.city, 60),
      workerArea: clampStr(params.worker.area, 100),
      workerCategory: clampStr(params.worker.categories[0] || 'Worker', 80),
      workerWagePKR: params.worker.dailyWagePKR,
      employerId: params.job.employerId,
      employerName: clampStr(params.job.employerName, 80),
      proposedWagePKR: Math.min(Math.max(Math.round(params.proposedWagePKR), 200), 100000),
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (params.coverNote && params.coverNote.trim()) {
      payload.coverNote = clampStr(params.coverNote, 500);
    }

    await setDoc(appRef, payload);

    await createNotification({
      userId: params.job.employerId,
      senderId: params.worker.uid,
      type: 'application',
      title: `New Applicant: ${params.worker.fullName}`,
      body: `${params.worker.fullName} applied for "${params.job.title}" at PKR ${payload.proposedWagePKR}/day.`,
      linkScreen: 'job-details',
      relatedId: params.job.id,
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes('already applied')) throw error;
    handleFirestoreError(error, OperationType.CREATE, `applications/${appId}`);
  }
}

export async function directHireWorker(params: {
  employer: UserProfile;
  worker: WorkerProfile;
  existingJob?: JobPosting;
  newJobTitle?: string;
  offeredWagePKR: number;
  workingHours?: string;
}): Promise<string> {
  let jobId = params.existingJob?.id;
  let jobTitle = params.existingJob?.title;

  if (!jobId) {
    jobTitle = params.newJobTitle?.trim() || `Direct Hire: ${params.worker.categories[0] || 'Daily Work'}`;
    jobId = await createJobPosting({
      employerId: params.employer.uid,
      employerName: params.employer.fullName,
      employerPhone: params.employer.phone,
      title: jobTitle,
      category: params.worker.categories[0] || 'Other Skilled and Unskilled Workers',
      description: `Direct daily work hire for ${params.worker.fullName} in ${params.employer.city}.`,
      province: params.employer.province || params.worker.province,
      district: params.employer.district || params.worker.district,
      city: params.employer.city || params.worker.city,
      area: params.employer.area || params.worker.area,
      requiredWorkers: 1,
      workingHours: params.workingHours || '8 hours (9 AM - 5 PM)',
      dailyWagePKR: params.offeredWagePKR,
    });
  }

  const appId = `${jobId}_${params.worker.uid}`;
  const appRef = doc(db, 'applications', appId);
  try {
    const existing = await getDoc(appRef);
    if (existing.exists()) {
      await updateApplicationStatus(existing.data() as JobApplication, 'hired');
      return jobId;
    }

    await setDoc(appRef, {
      jobId,
      jobTitle: clampStr(jobTitle || 'Direct Daily Hire', 120),
      workerId: params.worker.uid,
      workerName: clampStr(params.worker.fullName, 80),
      workerCity: clampStr(params.worker.city, 60),
      workerArea: clampStr(params.worker.area, 100),
      workerCategory: clampStr(params.worker.categories[0] || 'Worker', 80),
      workerWagePKR: params.worker.dailyWagePKR,
      employerId: params.employer.uid,
      employerName: clampStr(params.employer.fullName, 80),
      coverNote: 'Direct hire offer by employer.',
      proposedWagePKR: Math.min(Math.max(Math.round(params.offeredWagePKR), 200), 100000),
      status: 'hired',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await updateDoc(doc(db, 'jobs', jobId), {
      hiredCount: (params.existingJob?.hiredCount || 0) + 1,
      status: 'in_progress',
      updatedAt: serverTimestamp(),
    });

    await createNotification({
      userId: params.worker.uid,
      senderId: params.employer.uid,
      type: 'hired',
      title: `You Were Hired by ${params.employer.fullName}`,
      body: `Hired for "${jobTitle}" at PKR ${params.offeredWagePKR}/day.`,
      linkScreen: 'my-applications',
      relatedId: jobId,
    });

    return jobId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `applications/${appId}`);
  }
}

export async function updateApplicationStatus(
  application: JobApplication,
  newStatus: ApplicationStatus
): Promise<void> {
  try {
    await updateDoc(doc(db, 'applications', application.id), {
      status: newStatus,
      updatedAt: serverTimestamp(),
    });

    if (newStatus === 'hired') {
      const jobSnap = await getDoc(doc(db, 'jobs', application.jobId));
      if (jobSnap.exists()) {
        const jobData = jobSnap.data();
        const nextHired = (jobData.hiredCount || 0) + 1;
        await updateDoc(doc(db, 'jobs', application.jobId), {
          hiredCount: nextHired,
          status: nextHired >= (jobData.requiredWorkers || 1) ? 'in_progress' : jobData.status,
          updatedAt: serverTimestamp(),
        });
      }
      await createNotification({
        userId: application.workerId,
        senderId: application.employerId,
        type: 'hired',
        title: `Application Accepted: ${application.jobTitle}`,
        body: `${application.employerName} hired you for "${application.jobTitle}".`,
        linkScreen: 'my-applications',
        relatedId: application.jobId,
      });
    } else if (newStatus === 'rejected') {
      await createNotification({
        userId: application.workerId,
        senderId: application.employerId,
        type: 'rejected',
        title: `Application Update: ${application.jobTitle}`,
        body: `${application.employerName} selected another worker for "${application.jobTitle}".`,
        linkScreen: 'my-applications',
        relatedId: application.jobId,
      });
    } else if (newStatus === 'completed') {
      const workerRef = doc(db, 'workers', application.workerId);
      const workerSnap = await getDoc(workerRef);
      if (workerSnap.exists()) {
        const w = workerSnap.data();
        await updateDoc(workerRef, {
          completedJobsCount: (w.completedJobsCount || 0) + 1,
          updatedAt: serverTimestamp(),
        });
      }
      await createNotification({
        userId: application.workerId,
        senderId: application.employerId,
        type: 'completed',
        title: `Job Completed: ${application.jobTitle}`,
        body: `${application.employerName} marked "${application.jobTitle}" as completed.`,
        linkScreen: 'my-applications',
        relatedId: application.jobId,
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `applications/${application.id}`);
  }
}

export async function submitWorkerReview(params: {
  jobId: string;
  workerId: string;
  employerId: string;
  employerName: string;
  rating: number;
  comment: string;
}): Promise<void> {
  const reviewId = `${params.jobId}_${params.employerId}_${params.workerId}`;
  try {
    const existing = await getDoc(doc(db, 'reviews', reviewId));
    if (existing.exists()) {
      throw new Error('You have already submitted a review for this worker on this job.');
    }

    const cleanRating = Math.min(Math.max(Math.round(params.rating), 1), 5);
    await setDoc(doc(db, 'reviews', reviewId), {
      jobId: params.jobId,
      workerId: params.workerId,
      employerId: params.employerId,
      employerName: clampStr(params.employerName, 80),
      rating: cleanRating,
      comment: clampStr(params.comment, 600),
      isPublic: true,
      createdAt: serverTimestamp(),
    });

    const workerRef = doc(db, 'workers', params.workerId);
    const workerSnap = await getDoc(workerRef);
    if (workerSnap.exists()) {
      const w = workerSnap.data();
      const prevCount = w.ratingCount || 0;
      const prevAvg = w.ratingAvg || 0;
      const newCount = prevCount + 1;
      const newAvg = Math.round(((prevAvg * prevCount + cleanRating) / newCount) * 10) / 10;
      await updateDoc(workerRef, {
        ratingAvg: newAvg,
        ratingCount: newCount,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    if (error instanceof Error && error.message.includes('already submitted')) throw error;
    handleFirestoreError(error, OperationType.CREATE, `reviews/${reviewId}`);
  }
}

export async function startOrGetConversation(params: {
  currentUid: string;
  currentName: string;
  otherUid: string;
  otherName: string;
}): Promise<string> {
  const convId = getConversationId(params.currentUid, params.otherUid);
  const convRef = doc(db, 'conversations', convId);
  try {
    const snap = await getDoc(convRef);
    if (!snap.exists()) {
      const [partA, partB] =
        params.currentUid < params.otherUid
          ? [params.currentUid, params.otherUid]
          : [params.otherUid, params.currentUid];
      const [nameA, nameB] =
        params.currentUid < params.otherUid
          ? [params.currentName, params.otherName]
          : [params.otherName, params.currentName];

      await setDoc(convRef, {
        participantIds: [partA, partB],
        participantA: partA,
        participantB: partB,
        participantAName: clampStr(nameA, 80),
        participantBName: clampStr(nameB, 80),
        lastMessage: 'Conversation started',
        lastMessageAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return convId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `conversations/${convId}`);
  }
}

export async function sendChatMessage(params: {
  conversationId: string;
  senderId: string;
  senderName: string;
  recipientId: string;
  text: string;
}): Promise<void> {
  const cleanText = clampStr(params.text, 1000);
  if (!cleanText) return;
  const msgId = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  try {
    await setDoc(doc(db, 'conversations', params.conversationId, 'messages', msgId), {
      senderId: params.senderId,
      senderName: clampStr(params.senderName, 80),
      text: cleanText,
      createdAt: serverTimestamp(),
    });

    await updateDoc(doc(db, 'conversations', params.conversationId), {
      lastMessage: cleanText.slice(0, 500),
      lastMessageAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await createNotification({
      userId: params.recipientId,
      senderId: params.senderId,
      type: 'message',
      title: `New Message from ${params.senderName}`,
      body: cleanText.slice(0, 140),
      linkScreen: 'messages',
      relatedId: params.conversationId,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `conversations/${params.conversationId}/messages/${msgId}`);
  }
}

export async function markNotificationRead(notificationId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'notifications', notificationId), { isRead: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `notifications/${notificationId}`);
  }
}

export async function submitUserReport(params: {
  reporterId: string;
  reportedUserId: string;
  reportedUserName: string;
  reason: string;
  details: string;
}): Promise<void> {
  const reportId = `rep_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  try {
    await setDoc(doc(db, 'reports', reportId), {
      reporterId: params.reporterId,
      reportedUserId: params.reportedUserId,
      reportedUserName: clampStr(params.reportedUserName, 80),
      reason: clampStr(params.reason, 100),
      details: clampStr(params.details, 600),
      status: 'open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reports/${reportId}`);
  }
}

export async function blockUser(blockerId: string, blockedUserId: string): Promise<void> {
  const blockId = `${blockerId}_${blockedUserId}`;
  try {
    await setDoc(doc(db, 'blocks', blockId), {
      blockerId,
      blockedUserId,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `blocks/${blockId}`);
  }
}

export async function unblockUser(blockerId: string, blockedUserId: string): Promise<void> {
  const blockId = `${blockerId}_${blockedUserId}`;
  try {
    await deleteDoc(doc(db, 'blocks', blockId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `blocks/${blockId}`);
  }
}

// --- Admin Operations ---

export async function adminApproveWorker(workerId: string, isApproved: boolean, adminUid: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'workers', workerId), {
      isApproved,
      updatedAt: serverTimestamp(),
    });
    await createNotification({
      userId: workerId,
      senderId: adminUid,
      type: 'approval',
      title: isApproved ? 'Worker Profile Approved' : 'Worker Profile Unapproved',
      body: isApproved
        ? 'Your worker profile is now live and visible to local employers across Pakistan.'
        : 'Your worker profile visibility was paused by an administrator.',
      linkScreen: 'worker-dashboard',
      relatedId: workerId,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `workers/${workerId}`);
  }
}

export async function adminSetUserBlocked(targetUid: string, isBlocked: boolean): Promise<void> {
  try {
    const userRef = doc(db, 'users', targetUid);
    const userSnap = await getDoc(userRef);
    if (userSnap.exists()) {
      await updateDoc(userRef, { isBlocked, updatedAt: serverTimestamp() });
    }
    const workerRef = doc(db, 'workers', targetUid);
    const workerSnap = await getDoc(workerRef);
    if (workerSnap.exists()) {
      await updateDoc(workerRef, { isBlocked, updatedAt: serverTimestamp() });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${targetUid}`);
  }
}

export async function adminResolveReport(reportId: string, status: 'resolved' | 'dismissed'): Promise<void> {
  try {
    await updateDoc(doc(db, 'reports', reportId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reports/${reportId}`);
  }
}

export async function adminUpsertCategory(cat: Omit<LabourCategory, 'createdAt'>): Promise<void> {
  const catRef = doc(db, 'categories', cat.slug);
  try {
    const snap = await getDoc(catRef);
    if (!snap.exists()) {
      await setDoc(catRef, {
        slug: cat.slug,
        name: clampStr(cat.name, 80),
        nameUr: clampStr(cat.nameUr, 100),
        namePs: clampStr(cat.namePs, 100),
        isActive: cat.isActive,
        sortOrder: cat.sortOrder,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(catRef, {
        name: clampStr(cat.name, 80),
        nameUr: clampStr(cat.nameUr, 100),
        namePs: clampStr(cat.namePs, 100),
        isActive: cat.isActive,
        sortOrder: cat.sortOrder,
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `categories/${cat.slug}`);
  }
}

export async function adminDeleteCategory(slug: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'categories', slug));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `categories/${slug}`);
  }
}

export async function ensureDefaultCategoriesInFirestore(): Promise<void> {
  try {
    const snap = await getDocs(query(collection(db, 'categories'), where('isActive', '==', true)));
    if (snap.empty) {
      const batch = writeBatch(db);
      for (const cat of DEFAULT_LABOUR_CATEGORIES) {
        batch.set(doc(db, 'categories', cat.slug), {
          slug: cat.slug,
          name: cat.name,
          nameUr: cat.nameUr,
          namePs: cat.namePs,
          isActive: true,
          sortOrder: cat.sortOrder,
          createdAt: serverTimestamp(),
        });
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'categories');
  }
}

export async function seedMarketplaceStarterData(adminUid: string, adminName: string): Promise<void> {
  const sampleWorkers = [
    {
      uid: 'wrk_peshawar_mason_1',
      fullName: 'Haji Gulzar Khan',
      age: 44,
      province: 'Khyber Pakhtunkhwa',
      district: 'Peshawar',
      city: 'Peshawar',
      area: 'Hayatabad',
      categories: ['Mason (Raj Mistri)', 'Tile Fixer'],
      skills: ['Brickwork', 'Plastering', 'Marble & Tile Laying', 'Foundation Layout'],
      experienceYears: 18,
      dailyWagePKR: 2800,
      availability: 'available',
      bio: 'Master Raj Mistri with 18 years of residential and plaza construction experience across Hayatabad and University Town.',
      photoUrl: '/src/assets/images/worker_mason_portrait_1795959752023.jpg',
      ratingAvg: 4.9,
      ratingCount: 14,
      completedJobsCount: 38,
    },
    {
      uid: 'wrk_isb_elec_2',
      fullName: 'Bilal Ahmed Afridi',
      age: 31,
      province: 'Islamabad Capital Territory',
      district: 'Islamabad',
      city: 'Islamabad',
      area: 'G-11',
      categories: ['Electrician'],
      skills: ['House Wiring', 'UPS & Solar Inverter', 'DB Board Setup', 'Fault Diagnosis'],
      experienceYears: 9,
      dailyWagePKR: 2500,
      availability: 'available',
      bio: 'Certified residential and commercial electrician specializing in 3-phase wiring, solar inverter connections, and fault repair.',
      photoUrl: '/src/assets/images/worker_electrician_portrait_1795959753241.jpg',
      ratingAvg: 4.8,
      ratingCount: 11,
      completedJobsCount: 27,
    },
    {
      uid: 'wrk_lhr_plumb_3',
      fullName: 'Abdul Rehman Butt',
      age: 35,
      province: 'Punjab',
      district: 'Lahore',
      city: 'Lahore',
      area: 'Johar Town',
      categories: ['Plumber'],
      skills: ['PPRC Piping', 'Bathroom Fitting', 'Water Motor Repair', 'Geyser Installation'],
      experienceYears: 12,
      dailyWagePKR: 2400,
      availability: 'available',
      bio: 'Reliable PPRC and sanitary fitting specialist for new houses and urgent leakage repair across Lahore.',
      photoUrl: '/src/assets/images/worker_plumber_portrait_1795959753063.jpg',
      ratingAvg: 4.7,
      ratingCount: 9,
      completedJobsCount: 24,
    },
    {
      uid: 'wrk_mardan_carp_4',
      fullName: 'Usman Ali Yousafzai',
      age: 33,
      province: 'Khyber Pakhtunkhwa',
      district: 'Mardan',
      city: 'Mardan',
      area: 'Sheikh Maltoon Town',
      categories: ['Carpenter', 'Shuttering Worker'],
      skills: ['Wooden Doors', 'Kitchen Cabinets', 'Formwork & Shuttering', 'Furniture Repair'],
      experienceYears: 10,
      dailyWagePKR: 2600,
      availability: 'available',
      bio: 'Skilled woodworker and shuttering carpenter crafting solid doors, wardrobes, and clean site formwork.',
      photoUrl: '/src/assets/images/worker_carpenter_portrait_1795959753545.jpg',
      ratingAvg: 4.9,
      ratingCount: 7,
      completedJobsCount: 19,
    },
  ];

  const sampleJobs = [
    {
      id: 'job_seed_peshawar_1',
      title: '2 Masons Needed for Boundary Wall & Plastering',
      category: 'Mason (Raj Mistri)',
      description: 'Looking for 2 experienced Raj Mistri for a 10-marla house boundary wall brickwork and smooth cement plastering in Hayatabad Phase 3.',
      province: 'Khyber Pakhtunkhwa',
      district: 'Peshawar',
      city: 'Peshawar',
      area: 'Hayatabad',
      requiredWorkers: 2,
      workingHours: '8 hours (8:00 AM - 4:00 PM)',
      dailyWagePKR: 2800,
    },
    {
      id: 'job_seed_rwp_2',
      title: 'Electrician for Solar Inverter & DB Box Wiring',
      category: 'Electrician',
      description: 'Need an experienced electrician to install a 5kW hybrid inverter changeover and organize main DB breaker panel in Bahria Town.',
      province: 'Punjab',
      district: 'Rawalpindi',
      city: 'Rawalpindi',
      area: 'Bahria Town',
      requiredWorkers: 1,
      workingHours: '8 hours (9:00 AM - 5:00 PM)',
      dailyWagePKR: 2600,
    },
    {
      id: 'job_seed_khi_3',
      title: '3 Construction Labour & Helpers for Material Shifting',
      category: 'Construction Labour',
      description: 'Daily wage helpers needed for cement, crush, and tile shifting at a residential renovation site in Gulshan-e-Iqbal Block 13.',
      province: 'Sindh',
      district: 'Karachi',
      city: 'Karachi',
      area: 'Gulshan-e-Iqbal',
      requiredWorkers: 3,
      workingHours: '8 hours (8:30 AM - 4:30 PM)',
      dailyWagePKR: 1700,
    },
  ];

  try {
    await ensureDefaultCategoriesInFirestore();
    const batch = writeBatch(db);
    for (const w of sampleWorkers) {
      const coords = getCityCoords(w.city);
      batch.set(doc(db, 'workers', w.uid), {
        uid: w.uid,
        fullName: w.fullName,
        age: w.age,
        province: w.province,
        district: w.district,
        city: w.city,
        area: w.area,
        lat: coords?.lat ?? 33.6844,
        lng: coords?.lng ?? 73.0479,
        categories: w.categories,
        skills: w.skills,
        experienceYears: w.experienceYears,
        dailyWagePKR: w.dailyWagePKR,
        availability: w.availability,
        bio: w.bio,
        photoUrl: w.photoUrl,
        isApproved: true,
        isBlocked: false,
        ratingAvg: w.ratingAvg,
        ratingCount: w.ratingCount,
        completedJobsCount: w.completedJobsCount,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const j of sampleJobs) {
      const coords = getCityCoords(j.city);
      batch.set(doc(db, 'jobs', j.id), {
        employerId: adminUid,
        employerName: adminName || 'Verified Contractor',
        title: j.title,
        category: j.category,
        description: j.description,
        province: j.province,
        district: j.district,
        city: j.city,
        area: j.area,
        lat: coords?.lat ?? 33.6844,
        lng: coords?.lng ?? 73.0479,
        requiredWorkers: j.requiredWorkers,
        hiredCount: 0,
        workingHours: j.workingHours,
        dailyWagePKR: j.dailyWagePKR,
        status: 'open',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seed');
  }
}
