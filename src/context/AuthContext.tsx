import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  User as FirebaseUser, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth';
import { 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  getDocs, 
  Timestamp 
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { QUESTIONS_LIST, BasicQuestion } from '../data/questions';

export interface ProgressData {
  questionId: string;
  status: 'solved' | 'attempted';
  solvedAt: string; // ISO date-time
  code: string;
  language: string;
}

export interface UserProfile {
  userId: string;
  displayName: string;
  email: string;
  photoURL: string;
  createdAt: string;
  preferredLanguage?: string;
}

interface DifficultyStats {
  solved: number;
  total: number;
  percentage: number;
}

interface TopicStats {
  category: string;
  solved: number;
  total: number;
  percentage: number;
}

interface HeatmapDay {
  date: string; // "YYYY-MM-DD"
  count: number;
}

interface AuthContextType {
  user: FirebaseUser | null;
  profile: UserProfile | null;
  loading: boolean;
  progress: Record<string, ProgressData>;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  updateQuestionProgress: (
    questionId: string, 
    status: 'solved' | 'attempted', 
    code: string, 
    language: string
  ) => Promise<void>;
  getStats: () => {
    totalSolved: number;
    totalAttempted: number;
    difficulty: {
      Easy: DifficultyStats;
      Medium: DifficultyStats;
      Hard: DifficultyStats;
    };
    topics: TopicStats[];
    heatmap: HeatmapDay[];
  };
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [progress, setProgress] = useState<Record<string, ProgressData>>({});
  const [loading, setLoading] = useState(true);

  // Sign In with Google
  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const firebaseUser = result.user;
      
      // Save/update user profile in firestore
      const userRef = doc(db, 'users', firebaseUser.uid);
      const userDoc = await getDoc(userRef);

      const profileData: UserProfile = {
        userId: firebaseUser.uid,
        displayName: firebaseUser.displayName || 'Developer',
        email: firebaseUser.email || '',
        photoURL: firebaseUser.photoURL || '',
        createdAt: userDoc.exists() ? userDoc.data().createdAt : new Date().toISOString(),
        preferredLanguage: userDoc.exists() ? userDoc.data().preferredLanguage : 'javascript'
      };

      try {
        await setDoc(userRef, profileData);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${firebaseUser.uid}`);
      }

      setProfile(profileData);
    } catch (error) {
      console.error('Google Sign In Error:', error);
    }
  };

  // Sign Out
  const signOutUser = async () => {
    try {
      await signOut(auth);
      setProfile(null);
      setProgress({});
    } catch (error) {
      console.error('Sign Out Error:', error);
    }
  };

  // Sync / load progress subcollection for the logged-in user
  const loadUserProgress = async (userId: string) => {
    const progressPath = `users/${userId}/progress`;
    try {
      const querySnapshot = await getDocs(collection(db, progressPath));
      const fetchedProgress: Record<string, ProgressData> = {};
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        fetchedProgress[doc.id] = {
          questionId: data.questionId,
          status: data.status,
          solvedAt: data.solvedAt,
          code: data.code,
          language: data.language,
        };
      });
      setProgress(fetchedProgress);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, progressPath);
    }
  };

  // Save progress / mark question solved or attempted
  const updateQuestionProgress = async (
    questionId: string, 
    status: 'solved' | 'attempted', 
    code: string, 
    language: string
  ) => {
    if (!user) return;

    const currentProgress = progress[questionId];
    // If already marked as solved, do not downgrade to attempted
    if (currentProgress?.status === 'solved' && status === 'attempted') {
      return;
    }

    const path = `users/${user.uid}/progress/${questionId}`;
    const solvedAt = new Date().toISOString();

    const progressData: ProgressData = {
      questionId,
      status,
      solvedAt,
      code,
      language
    };

    try {
      await setDoc(doc(db, `users/${user.uid}/progress`, questionId), progressData);
      // Update state locally
      setProgress(prev => ({
        ...prev,
        [questionId]: progressData
      }));
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  // Listen to Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        // Load Profile
        const userRef = doc(db, 'users', firebaseUser.uid);
        try {
          const userDoc = await getDoc(userRef);
          if (userDoc.exists()) {
            setProfile(userDoc.data() as UserProfile);
          } else {
            // Profile fallback
            const fallbackProfile: UserProfile = {
              userId: firebaseUser.uid,
              displayName: firebaseUser.displayName || 'Developer',
              email: firebaseUser.email || '',
              photoURL: firebaseUser.photoURL || '',
              createdAt: new Date().toISOString(),
              preferredLanguage: 'javascript'
            };
            await setDoc(userRef, fallbackProfile);
            setProfile(fallbackProfile);
          }
        } catch (err) {
          console.error('Error fetching user profile:', err);
        }

        // Load progress
        await loadUserProgress(firebaseUser.uid);
      } else {
        setProfile(null);
        setProgress({});
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Compute stats for Dashboard
  const getStats = () => {
    const solvedQuestions = (Object.values(progress) as ProgressData[]).filter(p => p.status === 'solved');
    const attemptedQuestions = (Object.values(progress) as ProgressData[]).filter(p => p.status === 'attempted');

    const totalSolved = solvedQuestions.length;
    const totalAttempted = attemptedQuestions.length;

    // Difficulty breakdown
    const diffMap = {
      Easy: { solved: 0, total: 0 },
      Medium: { solved: 0, total: 0 },
      Hard: { solved: 0, total: 0 }
    };

    // Topic wise progress
    const topicMap: Record<string, { solved: 0; total: 0 }> = {};

    QUESTIONS_LIST.forEach((q) => {
      // Difficulty
      diffMap[q.difficulty].total += 1;
      const isSolved = progress[q.id]?.status === 'solved';
      if (isSolved) {
        diffMap[q.difficulty].solved += 1;
      }

      // Topic
      if (!topicMap[q.category]) {
        topicMap[q.category] = { solved: 0, total: 0 };
      }
      topicMap[q.category].total += 1;
      if (isSolved) {
        topicMap[q.category].solved += 1;
      }
    });

    const difficulty = {
      Easy: {
        solved: diffMap.Easy.solved,
        total: diffMap.Easy.total,
        percentage: diffMap.Easy.total > 0 ? Math.round((diffMap.Easy.solved / diffMap.Easy.total) * 100) : 0
      },
      Medium: {
        solved: diffMap.Medium.solved,
        total: diffMap.Medium.total,
        percentage: diffMap.Medium.total > 0 ? Math.round((diffMap.Medium.solved / diffMap.Medium.total) * 100) : 0
      },
      Hard: {
        solved: diffMap.Hard.solved,
        total: diffMap.Hard.total,
        percentage: diffMap.Hard.total > 0 ? Math.round((diffMap.Hard.solved / diffMap.Hard.total) * 100) : 0
      }
    };

    const topics: TopicStats[] = Object.entries(topicMap).map(([category, data]) => ({
      category,
      solved: data.solved,
      total: data.total,
      percentage: data.total > 0 ? Math.round((data.solved / data.total) * 100) : 0
    }));

    // Consistency heatmap for the last 6 months (approx 180 days)
    const heatmap: HeatmapDay[] = [];
    const dateCountMap: Record<string, number> = {};

    // Group progress by date
    (Object.values(progress) as ProgressData[]).forEach((p) => {
      if (p.status === 'solved') {
        const dateStr = p.solvedAt.split('T')[0];
        dateCountMap[dateStr] = (dateCountMap[dateStr] || 0) + 1;
      }
    });

    // Generate 180 days of heatmap
    const today = new Date();
    for (let i = 180; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      heatmap.push({
        date: dateStr,
        count: dateCountMap[dateStr] || 0
      });
    }

    return {
      totalSolved,
      totalAttempted,
      difficulty,
      topics,
      heatmap
    };
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      profile, 
      loading, 
      progress, 
      signInWithGoogle, 
      signOutUser, 
      updateQuestionProgress,
      getStats
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
