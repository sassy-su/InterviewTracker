import React from 'react';
import { useAuth, ProgressData } from '../context/AuthContext';
import { Award, Zap, CheckCircle2, TrendingUp, Sparkles, BookOpen } from 'lucide-react';
import { QUESTIONS_LIST } from '../data/questions';

interface DashboardViewProps {
  setView: (view: string) => void;
  setSelectedQuestionId: (id: string) => void;
  setTopicFilter: (topic: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ setView, setSelectedQuestionId, setTopicFilter }) => {
  const { profile, getStats, progress } = useAuth();
  const stats = getStats();

  const handleTopicClick = (category: string) => {
    setTopicFilter(category);
    setView('problems');
  };

  const handleRecentClick = (qId: string) => {
    setSelectedQuestionId(qId);
    setView('editor');
  };

  // Find recent solved or attempted questions
  const recentActivities = (Object.values(progress) as ProgressData[])
    .sort((a, b) => new Date(b.solvedAt).getTime() - new Date(a.solvedAt).getTime())
    .slice(0, 5)
    .map(activity => {
      const q = QUESTIONS_LIST.find(item => item.id === activity.questionId);
      return {
        ...activity,
        title: q?.title || 'Unknown Question',
        category: q?.category || 'General',
        difficulty: q?.difficulty || 'Medium'
      };
    });

  // Calculate Streak
  const calculateStreak = () => {
    const dates = (Object.values(progress) as ProgressData[])
      .filter(p => p.status === 'solved')
      .map(p => p.solvedAt.split('T')[0])
      .filter((value, index, self) => self.indexOf(value) === index) // Unique dates
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime()); // Latest first

    if (dates.length === 0) return 0;

    let streak = 0;
    const todayStr = new Date().toISOString().split('T')[0];
    const yesterdayStr = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    // If they haven't solved anything today or yesterday, streak is broken/0
    if (dates[0] !== todayStr && dates[0] !== yesterdayStr) {
      return 0;
    }

    let checkDate = new Date(dates[0]);
    for (let i = 0; i < dates.length; i++) {
      const current = new Date(dates[i]);
      const diffTime = Math.abs(checkDate.getTime() - current.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays <= 1) {
        streak++;
        checkDate = current;
      } else {
        break;
      }
    }
    return streak;
  };

  const streakCount = calculateStreak();

  return (
    <div className="space-y-8 animate-fade-in max-w-7xl mx-auto px-4 md:px-8 py-8">
      {/* Welcome Hero Panel with subtle gradient glow */}
      <div className="relative bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 border border-slate-900 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="space-y-3.5 relative z-10">
          <div className="flex items-center gap-2">
            <span className="bg-indigo-500/10 text-indigo-400 text-[10px] font-mono font-black tracking-widest px-3 py-1 rounded-full border border-indigo-500/20">
              DSA 150 SYLLABUS
            </span>
            <span className="flex items-center gap-1.5 text-xs text-amber-400 font-mono">
              <Sparkles className="w-3.5 h-3.5" /> Core Preparation
            </span>
          </div>
          <h2 className="text-[clamp(1.5rem,4.5vw,1.875rem)] font-black tracking-tight text-white font-sans">
            Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-blue-400">{profile?.displayName || 'Developer'}</span>
          </h2>
          <p className="text-slate-400 text-sm max-w-xl font-sans leading-relaxed">
            Ready to drill down on DSA patterns? Your progress is securely saved to your personal dashboard. Work through the 150 curated challenges to achieve interview-ready mastery.
          </p>
        </div>

        <div className="flex gap-4 relative z-10 w-full md:w-auto">
          {/* Solved Quick Metric */}
          <div className="bg-slate-900/30 backdrop-blur-md border border-slate-800/80 p-5 rounded-2xl flex-1 md:flex-initial min-w-[140px] text-center shadow-sm hover:border-slate-700 transition-all duration-150 ease-out">
            <span className="text-slate-500 text-[9px] font-mono uppercase tracking-widest block mb-1">Total Solved</span>
            <span className="text-4xl font-black text-white font-mono tracking-tight">{stats.totalSolved}</span>
            <span className="text-slate-500 text-[10px] block mt-1 font-mono font-semibold">/ 150 COMPLETED</span>
          </div>

          {/* Current Streak Quick Metric */}
          <div className="bg-slate-900/30 backdrop-blur-md border border-slate-800/80 p-5 rounded-2xl flex-1 md:flex-initial min-w-[140px] text-center shadow-sm hover:border-slate-700 transition-all duration-150 ease-out">
            <span className="text-slate-500 text-[9px] font-mono uppercase tracking-widest block mb-1">Active Streak</span>
            <span className="text-4xl font-black text-amber-400 font-mono tracking-tight flex items-center justify-center gap-1">
              <Zap className="w-6 h-6 fill-amber-400 text-amber-400" />
              {streakCount}
            </span>
            <span className="text-slate-500 text-[10px] block mt-1 font-mono font-semibold">DAYS ACTIVE</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Heatmap + Difficulty dials */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Columns: Heatmap + Topic Breakdown */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Consistency Heatmap Card */}
          <div className="bg-slate-950 border border-slate-900 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/[0.02] rounded-full blur-2xl pointer-events-none" />
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <div>
                <h3 className="font-bold text-lg text-white font-sans flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-indigo-400" />
                  Consistency Heatmap
                </h3>
                <p className="text-xs text-slate-500 font-mono mt-0.5">Your dynamic code commits over the past 180 days</p>
              </div>
              <div className="flex gap-2 items-center text-[10px] text-slate-400 font-mono bg-slate-900/40 border border-slate-850 px-3 py-1 rounded-lg">
                <span className="text-slate-500">Less</span>
                <span className="w-2.5 h-2.5 bg-slate-900 rounded-sm border border-slate-800" />
                <span className="w-2.5 h-2.5 bg-indigo-950 rounded-sm" />
                <span className="w-2.5 h-2.5 bg-indigo-800 rounded-sm" />
                <span className="w-2.5 h-2.5 bg-indigo-500 rounded-sm" />
                <span className="w-2.5 h-2.5 bg-indigo-300 rounded-sm" />
                <span className="text-slate-500">More</span>
              </div>
            </div>

            {/* Heatmap Grid container */}
            <div className="overflow-x-auto pb-2 scrollbar-thin">
              <div className="min-w-[700px] flex gap-2">
                {/* Visual day labels */}
                <div className="flex flex-col justify-around text-[9px] text-slate-500 font-mono pr-2 select-none h-[96px] pt-4">
                  <span>Mon</span>
                  <span>Wed</span>
                  <span>Fri</span>
                </div>

                 {/* Grid columns of 7 days */}
                <div className="flex-1 grid grid-flow-col grid-rows-7 gap-1.5 h-[96px]">
                  {stats.heatmap.map((day, idx) => {
                    let intensity = 'bg-slate-900/50 border border-slate-850/60';
                    if (day.count === 1) intensity = 'bg-indigo-950/80 text-transparent';
                    else if (day.count === 2) intensity = 'bg-indigo-850/80 text-transparent';
                    else if (day.count === 3) intensity = 'bg-indigo-600 text-transparent border border-indigo-500/20';
                    else if (day.count > 3) intensity = 'bg-indigo-400 text-transparent';

                    return (
                      <div
                        key={idx}
                        title={`${day.date}: ${day.count} solved`}
                        className={`w-3.5 h-3.5 rounded-sm transition-all duration-150 ease-out hover:scale-125 hover:ring-2 hover:ring-indigo-400 cursor-pointer ${intensity}`}
                      />
                    );
                  })}
                </div>
              </div>
              <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-3.5 px-8 select-none">
                <span>6 Months Ago</span>
                <span>3 Months Ago</span>
                <span>Today</span>
              </div>
            </div>
          </div>

          {/* Topic-Wise Progress Grid */}
          <div className="bg-slate-950 border border-slate-900 rounded-2xl p-6 shadow-2xl">
            <h3 className="font-bold text-lg text-white font-sans flex items-center gap-2 mb-6">
              <BookOpen className="w-5 h-5 text-indigo-400" />
              Pattern Analysis (Topic Progress)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {stats.topics.map((topic, index) => (
                <div 
                  key={index}
                  onClick={() => handleTopicClick(topic.category)}
                  className="bg-slate-900/10 hover:bg-slate-900/40 border border-slate-900 hover:border-slate-800 p-4 rounded-2xl cursor-pointer transition-all duration-150 ease-out hover:-translate-y-0.5 group"
                >
                  <div className="flex justify-between text-sm mb-2.5">
                    <span className="font-bold text-slate-200 group-hover:text-indigo-400 transition-colors duration-150 ease-out">{topic.category}</span>
                    <span className="font-mono text-xs text-slate-400">
                      <strong className="text-white font-bold">{topic.solved}</strong> <span className="text-slate-600">/</span> {topic.total}
                    </span>
                  </div>
                  <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-900">
                    <div 
                      className="bg-gradient-to-r from-indigo-500 to-blue-400 h-full rounded-full transition-all duration-150 ease-out" 
                      style={{ width: `${topic.percentage}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono mt-2">
                    <span>{topic.percentage}% Complete</span>
                    <span className="opacity-0 group-hover:opacity-100 text-indigo-400 transition-all duration-150 ease-out">Run Trials &rarr;</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right 1 Column: Difficulty dials + Recent logs */}
        <div className="space-y-8">
          
          {/* Difficulty breakdown card */}
          <div className="bg-slate-950 border border-slate-900 rounded-2xl p-6 shadow-2xl flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-lg text-white font-sans flex items-center gap-2 mb-6">
                <Award className="w-5 h-5 text-indigo-400" />
                Difficulty Breakdown
              </h3>

              <div className="space-y-5">
                {/* Easy Row */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-emerald-400 font-mono uppercase tracking-wider">Easy</span>
                    <span className="text-slate-300 font-mono">
                      <strong className="text-emerald-400 font-bold">{stats.difficulty.Easy.solved}</strong> <span className="text-slate-600">/</span> {stats.difficulty.Easy.total}
                    </span>
                  </div>
                  <div className="w-full bg-slate-900/50 h-2.5 rounded-full overflow-hidden border border-slate-900">
                    <div 
                      className="bg-emerald-500 h-full rounded-full" 
                      style={{ width: `${stats.difficulty.Easy.percentage}%` }}
                    />
                  </div>
                </div>

                {/* Medium Row */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-amber-400 font-mono uppercase tracking-wider">Medium</span>
                    <span className="text-slate-300 font-mono">
                      <strong className="text-amber-400 font-bold">{stats.difficulty.Medium.solved}</strong> <span className="text-slate-600">/</span> {stats.difficulty.Medium.total}
                    </span>
                  </div>
                  <div className="w-full bg-slate-900/50 h-2.5 rounded-full overflow-hidden border border-slate-900">
                    <div 
                      className="bg-amber-500 h-full rounded-full" 
                      style={{ width: `${stats.difficulty.Medium.percentage}%` }}
                    />
                  </div>
                </div>

                {/* Hard Row */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-rose-500 font-mono uppercase tracking-wider">Hard</span>
                    <span className="text-slate-300 font-mono">
                      <strong className="text-rose-500 font-bold">{stats.difficulty.Hard.solved}</strong> <span className="text-slate-600">/</span> {stats.difficulty.Hard.total}
                    </span>
                  </div>
                  <div className="w-full bg-slate-900/50 h-2.5 rounded-full overflow-hidden border border-slate-900">
                    <div 
                      className="bg-rose-500 h-full rounded-full" 
                      style={{ width: `${stats.difficulty.Hard.percentage}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Radial ratio info summary block */}
            <div className="border-t border-slate-900 pt-6 mt-6 flex justify-around items-center bg-slate-900/20 p-4 rounded-2xl border border-slate-900/50">
              <div className="text-center">
                <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider font-bold">SYLLABUS RATE</p>
                <span className="text-2xl font-black text-indigo-400 font-mono">
                  {stats.totalSolved > 0 ? Math.round((stats.totalSolved / 150) * 100) : 0}%
                </span>
                <p className="text-[9px] text-slate-400 font-mono uppercase">Completion</p>
              </div>
              <div className="h-8 w-px bg-slate-800/60" />
              <div className="text-center">
                <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider font-bold">SOLVE RATIO</p>
                <span className="text-2xl font-black text-blue-400 font-mono">
                  {stats.totalAttempted > 0 ? Math.round((stats.totalSolved / (stats.totalSolved + stats.totalAttempted)) * 100) : 0}%
                </span>
                <p className="text-[9px] text-slate-400 font-mono uppercase">Accuracy</p>
              </div>
            </div>
          </div>

          {/* Recent Activity Card */}
          <div className="bg-slate-950 border border-slate-900 rounded-2xl p-6 shadow-2xl">
            <h3 className="font-bold text-lg text-white font-sans flex items-center gap-2 mb-4">
              <CheckCircle2 className="w-5 h-5 text-indigo-400" />
              Recent Submissions
            </h3>

            {recentActivities.length === 0 ? (
              <div className="py-8 text-center text-slate-500 text-sm font-mono uppercase tracking-wider">
                No recent submissions.
              </div>
            ) : (
              <div className="space-y-3">
                {recentActivities.map((activity, idx) => {
                  const difficultyColor = 
                    activity.difficulty === 'Easy' ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/10' :
                    activity.difficulty === 'Medium' ? 'text-amber-400 bg-amber-500/10 border-amber-500/10' : 'text-rose-400 bg-rose-500/10 border-rose-500/10';

                  return (
                    <div 
                      key={idx}
                      onClick={() => handleRecentClick(activity.questionId)}
                      className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-900/30 border border-slate-900 hover:border-slate-800 cursor-pointer transition-all duration-150 ease-out group hover:bg-slate-900/50"
                    >
                      <div className="space-y-1 truncate max-w-[170px]">
                        <h4 className="text-xs font-bold text-slate-200 truncate group-hover:text-indigo-400 transition-colors duration-150 ease-out">{activity.title}</h4>
                        <span className="text-[9px] text-slate-500 font-mono block uppercase tracking-wider font-semibold">{activity.category}</span>
                      </div>
                      <div className="flex flex-col items-end gap-1.5 font-mono select-none">
                        <span className={`text-[9px] px-2.5 py-0.5 rounded-full font-bold border ${difficultyColor}`}>
                          {activity.difficulty}
                        </span>
                        <span className="text-[8px] text-slate-500 font-bold uppercase tracking-wider">{activity.language}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
