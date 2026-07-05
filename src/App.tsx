import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { ProblemsView } from './components/ProblemsView';
import { EditorView } from './components/EditorView';
import { ProfileView } from './components/ProfileView';
import { 
  Code, 
  Terminal, 
  CheckCircle2, 
  ChevronRight, 
  Sparkles, 
  Lock, 
  Flame, 
  BookOpen, 
  ShieldCheck, 
  Layers 
} from 'lucide-react';

function AppContent() {
  const { user, loading, signInWithGoogle } = useAuth();
  const [currentView, setView] = useState('problems');
  const [selectedQuestionId, setSelectedQuestionId] = useState('q1');
  const [topicFilter, setTopicFilter] = useState('All');

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-4">
        <div className="h-12 w-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 shadow-sm">
          <Terminal className="w-6 h-6 animate-pulse" />
        </div>
        <p className="text-xs text-slate-500 font-mono tracking-widest uppercase">Initializing Sandbox...</p>
      </div>
    );
  }

  if (!user) {
    // Elegant Landing page with Google OAuth Action
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col justify-between relative overflow-hidden text-slate-100">
        
        {/* Quiet elevation / no colored background glows */}

        {/* Minimal header */}
        <header className="px-6 py-6 border-b border-slate-900/40 flex justify-between items-center relative z-10">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 bg-slate-900 border border-slate-800 rounded-lg flex items-center justify-center text-slate-300">
              <Code className="w-4.5 h-4.5" />
            </div>
            <span className="font-bold text-base tracking-tight text-white font-sans">
              Interview<span className="text-slate-400 font-medium">Track</span>
            </span>
          </div>
          <button
            onClick={signInWithGoogle}
            className="flex items-center gap-2 text-xs font-semibold font-mono text-slate-400 hover:text-white bg-slate-900 border border-slate-800 px-3.5 py-1.5 rounded-lg transition"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Developer login</span>
          </button>
        </header>

        {/* Hero Area */}
        <main className="flex-1 max-w-6xl mx-auto px-6 py-12 md:py-20 flex flex-col lg:flex-row items-center gap-12 relative z-10 w-full">
          
          {/* Left Column: Core pitch */}
          <div className="flex-1 space-y-8 text-center lg:text-left">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1 text-[11px] font-mono text-slate-400 rounded-full">
                <Sparkles className="w-3 h-3" />
                <span>INTERVIEW PREPARATION PLATFORM</span>
              </div>
              <h1 className="text-[clamp(1.875rem,5.5vw,3rem)] font-extrabold text-white tracking-tight leading-[1.1] font-sans">
                Master Technical Rounds with <span className="text-indigo-400">Curated 150 Syllabus</span>
              </h1>
              <p className="text-slate-400 text-sm md:text-base max-w-xl mx-auto lg:mx-0 leading-relaxed font-sans">
                No subscription. No clutter. Just a pure, high-performance in-browser compilation workbench loaded with the 150 algorithms asked by top-tier tech companies.
              </p>
            </div>

            {/* Google Authentication Trigger */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <button
                onClick={signInWithGoogle}
                className="h-11 px-6 rounded-2xl text-xs font-black font-mono tracking-wider text-white bg-gradient-to-r from-indigo-500 via-indigo-400 to-blue-500 hover:from-indigo-400 hover:to-blue-400 active:scale-95 transition-all duration-150 ease-out flex items-center justify-center gap-2 cursor-pointer uppercase shadow-md"
              >
                <span>Sign In with Google to Start</span>
                <ChevronRight className="w-4.5 h-4.5 stroke-[2.5]" />
              </button>
            </div>

            {/* Brief bullet values */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-4 border-t border-slate-900/80 max-w-lg mx-auto lg:mx-0">
              <div className="space-y-1 text-center lg:text-left">
                <span className="text-white font-bold text-lg block font-sans">150 Questions</span>
                <span className="text-[10px] text-slate-500 font-mono uppercase">Full Curated Syllabus</span>
              </div>
              <div className="space-y-1 text-center lg:text-left">
                <span className="text-white font-bold text-lg block font-sans">Monaco Editor</span>
                <span className="text-[10px] text-slate-500 font-mono uppercase">VScode core engine</span>
              </div>
              <div className="space-y-1 text-center lg:text-left col-span-2 md:col-span-1">
                <span className="text-white font-bold text-lg block font-sans">4 Languages</span>
                <span className="text-[10px] text-slate-500 font-mono uppercase">JS, Py, C++, Java</span>
              </div>
            </div>
          </div>

          {/* Right Column: Visual app preview frame */}
          <div className="flex-1 w-full max-w-md bg-slate-900/40 border border-slate-850 p-6 rounded-2xl relative shadow-md">
            
            <div className="space-y-4">
              <div className="flex justify-between items-center text-xs font-mono text-slate-500 border-b border-slate-800 pb-3">
                <span className="flex items-center gap-1.5"><Terminal className="w-3.5 h-3.5 text-slate-400" /> main.js</span>
                <span>In-browser JS interpreter</span>
              </div>

              {/* Pseudo terminal editor container */}
              <pre className="text-xs font-mono text-slate-300 leading-relaxed space-y-1 bg-slate-950 p-4 rounded-lg overflow-x-auto border border-slate-900">
                <div><span className="text-slate-500">1</span> <span className="text-emerald-400">function</span> <span className="text-blue-400">twoSum</span>(nums, target) &#123;</div>
                <div><span className="text-slate-500">2</span>   <span className="text-emerald-400">const</span> map = <span className="text-emerald-400">new</span> <span className="text-amber-400">Map</span>();</div>
                <div><span className="text-slate-500">3</span>   <span className="text-emerald-400">for</span> (<span className="text-emerald-400">let</span> i = 0; i &lt; nums.length; i++) &#123;</div>
                <div><span className="text-slate-500">4</span>     <span className="text-emerald-400">const</span> complement = target - nums[i];</div>
                <div><span className="text-slate-500">5</span>     <span className="text-emerald-400">if</span> (map.<span className="text-blue-400">has</span>(complement)) &#123;</div>
                <div><span className="text-slate-500">6</span>       <span className="text-emerald-400">return</span> [map.<span className="text-blue-400">get</span>(complement), i];</div>
                <div><span className="text-slate-500">7</span>     &#125;</div>
                <div><span className="text-slate-500">8</span>     map.<span className="text-blue-400">set</span>(nums[i], i);</div>
                <div><span className="text-slate-500">9</span>   &#125;</div>
                <div><span className="text-slate-500">10</span> &#125;</div>
              </pre>

              {/* Dynamic stats features cards */}
              <div className="grid grid-cols-2 gap-3.5">
                <div className="bg-slate-950/80 border border-slate-850 p-3.5 rounded-xl text-center space-y-1">
                  <Flame className="w-5 h-5 text-amber-500 mx-auto" />
                  <span className="text-xs font-bold text-white block">Consistency Heatmap</span>
                  <span className="text-[9px] text-slate-500 font-mono uppercase">GitHub Commit Style</span>
                </div>
                <div className="bg-slate-950/80 border border-slate-850 p-3.5 rounded-xl text-center space-y-1">
                  <CheckCircle2 className="w-5 h-5 text-indigo-400 mx-auto" />
                  <span className="text-xs font-bold text-white block">Test Case Verification</span>
                  <span className="text-[9px] text-slate-500 font-mono uppercase">Run/Submit Evaluations</span>
                </div>
              </div>
            </div>
          </div>

        </main>

        {/* Clean minimal footer */}
        <footer className="border-t border-slate-900/60 py-6 px-6 text-center text-xs text-slate-600 font-mono relative z-10 flex flex-col sm:flex-row justify-between items-center gap-4 max-w-6xl mx-auto w-full">
          <div>&copy; 2026 InterviewTrack. Engineered for Interview Excellence.</div>
          <div className="flex gap-4">
            <span className="hover:text-slate-400 cursor-pointer">Syllabus</span>
            <span>&middot;</span>
            <span className="hover:text-slate-400 cursor-pointer">Security Sandbox</span>
          </div>
        </footer>

      </div>
    );
  }

  // Router matching views
  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <DashboardView 
            setView={setView} 
            setSelectedQuestionId={setSelectedQuestionId}
            setTopicFilter={setTopicFilter}
          />
        );
      case 'problems':
        return (
          <ProblemsView 
            setView={setView} 
            setSelectedQuestionId={setSelectedQuestionId}
            topicFilter={topicFilter}
            setTopicFilter={setTopicFilter}
          />
        );
      case 'editor':
        return (
          <EditorView 
            questionId={selectedQuestionId} 
            setView={setView} 
          />
        );
      case 'profile':
        return (
          <ProfileView 
            setView={setView} 
          />
        );
      default:
        return (
          <ProblemsView 
            setView={setView} 
            setSelectedQuestionId={setSelectedQuestionId}
            topicFilter={topicFilter}
            setTopicFilter={setTopicFilter}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#070a13] text-slate-100 flex flex-col">
      <Header currentView={currentView} setView={setView} />
      <div className="flex-1">
        {renderView()}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
