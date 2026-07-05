import React, { useState, useEffect } from 'react';
import { useAuth, ProgressData } from '../context/AuthContext';
import { QUESTIONS_LIST, BasicQuestion } from '../data/questions';
import { Search, Filter, Check, HelpCircle, Code, ChevronRight, X, Play, ArrowUpDown, Activity, Target, Flame, Sparkles, Cpu } from 'lucide-react';

interface ProblemsViewProps {
  setView: (view: string) => void;
  setSelectedQuestionId: (id: string) => void;
  topicFilter: string;
  setTopicFilter: (topic: string) => void;
}

export const ProblemsView: React.FC<ProblemsViewProps> = ({ 
  setView, 
  setSelectedQuestionId, 
  topicFilter, 
  setTopicFilter 
}) => {
  const { progress } = useAuth();
  const [search, setSearch] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | 'Easy' | 'Medium' | 'Hard'>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Solved' | 'Attempted' | 'Todo'>('All');
  const [sortBy, setSortBy] = useState<'default' | 'difficulty-asc' | 'difficulty-desc' | 'title-asc'>('default');

  // Categories list derived dynamically from the full questions list
  const categories = ['All', ...Array.from(new Set(QUESTIONS_LIST.map(q => q.category)))];

  // Apply filtering logic
  const filteredQuestions = QUESTIONS_LIST.filter(q => {
    const matchesSearch = q.title.toLowerCase().includes(search.toLowerCase());
    const matchesDifficulty = difficultyFilter === 'All' || q.difficulty === difficultyFilter;
    const matchesCategory = topicFilter === 'All' || q.category === topicFilter;
    
    const userProgress = progress[q.id];
    let matchesStatus = true;
    if (statusFilter === 'Solved') {
      matchesStatus = userProgress?.status === 'solved';
    } else if (statusFilter === 'Attempted') {
      matchesStatus = userProgress?.status === 'attempted';
    } else if (statusFilter === 'Todo') {
      matchesStatus = !userProgress || userProgress.status !== 'solved';
    }

    return matchesSearch && matchesDifficulty && matchesCategory && matchesStatus;
  });

  // Sort weighting for Difficulty
  const difficultyWeight = {
    'Easy': 1,
    'Medium': 2,
    'Hard': 3
  };

  // Sort filtered questions
  const sortedQuestions = [...filteredQuestions].sort((a, b) => {
    if (sortBy === 'difficulty-asc') {
      return difficultyWeight[a.difficulty] - difficultyWeight[b.difficulty];
    }
    if (sortBy === 'difficulty-desc') {
      return difficultyWeight[b.difficulty] - difficultyWeight[a.difficulty];
    }
    if (sortBy === 'title-asc') {
      return a.title.localeCompare(b.title);
    }
    return 0; // keeps default sequence (1 to 150)
  });

  const handleSelectQuestion = (id: string) => {
    setSelectedQuestionId(id);
    setView('editor');
  };

  const getDifficultyStyles = (difficulty: 'Easy' | 'Medium' | 'Hard') => {
    switch (difficulty) {
      case 'Easy':
        return 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20';
      case 'Medium':
        return 'text-amber-400 bg-amber-500/10 border border-amber-500/20';
      case 'Hard':
        return 'text-rose-400 bg-rose-500/10 border border-rose-500/20';
    }
  };

  // Calculate metrics for live impact dashboard
  const userSolvedArray = (Object.values(progress) as ProgressData[]).filter(p => p.status === 'solved');
  const solvedCount = userSolvedArray.length;
  
  // Calculate Impact Index Score
  // Easy = 10, Medium = 30, Hard = 50
  const impactIndex = userSolvedArray.reduce((acc, curr) => {
    const q = QUESTIONS_LIST.find(item => item.id === curr.questionId);
    if (!q) return acc;
    if (q.difficulty === 'Easy') return acc + 10;
    if (q.difficulty === 'Medium') return acc + 30;
    if (q.difficulty === 'Hard') return acc + 50;
    return acc;
  }, 0);

  // Calculate Streak
  const calculateStreak = () => {
    const dates = userSolvedArray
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
    <div className="space-y-6 max-w-7xl mx-auto px-4 md:px-8 py-8 animate-fade-in">
      
      {/* Real-Time Impact Dashboard Header Panel */}
      <div className="relative bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 border border-slate-900 p-6 rounded-2xl overflow-hidden shadow-2xl">
        {/* Glow Effects */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6">
          <div className="space-y-3">
            <h2 className="text-[clamp(1.25rem,4vw,1.5rem)] font-black text-white font-sans tracking-tight flex items-center gap-2">
              <Code className="w-6 h-6 text-indigo-400" />
              Curated <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-blue-400 font-extrabold">150 Syllabus</span>
            </h2>
            <p className="text-slate-400 text-xs md:text-sm max-w-2xl font-sans leading-relaxed">
              High-performance browser sandbox with instant compilation, custom evaluations, and granular algorithm analysis.
            </p>
          </div>
          
          {/* Key Impact Stats Block */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full xl:w-auto">
            {/* Impact index / Score */}
            <div className="bg-slate-900/30 backdrop-blur-md border border-slate-800/80 p-3.5 rounded-2xl flex flex-col justify-center min-w-[120px] shadow-sm hover:border-slate-700 transition-all duration-150 ease-out">
              <span className="text-[9px] text-slate-500 font-mono uppercase tracking-widest block mb-1 font-bold">Impact Score</span>
              <span className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-blue-400 font-mono flex items-center gap-1">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                {impactIndex}
              </span>
              <span className="text-[8px] text-slate-600 font-mono font-bold">WEIGHTED POINTS</span>
            </div>

            {/* Solved Count */}
            <div className="bg-slate-900/30 backdrop-blur-md border border-slate-800/80 p-3.5 rounded-2xl flex flex-col justify-center min-w-[120px] shadow-sm hover:border-slate-700 transition-all duration-150 ease-out">
              <span className="text-[9px] text-slate-500 font-mono uppercase tracking-widest block mb-1 font-bold">Syllabus Solved</span>
              <span className="text-lg font-black text-slate-200 font-mono">
                {solvedCount} <span className="text-slate-600 text-xs">/ 150</span>
              </span>
              <div className="w-full bg-slate-950 h-1 rounded-full mt-1.5 overflow-hidden border border-slate-900">
                <div className="bg-gradient-to-r from-indigo-500 to-blue-400 h-full rounded-full" style={{ width: `${(solvedCount / 150) * 100}%` }} />
              </div>
            </div>

            {/* Active Streak */}
            <div className="bg-slate-900/30 backdrop-blur-md border border-slate-800/80 p-3.5 rounded-2xl flex flex-col justify-center min-w-[120px] shadow-sm hover:border-slate-700 transition-all duration-150 ease-out">
              <span className="text-[9px] text-slate-500 font-mono uppercase tracking-widest block mb-1 font-bold">Active Streak</span>
              <span className="text-lg font-black text-amber-400 font-mono flex items-center gap-1">
                <Flame className="w-4 h-4 fill-amber-500 text-amber-500" />
                {streakCount} <span className="text-slate-500 text-[10px] font-sans">days</span>
              </span>
              <span className="text-[8px] text-slate-600 font-mono font-bold">CONSISTENCY</span>
            </div>

            {/* Current Matching Filter Items */}
            <div className="bg-slate-900/30 backdrop-blur-md border border-slate-800/80 p-3.5 rounded-2xl flex flex-col justify-center min-w-[120px] shadow-sm hover:border-slate-700 transition-all duration-150 ease-out">
              <span className="text-[9px] text-slate-500 font-mono uppercase tracking-widest block mb-1 font-bold">Matching Grid</span>
              <span className="text-lg font-black text-blue-400 font-mono flex items-center gap-1">
                <Target className="w-4 h-4 text-blue-400" />
                {filteredQuestions.length}
              </span>
              <span className="text-[8px] text-slate-600 font-mono font-bold">FILTERED ITEMS</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Control Box */}
      <div className="bg-slate-950 border border-slate-900 rounded-2xl p-5 md:p-6 space-y-5 shadow-2xl">
        
        {/* Search & Difficulty / Status Filter row */}
        <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center">
          
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500" />
            <input
              type="text"
              placeholder="Search problem title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-11 bg-slate-900/60 border border-slate-900 rounded-2xl pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/10 font-sans transition-all"
            />
            {search && (
              <button 
                onClick={() => setSearch('')}
                className="absolute right-1 top-1/2 -translate-y-1/2 h-11 w-11 flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Difficulty pills row */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider hidden md:inline mr-1 font-bold">Difficulty:</span>
            {['All', 'Easy', 'Medium', 'Hard'].map((diff) => (
              <button
                key={diff}
                onClick={() => setDifficultyFilter(diff as any)}
                className={`h-11 px-4 rounded-2xl text-xs font-mono font-bold tracking-wider uppercase cursor-pointer transition-all duration-150 ease-out flex items-center justify-center ${
                  difficultyFilter === diff
                    ? 'bg-indigo-600 text-white font-black shadow-sm'
                    : 'bg-slate-900/40 text-slate-400 border border-slate-900 hover:text-white hover:bg-slate-900/80'
                }`}
              >
                {diff}
              </button>
            ))}
          </div>

          {/* Status pills row */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider hidden md:inline mr-1 font-bold">Status:</span>
            {['All', 'Solved', 'Attempted', 'Todo'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status as any)}
                className={`h-11 px-4 rounded-2xl text-xs font-mono font-bold tracking-wider uppercase cursor-pointer transition-all duration-150 ease-out flex items-center justify-center ${
                  statusFilter === status
                    ? 'bg-slate-800 text-indigo-400 border border-slate-700/50 shadow-sm'
                    : 'bg-slate-900/40 text-slate-400 border border-slate-900 hover:text-white hover:bg-slate-900/80'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {/* Sort selection dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider hidden md:inline mr-1 font-bold">Sort By:</span>
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-slate-900/80 border border-slate-900 rounded-2xl px-4 h-11 text-xs font-semibold text-slate-200 outline-none cursor-pointer focus:border-slate-700 focus:ring-1 focus:ring-slate-850/30 transition-all appearance-none pr-9 font-sans"
              >
                <option value="default" className="bg-slate-950">Curated Order</option>
                <option value="difficulty-asc" className="bg-slate-950">Difficulty: Easy to Hard</option>
                <option value="difficulty-desc" className="bg-slate-950">Difficulty: Hard to Easy</option>
                <option value="title-asc" className="bg-slate-950">Title: A to Z</option>
              </select>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                <ArrowUpDown className="w-3 h-3" />
              </div>
            </div>
          </div>

        </div>

        {/* Categories scrollable rail */}
        <div className="border-t border-slate-900 pt-4">
          <div className="flex items-center gap-2 mb-2.5">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider font-bold">Filter by Topic Pattern</span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin select-none">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setTopicFilter(category)}
                className={`px-4 h-11 rounded-2xl text-xs font-bold whitespace-nowrap cursor-pointer transition-all duration-150 ease-out flex items-center justify-center ${
                  topicFilter === category
                    ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 font-black'
                    : 'bg-slate-900/10 text-slate-400 border border-slate-900 hover:text-white hover:bg-slate-900/60'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* Problems List Table */}
      <div className="bg-slate-950 border border-slate-900 rounded-2xl overflow-hidden shadow-2xl">
        
        {filteredQuestions.length === 0 ? (
          <div className="py-20 text-center text-slate-500 space-y-4">
            <HelpCircle className="w-10 h-10 mx-auto text-slate-600" />
            <p className="text-sm font-semibold text-slate-300">No questions match your current filters.</p>
            <button 
              onClick={() => {
                setSearch('');
                setDifficultyFilter('All');
                setTopicFilter('All');
                setStatusFilter('All');
                setSortBy('default');
              }}
              className="h-11 px-6 rounded-2xl text-xs font-bold font-mono tracking-wider text-indigo-400 bg-slate-900 border border-slate-800 hover:border-indigo-500/30 active:scale-95 transition-all duration-150 ease-out inline-flex items-center justify-center gap-2 cursor-pointer uppercase"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-900 text-[10px] text-slate-500 font-mono uppercase tracking-wider bg-slate-900/10">
                  <th className="py-4 px-6 w-16 text-center font-bold">Status</th>
                  <th className="py-4 px-4 font-bold">Title</th>
                  <th className="py-4 px-4 font-bold">Category Pattern</th>
                  <th className="py-4 px-4 w-28 font-bold">Difficulty</th>
                  <th className="py-4 px-6 w-24 text-right font-bold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900">
                {sortedQuestions.map((q) => {
                  const userProgress = progress[q.id];
                  const isSolved = userProgress?.status === 'solved';
                  const isAttempted = userProgress?.status === 'attempted';
                  const originalIdx = QUESTIONS_LIST.findIndex(item => item.id === q.id);

                  return (
                    <tr 
                      key={q.id}
                      onClick={() => handleSelectQuestion(q.id)}
                      className="group hover:bg-slate-900/10 transition-colors cursor-pointer"
                    >
                      {/* Status indicator checkbox icon */}
                      <td className="py-3.5 px-6 text-center" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-center">
                          {isSolved ? (
                            <div className="w-5 h-5 rounded-full bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                              <Check className="w-3 h-3 stroke-[3]" />
                            </div>
                          ) : isAttempted ? (
                            <div className="w-5 h-5 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500" title="Attempted">
                              <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            </div>
                          ) : (
                            <div className="w-5 h-5 rounded-full border border-slate-900 group-hover:border-slate-800 transition-colors" />
                          )}
                        </div>
                      </td>

                      {/* Title & sequence index */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span className="text-slate-600 font-mono text-xs w-6">{originalIdx + 1}.</span>
                          <span className="text-sm font-bold text-slate-200 group-hover:text-indigo-400 transition-colors duration-150 ease-out">
                            {q.title}
                          </span>
                        </div>
                      </td>

                      {/* Category Label */}
                      <td className="py-3.5 px-4 text-slate-400 text-xs font-mono">
                        <span className="bg-slate-900/40 border border-slate-900 px-3 py-1 rounded-2xl text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          {q.category}
                        </span>
                      </td>

                      {/* Difficulty Pills */}
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center gap-1.5 text-[9px] font-mono font-bold uppercase px-2.5 py-1 rounded-full border ${getDifficultyStyles(q.difficulty)}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            q.difficulty === 'Easy' ? 'bg-emerald-400' :
                            q.difficulty === 'Medium' ? 'bg-amber-400' : 'bg-rose-400'
                          }`} />
                          {q.difficulty}
                        </span>
                      </td>

                      {/* Solve Action trigger button */}
                      <td className="py-2.5 px-4 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectQuestion(q.id);
                          }}
                          className="h-11 px-4 inline-flex items-center justify-center gap-1.5 text-xs text-slate-400 bg-slate-900 border border-slate-900/60 group-hover:border-indigo-500/20 rounded-xl group-hover:text-indigo-400 font-mono font-bold uppercase transition-all duration-150 ease-out cursor-pointer"
                        >
                          <span>{isSolved ? 'Review' : 'Solve'}</span>
                          <ChevronRight className="w-3.5 h-3.5 transform group-hover:translate-x-0.5 transition-transform duration-150 ease-out" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
