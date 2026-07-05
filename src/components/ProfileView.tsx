import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { db, isUsingCustomFirebase } from '../firebase';
import { doc, deleteDoc, updateDoc } from 'firebase/firestore';
import { 
  User, 
  Mail, 
  Calendar, 
  Settings, 
  Trash2, 
  ShieldCheck, 
  Globe, 
  Star,
  Database,
  Save,
  RefreshCw,
  ExternalLink
} from 'lucide-react';

interface ProfileViewProps {
  setView: (view: string) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ setView }) => {
  const { user, profile, signOutUser, progress, getStats } = useAuth();
  const [preferredLang, setPreferredLang] = useState(profile?.preferredLanguage || 'javascript');
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState('');

  // Custom Firebase Config state
  const [apiKey, setApiKey] = useState(() => {
    try {
      const config = JSON.parse(localStorage.getItem('CUSTOM_FIREBASE_CONFIG') || '{}');
      return config.apiKey || '';
    } catch { return ''; }
  });
  const [projectId, setProjectId] = useState(() => {
    try {
      const config = JSON.parse(localStorage.getItem('CUSTOM_FIREBASE_CONFIG') || '{}');
      return config.projectId || '';
    } catch { return ''; }
  });
  const [appId, setAppId] = useState(() => {
    try {
      const config = JSON.parse(localStorage.getItem('CUSTOM_FIREBASE_CONFIG') || '{}');
      return config.appId || '';
    } catch { return ''; }
  });
  const [authDomain, setAuthDomain] = useState(() => {
    try {
      const config = JSON.parse(localStorage.getItem('CUSTOM_FIREBASE_CONFIG') || '{}');
      return config.authDomain || '';
    } catch { return ''; }
  });
  const [firestoreDatabaseId, setFirestoreDatabaseId] = useState(() => {
    try {
      const config = JSON.parse(localStorage.getItem('CUSTOM_FIREBASE_CONFIG') || '{}');
      return config.firestoreDatabaseId || '(default)';
    } catch { return '(default)'; }
  });
  const [storageBucket, setStorageBucket] = useState(() => {
    try {
      const config = JSON.parse(localStorage.getItem('CUSTOM_FIREBASE_CONFIG') || '{}');
      return config.storageBucket || '';
    } catch { return ''; }
  });
  const [messagingSenderId, setMessagingSenderId] = useState(() => {
    try {
      const config = JSON.parse(localStorage.getItem('CUSTOM_FIREBASE_CONFIG') || '{}');
      return config.messagingSenderId || '';
    } catch { return ''; }
  });

  const stats = getStats();

  const handleUpdateLanguage = async (lang: string) => {
    if (!user) return;
    setUpdating(true);
    setPreferredLang(lang);
    
    try {
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, { preferredLanguage: lang });
      setMessage('Successfully updated language preference.');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error('Error updating language:', err);
    }
    setUpdating(false);
  };

  const handleResetProgress = async () => {
    if (!user) return;
    if (window.confirm("CRITICAL WARNING: This will permanently delete ALL your solved/attempted progress files. This action cannot be undone. Are you sure you want to proceed?")) {
      setUpdating(true);
      try {
        // Delete all progress documents locally and in Firestore
        const keys = Object.keys(progress);
        for (const questionId of keys) {
          const docRef = doc(db, `users/${user.uid}/progress`, questionId);
          await deleteDoc(docRef);
        }
        window.location.reload(); // Refresh to re-initialize clean progress
      } catch (err) {
        console.error('Error resetting progress:', err);
      }
      setUpdating(false);
    }
  };

  const handleSaveCustomFirebase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey || !projectId || !appId) {
      alert("API Key, Project ID, and App ID are required to configure your custom private Firebase instance.");
      return;
    }
    
    const customConfig = {
      apiKey,
      projectId,
      appId,
      authDomain,
      firestoreDatabaseId,
      storageBucket,
      messagingSenderId
    };

    localStorage.setItem('CUSTOM_FIREBASE_CONFIG', JSON.stringify(customConfig));
    alert("Private service configuration saved successfully! The application will now reload to connect and authenticate with your private database.");
    window.location.reload();
  };

  const handleClearCustomFirebase = () => {
    if (window.confirm("Are you sure you want to disconnect from your private Firebase instance and return to the system default sandbox? This will reload the application.")) {
      localStorage.removeItem('CUSTOM_FIREBASE_CONFIG');
      window.location.reload();
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-8 animate-fade-in space-y-8">
      
      {/* Profile Header Card */}
      <div className="bg-slate-950 border border-slate-800/80 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center md:items-start gap-6 relative overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.3)]">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <img
          src={profile?.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&h=120'}
          alt={profile?.displayName}
          referrerPolicy="no-referrer"
          className="w-24 h-24 rounded-2xl border-2 border-slate-800 shadow-[0_4px_12px_rgba(0,0,0,0.4)]"
        />

        <div className="space-y-4 text-center md:text-left flex-1">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold text-white tracking-tight">{profile?.displayName}</h2>
            <p className="text-sm text-slate-400 font-mono flex items-center justify-center md:justify-start gap-1.5">
              <Mail className="w-3.5 h-3.5 text-indigo-400" />
              {profile?.email}
            </p>
          </div>

          <div className="flex flex-wrap justify-center md:justify-start gap-4 text-xs font-mono text-slate-500">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              <span>Joined: {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : 'N/A'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
              <span>Google Verified Account</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Settings Panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Left Card: General Preferences */}
        <div className="bg-slate-950 border border-slate-800/80 rounded-2xl p-6 space-y-6 shadow-[0_8px_30px_rgb(0,0,0,0.3)]">
          <h3 className="font-bold text-lg text-white font-sans flex items-center gap-2">
            <Settings className="w-5 h-5 text-indigo-400" />
            General Settings
          </h3>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wider block">
                Preferred Coding Language
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { value: 'javascript', label: 'JavaScript' },
                  { value: 'python', label: 'Python 3' },
                  { value: 'cpp', label: 'C++' },
                  { value: 'java', label: 'Java' }
                ].map((lang) => (
                  <button
                    key={lang.value}
                    onClick={() => handleUpdateLanguage(lang.value)}
                    disabled={updating}
                    className={`h-11 px-4 rounded-2xl text-xs font-semibold font-mono border transition-all text-center flex items-center justify-center cursor-pointer ${
                      preferredLang === lang.value
                        ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/40'
                        : 'bg-slate-900 text-slate-400 border-slate-800/80 hover:text-white'
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-slate-500 font-mono mt-1.5">
                Sets the default language and template when opening any new challenge.
              </p>
            </div>

            {message && (
              <div className="p-3 bg-indigo-500/10 text-indigo-400 text-xs font-mono rounded-lg border border-indigo-500/20">
                {message}
              </div>
            )}
          </div>
        </div>

        {/* Right Card: Account Security & Resets */}
        <div className="bg-slate-950 border border-slate-800/80 rounded-2xl p-6 space-y-6 shadow-[0_8px_30px_rgb(0,0,0,0.3)] flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="font-bold text-lg text-white font-sans flex items-center gap-2">
              <Trash2 className="w-5 h-5 text-rose-500" />
              Danger Zone
            </h3>
            
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Need a clean slate? Resetting your progress will delete all solved counts, consistency logs, calendar heatmaps, and submitted code blocks.
            </p>
          </div>

          <div className="pt-6">
            <button
              onClick={handleResetProgress}
              disabled={updating}
              className="w-full flex items-center justify-center gap-2 h-11 px-6 rounded-2xl text-xs font-bold font-mono tracking-wider text-rose-400 bg-slate-900 border border-rose-900/30 hover:border-rose-500/50 hover:bg-rose-950/20 active:scale-95 transition-all duration-150 ease-out cursor-pointer uppercase"
            >
              <Trash2 className="w-4 h-4" />
              <span>Reset All Progress Data</span>
            </button>
          </div>
        </div>

      </div>

      {/* Service Provider Authentication Control Panel */}
      <div className="bg-slate-950 border border-slate-800/80 rounded-2xl p-6 md:p-8 space-y-6 shadow-[0_8px_30px_rgb(0,0,0,0.3)]">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-900">
          <div>
            <h3 className="font-bold text-lg text-white font-sans flex items-center gap-2">
              <Database className="w-5 h-5 text-indigo-400" />
              Private Service Provider (Firebase)
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Take absolute private ownership of your data, code solutions, and auth states by connecting your own Firebase backend.
            </p>
          </div>
          <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider ${
            isUsingCustomFirebase 
              ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' 
              : 'bg-slate-900 text-slate-500 border border-slate-800'
          }`}>
            {isUsingCustomFirebase ? '● PRIVATE INSTANCE ACTIVE' : '● DEFAULT SANDBOX ACTIVE'}
          </span>
        </div>

        {/* Dynamic status card */}
        {isUsingCustomFirebase ? (
          <div className="bg-indigo-500/5 border border-indigo-500/10 p-4 rounded-xl flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-slate-300 leading-relaxed">
              <span className="font-bold text-indigo-400">Authenticated successfully!</span> You are currently running the workspace in premium self-hosted mode. All progress data is syncing securely directly to your private Firestore database (Project ID: <code className="text-slate-100 font-mono font-bold bg-slate-900 px-1.5 py-0.5 rounded">{projectId}</code>).
            </div>
          </div>
        ) : (
          <div className="bg-amber-500/5 border border-amber-500/10 p-4 rounded-xl flex items-start gap-3">
            <Settings className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-slate-300 leading-relaxed font-sans">
              <span className="font-bold text-amber-400">Default Sandbox Mode.</span> Your data is securely hosted in our shared developer environment. If you want a private database you have 100% control over, configure your custom credentials below.
            </div>
          </div>
        )}

        {/* Configuration Form */}
        <form onSubmit={handleSaveCustomFirebase} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
                API Key <span className="text-rose-500 font-bold">*</span>
              </label>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
                Project ID <span className="text-rose-500 font-bold">*</span>
              </label>
              <input
                type="text"
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                placeholder="my-firebase-project-id"
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
                App ID <span className="text-rose-500 font-bold">*</span>
              </label>
              <input
                type="text"
                value={appId}
                onChange={(e) => setAppId(e.target.value)}
                placeholder="1:12345678:web:abcdef..."
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
                Auth Domain
              </label>
              <input
                type="text"
                value={authDomain}
                onChange={(e) => setAuthDomain(e.target.value)}
                placeholder="my-firebase-project.firebaseapp.com"
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
                Firestore Database ID
              </label>
              <input
                type="text"
                value={firestoreDatabaseId}
                onChange={(e) => setFirestoreDatabaseId(e.target.value)}
                placeholder="(default)"
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
                Storage Bucket
              </label>
              <input
                type="text"
                value={storageBucket}
                onChange={(e) => setStorageBucket(e.target.value)}
                placeholder="my-firebase-project.firebasestorage.app"
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30"
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
                Messaging Sender ID
              </label>
              <input
                type="text"
                value={messagingSenderId}
                onChange={(e) => setMessagingSenderId(e.target.value)}
                placeholder="123456789012"
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30"
              />
            </div>

          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-3">
            <button
              type="submit"
              className="flex-1 h-11 px-6 rounded-2xl text-xs font-black font-mono tracking-wider text-white bg-gradient-to-r from-indigo-500 via-indigo-400 to-blue-500 hover:from-indigo-400 hover:to-blue-400 active:scale-95 transition-all duration-150 ease-out flex items-center justify-center gap-2 cursor-pointer uppercase shadow-sm"
            >
              <Save className="w-4 h-4" />
              <span>Save & Connect Private Instance</span>
            </button>
            {isUsingCustomFirebase && (
              <button
                type="button"
                onClick={handleClearCustomFirebase}
                className="flex-1 h-11 px-6 rounded-2xl text-xs font-bold font-mono tracking-wider text-slate-200 bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-850 active:scale-95 transition-all duration-150 ease-out flex items-center justify-center gap-2 cursor-pointer uppercase"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Disconnect & Revert to Sandbox</span>
              </button>
            )}
          </div>
        </form>

        {/* Step-by-Step Setup Walkthrough guide */}
        <div className="bg-slate-900/40 border border-slate-900 p-5 rounded-2xl space-y-4">
          <h4 className="text-xs font-bold text-slate-200 font-mono uppercase tracking-wider flex items-center gap-2">
            <ExternalLink className="w-4 h-4 text-indigo-400" />
            Quick Walkthrough: Connect your own Firebase project in 3 steps
          </h4>
          <ol className="list-decimal pl-4 space-y-2 text-xs text-slate-400 leading-relaxed font-sans">
            <li>
              <strong>Create a Firebase project:</strong> Go to the{' '}
              <a 
                href="https://console.firebase.google.com/" 
                target="_blank" 
                rel="noreferrer" 
                className="text-indigo-400 hover:underline inline-flex items-center gap-0.5"
              >
                Firebase Console <ExternalLink className="w-3 h-3 inline" />
              </a>{' '}
              and click "Add project". Add a web application to copy your config snippet.
            </li>
            <li>
              <strong>Enable Services:</strong> Enable <strong>Firestore Database</strong> and <strong>Google Authentication</strong> in the console under "Build &gt; Authentication".
            </li>
            <li>
              <strong>Input credentials:</strong> Paste your credentials in the form fields above and click save. Remember to copy the secure <code>firestore.rules</code> file from the root folder of this workspace into your Firebase console's rules tab to keep your private data perfectly secure!
            </li>
          </ol>
        </div>
      </div>

      {/* Stats Summary Panel */}
      <div className="bg-slate-950 border border-slate-800/80 rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.3)]">
        <h3 className="font-bold text-lg text-white font-sans flex items-center gap-2 mb-6">
          <Star className="w-5 h-5 text-indigo-400" />
          Pre-interview Metrics
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-slate-900/40 border border-slate-800 p-4 rounded-2xl text-center">
            <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider block">Solved</span>
            <span className="text-2xl font-extrabold text-indigo-400 font-mono">{stats.totalSolved}</span>
            <span className="text-[10px] text-slate-400 block mt-1">out of 150</span>
          </div>

          <div className="bg-slate-900/40 border border-slate-800 p-4 rounded-2xl text-center">
            <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider block">Completed</span>
            <span className="text-2xl font-extrabold text-blue-400 font-mono">
              {stats.totalSolved > 0 ? Math.round((stats.totalSolved / 150) * 100) : 0}%
            </span>
            <span className="text-[10px] text-slate-400 block mt-1">curated syllabus</span>
          </div>

          <div className="bg-slate-900/40 border border-slate-800 p-4 rounded-2xl text-center">
            <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider block">Attempted</span>
            <span className="text-2xl font-extrabold text-amber-500 font-mono">{stats.totalAttempted}</span>
            <span className="text-[10px] text-slate-400 block mt-1">unsolved trials</span>
          </div>
        </div>
      </div>

    </div>
  );
};
