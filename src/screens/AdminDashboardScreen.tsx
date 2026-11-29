import React, { useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { Ban, CheckCircle2, Database, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  adminApproveWorker,
  adminDeleteCategory,
  adminResolveReport,
  adminSetUserBlocked,
  adminUpsertCategory,
  seedMarketplaceStarterData,
  updateJobStatus,
} from '../services/firestoreService';
import {
  JobPosting,
  LabourCategory,
  UserProfile,
  UserReport,
  WorkerProfile,
} from '../types';

interface AdminDashboardScreenProps {
  currentUser: UserProfile;
  categories: LabourCategory[];
  onViewJob: (job: JobPosting) => void;
}

export const AdminDashboardScreen: React.FC<AdminDashboardScreenProps> = ({
  currentUser,
  categories,
  onViewJob,
}) => {
  const [tab, setTab] = useState<'workers' | 'users' | 'jobs' | 'categories' | 'reports'>('workers');
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [allWorkers, setAllWorkers] = useState<WorkerProfile[]>([]);
  const [allJobs, setAllJobs] = useState<JobPosting[]>([]);
  const [allReports, setAllReports] = useState<UserReport[]>([]);
  const [feedback, setFeedback] = useState('');
  const [seeding, setSeeding] = useState(false);

  // Category Form
  const [catName, setCatName] = useState('');
  const [catNameUr, setCatNameUr] = useState('');
  const [catNamePs, setCatNamePs] = useState('');

  useEffect(() => {
    const unsubUsers = onSnapshot(
      collection(db, 'users'),
      (snap) => setAllUsers(snap.docs.map((d) => d.data() as UserProfile)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'users')
    );
    const unsubWorkers = onSnapshot(
      collection(db, 'workers'),
      (snap) => setAllWorkers(snap.docs.map((d) => d.data() as WorkerProfile)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'workers')
    );
    const unsubJobs = onSnapshot(
      collection(db, 'jobs'),
      (snap) => setAllJobs(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<JobPosting, 'id'>) }))),
      (err) => handleFirestoreError(err, OperationType.LIST, 'jobs')
    );
    const unsubReports = onSnapshot(
      collection(db, 'reports'),
      (snap) => setAllReports(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<UserReport, 'id'>) }))),
      (err) => handleFirestoreError(err, OperationType.LIST, 'reports')
    );

    return () => {
      unsubUsers();
      unsubWorkers();
      unsubJobs();
      unsubReports();
    };
  }, []);

  const totalWorkers = allWorkers.length;
  const totalEmployers = allUsers.filter((u) => u.role === 'employer').length;
  const activeJobs = allJobs.filter((j) => j.status === 'open' || j.status === 'in_progress').length;
  const completedJobs = allJobs.filter((j) => j.status === 'completed').length;

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    const slug = catName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    await adminUpsertCategory({
      id: slug,
      slug,
      name: catName.trim(),
      nameUr: catNameUr.trim() || catName.trim(),
      namePs: catNamePs.trim() || catName.trim(),
      isActive: true,
      sortOrder: categories.length + 1,
    });
    setCatName('');
    setCatNameUr('');
    setCatNamePs('');
    setFeedback(`Category "${catName}" saved.`);
  };

  const handleSeedStarter = async () => {
    setSeeding(true);
    setFeedback('');
    try {
      await seedMarketplaceStarterData(currentUser.uid, currentUser.fullName);
      setFeedback('Starter verified workers, categories, and open jobs written to Firestore.');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pb-24 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase text-emerald-700 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            Admin Control Center
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F294A] mt-0.5">
            Platform Operations & Moderation
          </h1>
        </div>

        <button
          type="button"
          disabled={seeding}
          onClick={handleSeedStarter}
          className="min-h-[42px] px-4 py-2 rounded-lg bg-[#0F294A] text-white text-xs font-semibold hover:bg-[#173a66] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Database className="w-4 h-4" />
          {seeding ? 'Populating...' : 'Populate Starter Workers & Jobs'}
        </button>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
          {feedback}
        </div>
      )}

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Registered Workers</p>
          <p className="text-2xl font-bold text-[#0F294A] font-mono-num mt-1">{totalWorkers}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Registered Employers</p>
          <p className="text-2xl font-bold text-[#0F294A] font-mono-num mt-1">{totalEmployers}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Active Jobs</p>
          <p className="text-2xl font-bold text-emerald-700 font-mono-num mt-1">{activeJobs}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Completed Jobs</p>
          <p className="text-2xl font-bold text-slate-900 font-mono-num mt-1">{completedJobs}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-xl w-fit">
        {[
          { id: 'workers', label: `Worker Approvals (${allWorkers.length})` },
          { id: 'users', label: `Users (${allUsers.length})` },
          { id: 'jobs', label: `Jobs (${allJobs.length})` },
          { id: 'categories', label: `Categories (${categories.length})` },
          { id: 'reports', label: `Reports (${allReports.length})` },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              tab === item.id ? 'bg-white text-[#0F294A] shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        {tab === 'workers' && (
          <div className="divide-y divide-slate-100">
            {allWorkers.length > 0 ? (
              allWorkers.map((w) => (
                <div key={w.uid} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {w.fullName} · <span className="font-normal text-slate-600">{w.categories.join(', ')}</span>
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {w.area}, {w.city} · PKR {w.dailyWagePKR}/day · {w.isApproved ? 'Approved' : 'Pending Approval'} {w.isBlocked ? '· BLOCKED' : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => adminApproveWorker(w.uid, !w.isApproved, currentUser.uid)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                        w.isApproved
                          ? 'border border-slate-300 text-slate-700 hover:bg-slate-50'
                          : 'bg-emerald-600 text-white hover:bg-emerald-700'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {w.isApproved ? 'Unapprove' : 'Approve Profile'}
                    </button>
                    <button
                      type="button"
                      onClick={() => adminSetUserBlocked(w.uid, !w.isBlocked)}
                      className="px-3 py-1.5 rounded-lg border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-50 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      {w.isBlocked ? 'Unblock' : 'Block'}
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">No worker profiles registered yet.</p>
            )}
          </div>
        )}

        {tab === 'users' && (
          <div className="divide-y divide-slate-100">
            {allUsers.map((u) => (
              <div key={u.uid} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {u.fullName} · <span className="uppercase text-xs text-[#0F294A]">{u.role}</span>
                  </p>
                  <p className="text-xs text-slate-500">
                    {u.phone} · {u.city} {u.isBlocked ? '· BLOCKED' : ''}
                  </p>
                </div>
                {u.uid !== currentUser.uid && (
                  <button
                    type="button"
                    onClick={() => adminSetUserBlocked(u.uid, !u.isBlocked)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      u.isBlocked
                        ? 'bg-emerald-600 text-white'
                        : 'border border-red-200 text-red-700 hover:bg-red-50'
                    }`}
                  >
                    {u.isBlocked ? 'Unblock User' : 'Block User'}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === 'jobs' && (
          <div className="divide-y divide-slate-100">
            {allJobs.map((j) => (
              <div key={j.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-slate-900">{j.title}</p>
                  <p className="text-xs text-slate-500">
                    {j.employerName} · {j.city} · PKR {j.dailyWagePKR}/day · {j.status}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onViewJob(j)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold cursor-pointer"
                  >
                    Inspect
                  </button>
                  {j.status === 'open' && (
                    <button
                      type="button"
                      onClick={() => updateJobStatus(j.id, 'cancelled')}
                      className="px-3 py-1.5 rounded-lg border border-red-200 text-red-700 text-xs font-semibold cursor-pointer"
                    >
                      Close Job
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'categories' && (
          <div className="space-y-6">
            <form onSubmit={handleAddCategory} className="grid grid-cols-1 sm:grid-cols-4 gap-3 pb-5 border-b border-slate-100">
              <input
                type="text"
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="Category Name (English)"
                className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
              />
              <input
                type="text"
                value={catNameUr}
                onChange={(e) => setCatNameUr(e.target.value)}
                placeholder="Urdu Name (اردو)"
                className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
              />
              <input
                type="text"
                value={catNamePs}
                onChange={(e) => setCatNamePs(e.target.value)}
                placeholder="Pashto Name (پښتو)"
                className="min-h-[40px] px-3 rounded-lg border border-slate-300 text-sm"
              />
              <button
                type="submit"
                className="min-h-[40px] px-4 rounded-lg bg-[#0F294A] text-white text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Category
              </button>
            </form>

            <div className="divide-y divide-slate-100">
              {categories.map((c) => (
                <div key={c.slug} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{c.name}</p>
                    <p className="text-xs text-slate-500">
                      اردو: {c.nameUr} · پښتو: {c.namePs}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => adminDeleteCategory(c.slug)}
                    className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                    title="Delete category"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'reports' && (
          <div className="divide-y divide-slate-100">
            {allReports.length > 0 ? (
              allReports.map((r) => (
                <div key={r.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      Reported: {r.reportedUserName} · <span className="text-xs uppercase text-red-700">{r.status}</span>
                    </p>
                    <p className="text-xs font-semibold text-slate-700 mt-0.5">{r.reason}</p>
                    <p className="text-xs text-slate-600 mt-1">{r.details}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => adminSetUserBlocked(r.reportedUserId, true)}
                      className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      Block User
                    </button>
                    {r.status === 'open' && (
                      <>
                        <button
                          type="button"
                          onClick={() => adminResolveReport(r.id, 'resolved')}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          Resolve
                        </button>
                        <button
                          type="button"
                          onClick={() => adminResolveReport(r.id, 'dismissed')}
                          className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold cursor-pointer"
                        >
                          Dismiss
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">No user reports submitted.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
