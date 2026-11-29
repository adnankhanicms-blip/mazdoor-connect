import React, { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { collection, doc, onSnapshot, query, where } from 'firebase/firestore';
import { Ban } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Navbar } from './components/Navbar';
import { DEFAULT_LABOUR_CATEGORIES } from './data/categories';
import { auth, BOOTSTRAP_ADMIN_EMAIL, db, handleFirestoreError, OperationType } from './firebase';
import {
  ensureDefaultCategoriesInFirestore,
  startOrGetConversation,
} from './services/firestoreService';
import { AdminDashboardScreen } from './screens/AdminDashboardScreen';
import { AuthScreen } from './screens/AuthScreen';
import { EmployerDashboardScreen } from './screens/EmployerDashboardScreen';
import { FindJobsScreen } from './screens/FindJobsScreen';
import { FindWorkersScreen } from './screens/FindWorkersScreen';
import { JobDetailsScreen } from './screens/JobDetailsScreen';
import { LandingScreen } from './screens/LandingScreen';
import { MessagesScreen } from './screens/MessagesScreen';
import { MyApplicationsScreen } from './screens/MyApplicationsScreen';
import { MyPostedJobsScreen } from './screens/MyPostedJobsScreen';
import { NotificationsScreen } from './screens/NotificationsScreen';
import { PostJobScreen } from './screens/PostJobScreen';
import { ReviewsScreen } from './screens/ReviewsScreen';
import { RoleSelectionScreen } from './screens/RoleSelectionScreen';
import { UserProfileScreen } from './screens/UserProfileScreen';
import { WorkerDashboardScreen } from './screens/WorkerDashboardScreen';
import { WorkerProfileScreen } from './screens/WorkerProfileScreen';
import {
  AppNotification,
  Conversation,
  JobApplication,
  JobPosting,
  LabourCategory,
  LanguageCode,
  ScreenId,
  UserBlock,
  UserProfile,
  WorkerProfile,
  WorkerReview,
} from './types';

function MazdoorApp() {
  const [lang, setLang] = useState<LanguageCode>('en');
  const [screen, setScreen] = useState<ScreenId>('landing');

  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [myWorkerProfile, setMyWorkerProfile] = useState<WorkerProfile | null>(null);

  // Public Marketplace State
  const [categories, setCategories] = useState<LabourCategory[]>(DEFAULT_LABOUR_CATEGORIES);
  const [approvedWorkers, setApprovedWorkers] = useState<WorkerProfile[]>([]);
  const [openJobs, setOpenJobs] = useState<JobPosting[]>([]);
  const [myPostedJobs, setMyPostedJobs] = useState<JobPosting[]>([]);
  const [reviews, setReviews] = useState<WorkerReview[]>([]);

  // Authenticated User State
  const [myApplications, setMyApplications] = useState<JobApplication[]>([]);
  const [employerApplications, setEmployerApplications] = useState<JobApplication[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [blocks, setBlocks] = useState<UserBlock[]>([]);

  // Navigation Context State
  const [searchInitCity, setSearchInitCity] = useState('');
  const [searchInitCategory, setSearchInitCategory] = useState('');
  const [selectedWorkerId, setSelectedWorkerId] = useState<string | null>(null);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);

  const isAdmin = useMemo(() => {
    const emailMatch =
      !!firebaseUser?.emailVerified &&
      firebaseUser.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();
    return emailMatch || userProfile?.role === 'admin';
  }, [firebaseUser, userProfile]);

  // 1. Auth Listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (!user) {
        setUserProfile(null);
        setMyWorkerProfile(null);
        setMyPostedJobs([]);
        setMyApplications([]);
        setEmployerApplications([]);
        setNotifications([]);
        setConversations([]);
        setBlocks([]);
      }
    });
    return () => unsub();
  }, []);

  // 2. Public Directory Listeners (Approved Workers, Open Jobs, Active Categories, Public Reviews)
  useEffect(() => {
    const unsubCategories = onSnapshot(
      query(collection(db, 'categories'), where('isActive', '==', true)),
      (snap) => {
        if (!snap.empty) {
          const list = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<LabourCategory, 'id'>) }))
            .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
          setCategories(list);
        } else {
          setCategories(DEFAULT_LABOUR_CATEGORIES);
        }
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'categories')
    );

    const unsubWorkers = onSnapshot(
      query(collection(db, 'workers'), where('isApproved', '==', true)),
      (snap) => {
        setApprovedWorkers(snap.docs.map((d) => d.data() as WorkerProfile));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'workers')
    );

    const unsubJobs = onSnapshot(
      query(collection(db, 'jobs'), where('status', '==', 'open')),
      (snap) => {
        setOpenJobs(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<JobPosting, 'id'>) }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'jobs')
    );

    const unsubReviews = onSnapshot(
      query(collection(db, 'reviews'), where('isPublic', '==', true)),
      (snap) => {
        setReviews(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<WorkerReview, 'id'>) }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'reviews')
    );

    return () => {
      unsubCategories();
      unsubWorkers();
      unsubJobs();
      unsubReviews();
    };
  }, []);

  // 3. Authenticated User Profile & Private Listeners
  useEffect(() => {
    if (!authReady || !firebaseUser) return;
    setProfileLoading(true);
    const uid = firebaseUser.uid;

    const unsubUser = onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (snap.exists()) {
          const prof = snap.data() as UserProfile;
          setUserProfile(prof);
          if (prof.preferredLang) setLang(prof.preferredLang);
          setScreen((prev) => {
            if (prev === 'auth' || prev === 'role-select') {
              if (prof.role === 'admin') return 'admin-dashboard';
              return prof.role === 'worker' ? 'worker-dashboard' : 'employer-dashboard';
            }
            return prev;
          });
        } else {
          setUserProfile(null);
          setScreen((prev) => (prev === 'auth' || prev === 'landing' ? 'role-select' : prev));
        }
        setProfileLoading(false);
      },
      (err) => {
        setProfileLoading(false);
        handleFirestoreError(err, OperationType.GET, `users/${uid}`);
      }
    );

    const unsubMyWorker = onSnapshot(
      doc(db, 'workers', uid),
      (snap) => {
        setMyWorkerProfile(snap.exists() ? (snap.data() as WorkerProfile) : null);
      },
      (err) => handleFirestoreError(err, OperationType.GET, `workers/${uid}`)
    );

    const unsubMyJobs = onSnapshot(
      query(collection(db, 'jobs'), where('employerId', '==', uid)),
      (snap) => {
        setMyPostedJobs(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<JobPosting, 'id'>) }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'jobs')
    );

    const unsubMyApps = onSnapshot(
      query(collection(db, 'applications'), where('workerId', '==', uid)),
      (snap) => {
        setMyApplications(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<JobApplication, 'id'>) }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'applications')
    );

    const unsubEmpApps = onSnapshot(
      query(collection(db, 'applications'), where('employerId', '==', uid)),
      (snap) => {
        setEmployerApplications(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<JobApplication, 'id'>) }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'applications')
    );

    const unsubNotifs = onSnapshot(
      query(collection(db, 'notifications'), where('userId', '==', uid)),
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<AppNotification, 'id'>),
        }));
        list.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        setNotifications(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'notifications')
    );

    const unsubConvs = onSnapshot(
      query(collection(db, 'conversations'), where('participantIds', 'array-contains', uid)),
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Conversation, 'id'>),
        }));
        list.sort((a, b) => (b.lastMessageAt?.seconds || 0) - (a.lastMessageAt?.seconds || 0));
        setConversations(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'conversations')
    );

    const unsubBlocks = onSnapshot(
      query(collection(db, 'blocks'), where('blockerId', '==', uid)),
      (snap) => {
        setBlocks(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<UserBlock, 'id'>) })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'blocks')
    );

    return () => {
      unsubUser();
      unsubMyWorker();
      unsubMyJobs();
      unsubMyApps();
      unsubEmpApps();
      unsubNotifs();
      unsubConvs();
      unsubBlocks();
    };
  }, [authReady, firebaseUser]);

  // Ensure default 18 categories exist in Firestore when admin signs in
  useEffect(() => {
    if (isAdmin && firebaseUser) {
      ensureDefaultCategoriesInFirestore().catch(() => {});
    }
  }, [isAdmin, firebaseUser]);

  const allMergedJobs = useMemo(() => {
    const map = new Map<string, JobPosting>();
    for (const j of openJobs) map.set(j.id, j);
    for (const j of myPostedJobs) map.set(j.id, j);
    return Array.from(map.values());
  }, [openJobs, myPostedJobs]);

  const blockedIds = useMemo(() => blocks.map((b) => b.blockedUserId), [blocks]);
  const unreadNotifications = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  const selectedWorker = useMemo(() => {
    if (!selectedWorkerId) return null;
    if (myWorkerProfile && myWorkerProfile.uid === selectedWorkerId) return myWorkerProfile;
    return approvedWorkers.find((w) => w.uid === selectedWorkerId) || null;
  }, [selectedWorkerId, approvedWorkers, myWorkerProfile]);

  const selectedJob = useMemo(() => {
    if (!selectedJobId) return null;
    return allMergedJobs.find((j) => j.id === selectedJobId) || null;
  }, [selectedJobId, allMergedJobs]);

  const handleNavigate = (next: ScreenId) => {
    if (next === 'auth' && firebaseUser && !userProfile) {
      setScreen('role-select');
      return;
    }
    const protectedScreens: ScreenId[] = [
      'employer-dashboard',
      'worker-dashboard',
      'post-job',
      'my-applications',
      'my-jobs',
      'messages',
      'notifications',
      'reviews',
      'user-profile',
      'admin-dashboard',
    ];
    if (protectedScreens.includes(next)) {
      if (!firebaseUser) {
        setScreen('auth');
        return;
      }
      if (!userProfile) {
        setScreen('role-select');
        return;
      }
    }
    if (next === 'admin-dashboard' && !isAdmin) {
      setScreen(userProfile?.role === 'worker' ? 'worker-dashboard' : 'employer-dashboard');
      return;
    }
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartChatWithUser = async (otherUid: string, otherName: string) => {
    if (!userProfile) {
      setScreen('auth');
      return;
    }
    if (otherUid === userProfile.uid) return;
    const convId = await startOrGetConversation({
      currentUid: userProfile.uid,
      currentName: userProfile.fullName,
      otherUid,
      otherName,
    });
    setActiveConversationId(convId);
    setScreen('messages');
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setScreen('landing');
  };

  const isRtl = lang === 'ur' || lang === 'ps';

  if (!authReady || profileLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 border-2 border-[#0F294A] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-medium text-slate-600">Loading Mazdoor Connect...</p>
        </div>
      </div>
    );
  }

  if (userProfile?.isBlocked) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4">
          <Ban className="w-10 h-10 text-red-600 mx-auto" />
          <h1 className="text-xl font-bold text-slate-900">Account Suspended</h1>
          <p className="text-sm text-slate-600">
            Your Mazdoor Connect account has been blocked by platform administrators. Contact support for review.
          </p>
          <button
            type="button"
            onClick={handleSignOut}
            className="px-5 py-2.5 rounded-lg bg-[#0F294A] text-white text-sm font-semibold cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  const dashboardBackScreen: ScreenId = isAdmin
    ? 'admin-dashboard'
    : userProfile?.role === 'worker'
      ? 'worker-dashboard'
      : 'employer-dashboard';

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar
        currentScreen={screen}
        onNavigate={handleNavigate}
        userProfile={userProfile}
        lang={lang}
        unreadNotifications={unreadNotifications}
        isAdmin={isAdmin}
      />

      <main>
        {screen === 'landing' && (
          <LandingScreen
            lang={lang}
            onChangeLang={setLang}
            categories={categories}
            workers={approvedWorkers.filter((w) => !w.isBlocked && !blockedIds.includes(w.uid))}
            jobs={openJobs}
            userProfile={userProfile}
            onNavigate={handleNavigate}
            onSearchWorkers={(city, cat) => {
              setSearchInitCity(city);
              setSearchInitCategory(cat);
              handleNavigate('find-workers');
            }}
            onViewWorker={(w) => {
              setSelectedWorkerId(w.uid);
              setScreen('worker-profile');
            }}
            onViewJob={(j) => {
              setSelectedJobId(j.id);
              setScreen('job-details');
            }}
            onMessageWorker={(w) => handleStartChatWithUser(w.uid, w.fullName)}
          />
        )}

        {screen === 'auth' && <AuthScreen lang={lang} onNavigate={handleNavigate} />}

        {screen === 'role-select' && firebaseUser && (
          <RoleSelectionScreen
            firebaseUser={firebaseUser}
            lang={lang}
            onComplete={(prof, nextScreen) => {
              setUserProfile(prof);
              setScreen(nextScreen);
            }}
          />
        )}

        {screen === 'find-workers' && (
          <FindWorkersScreen
            lang={lang}
            categories={categories}
            workers={approvedWorkers}
            blockedIds={blockedIds}
            initialCity={searchInitCity}
            initialCategory={searchInitCategory}
            onViewWorker={(w) => {
              setSelectedWorkerId(w.uid);
              setScreen('worker-profile');
            }}
            onMessageWorker={(w) => handleStartChatWithUser(w.uid, w.fullName)}
          />
        )}

        {screen === 'find-jobs' && (
          <FindJobsScreen
            lang={lang}
            categories={categories}
            jobs={openJobs}
            myApplications={myApplications}
            userProfile={userProfile}
            onViewJob={(j) => {
              setSelectedJobId(j.id);
              setScreen('job-details');
            }}
            onNavigate={handleNavigate}
          />
        )}

        {screen === 'worker-profile' && (
          selectedWorker ? (
            <WorkerProfileScreen
              worker={selectedWorker}
              reviews={reviews.filter((r) => r.workerId === selectedWorker.uid)}
              employerJobs={myPostedJobs}
              userProfile={userProfile}
              categories={categories}
              lang={lang}
              isBlockedByMe={blockedIds.includes(selectedWorker.uid)}
              onBack={() => setScreen('find-workers')}
              onNavigate={handleNavigate}
              onStartChat={(w) => handleStartChatWithUser(w.uid, w.fullName)}
            />
          ) : (
            <div className="max-w-xl mx-auto px-4 py-16 text-center">
              <div className="bg-white border border-slate-200 rounded-2xl p-8 space-y-4">
                <p className="text-base font-bold text-slate-900">Worker profile not found or awaiting approval</p>
                <button
                  type="button"
                  onClick={() => setScreen('find-workers')}
                  className="px-5 py-2.5 rounded-lg bg-[#0F294A] text-white text-xs font-semibold cursor-pointer"
                >
                  Browse Verified Workers
                </button>
              </div>
            </div>
          )
        )}

        {screen === 'post-job' && userProfile && (
          <PostJobScreen
            userProfile={userProfile}
            categories={categories}
            lang={lang}
            onJobPosted={(jobId) => {
              setSelectedJobId(jobId);
              setScreen('job-details');
            }}
            onNavigate={handleNavigate}
          />
        )}

        {screen === 'job-details' && (
          selectedJob ? (
            <JobDetailsScreen
              job={selectedJob}
              applications={
                userProfile?.uid === selectedJob.employerId
                  ? employerApplications
                  : myApplications
              }
              userProfile={userProfile}
              myWorkerProfile={myWorkerProfile}
              categories={categories}
              lang={lang}
              onBack={() => setScreen('find-jobs')}
              onNavigate={handleNavigate}
              onStartChatWithUser={handleStartChatWithUser}
              onViewWorkerById={(workerId) => {
                setSelectedWorkerId(workerId);
                setScreen('worker-profile');
              }}
            />
          ) : (
            <div className="max-w-xl mx-auto px-4 py-16 text-center">
              <div className="bg-white border border-slate-200 rounded-2xl p-8 space-y-4">
                <p className="text-base font-bold text-slate-900">Job posting unavailable or closed</p>
                <button
                  type="button"
                  onClick={() => setScreen('find-jobs')}
                  className="px-5 py-2.5 rounded-lg bg-[#0F294A] text-white text-xs font-semibold cursor-pointer"
                >
                  Browse Open Jobs
                </button>
              </div>
            </div>
          )
        )}

        {screen === 'employer-dashboard' && userProfile && (
          <EmployerDashboardScreen
            userProfile={userProfile}
            myJobs={myPostedJobs}
            employerApplications={employerApplications}
            unreadNotifications={unreadNotifications}
            lang={lang}
            isAdmin={isAdmin}
            onNavigate={handleNavigate}
            onViewJob={(j) => {
              setSelectedJobId(j.id);
              setScreen('job-details');
            }}
            onSignOut={handleSignOut}
          />
        )}

        {screen === 'worker-dashboard' && userProfile && (
          <WorkerDashboardScreen
            userProfile={userProfile}
            workerProfile={myWorkerProfile}
            myApplications={myApplications}
            openJobs={openJobs}
            unreadNotifications={unreadNotifications}
            lang={lang}
            isAdmin={isAdmin}
            onNavigate={handleNavigate}
            onViewJob={(j) => {
              setSelectedJobId(j.id);
              setScreen('job-details');
            }}
            onSignOut={handleSignOut}
          />
        )}

        {screen === 'my-applications' && userProfile && (
          <MyApplicationsScreen
            applications={myApplications}
            jobs={allMergedJobs}
            onBack={() => setScreen(dashboardBackScreen)}
            onViewJob={(j) => {
              setSelectedJobId(j.id);
              setScreen('job-details');
            }}
            onStartChatWithUser={handleStartChatWithUser}
            onNavigate={handleNavigate}
          />
        )}

        {screen === 'my-jobs' && userProfile && (
          <MyPostedJobsScreen
            myJobs={myPostedJobs}
            applications={employerApplications}
            onBack={() => setScreen(dashboardBackScreen)}
            onViewJob={(j) => {
              setSelectedJobId(j.id);
              setScreen('job-details');
            }}
            onNavigate={handleNavigate}
          />
        )}

        {screen === 'messages' && userProfile && (
          <MessagesScreen
            userProfile={userProfile}
            conversations={conversations}
            activeConversationId={activeConversationId}
            onSelectConversation={setActiveConversationId}
          />
        )}

        {screen === 'notifications' && userProfile && (
          <NotificationsScreen
            notifications={notifications}
            onBack={() => setScreen(dashboardBackScreen)}
            onNavigateNotification={(n) => {
              if (n.linkScreen === 'messages' && n.relatedId) {
                setActiveConversationId(n.relatedId);
                setScreen('messages');
              } else if (n.linkScreen === 'job-details' && n.relatedId) {
                setSelectedJobId(n.relatedId);
                setScreen('job-details');
              } else if (n.linkScreen === 'my-applications') {
                setScreen('my-applications');
              } else {
                setScreen(dashboardBackScreen);
              }
            }}
          />
        )}

        {screen === 'reviews' && userProfile && (
          <ReviewsScreen
            reviews={reviews}
            workers={approvedWorkers}
            userProfile={userProfile}
            onBack={() => setScreen(dashboardBackScreen)}
            onViewWorkerById={(workerId) => {
              setSelectedWorkerId(workerId);
              setScreen('worker-profile');
            }}
          />
        )}

        {screen === 'user-profile' && userProfile && (
          <UserProfileScreen
            userProfile={userProfile}
            workerProfile={myWorkerProfile}
            categories={categories}
            lang={lang}
            isAdmin={isAdmin}
            onChangeLang={setLang}
            onBack={() => setScreen(dashboardBackScreen)}
          />
        )}

        {screen === 'admin-dashboard' && userProfile && isAdmin && (
          <AdminDashboardScreen
            currentUser={userProfile}
            categories={categories}
            onViewJob={(j) => {
              setSelectedJobId(j.id);
              setScreen('job-details');
            }}
          />
        )}
      </main>

      <MobileBottomNav
        currentScreen={screen}
        onNavigate={handleNavigate}
        userProfile={userProfile}
        lang={lang}
        isAdmin={isAdmin}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MazdoorApp />
    </ErrorBoundary>
  );
}
