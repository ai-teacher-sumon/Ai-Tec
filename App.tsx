import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Youtube, 
  BookOpen, 
  FileText, 
  GraduationCap, 
  HelpCircle, 
  ChevronRight, 
  ArrowLeft, 
  ExternalLink,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Clock,
  LayoutDashboard,
  Bell,
  Eye,
  EyeOff,
  Calculator,
  DollarSign,
  Coins,
  History,
  Eraser,
  Percent,
  PlusCircle,
  Divide,
  Minus,
  Plus,
  Equal,
  Delete,
  Video,
  Copy,
  Hash,
  Type as TypeIcon,
  Tag,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { 
  generateEducationalContent, 
  generateMCQs, 
  getCurrencyRate, 
  generateContentMetadata, 
  generateImageEditingPrompt,
  getMultimodalVoiceResponse
} from './lib/gemini';
import { getSimpleTTS as getGoogleTTS } from './lib/tts';
import { Camera, Image as ImageIcon, Sparkles, Wand2, RefreshCcw } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Helper for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Types
type ViewState = 'home' | 'guide' | 'short-read' | 'exam-prep' | 'mcq' | 'age-calc' | 'math-calc' | 'currency-conv' | 'content-creation' | 'photo-gen' | 'voice-chat';

interface Question {
  question: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
}

const USER_PHOTO = "https://i.ibb.co/Lkv3Krt/image.jpg";

const CLASSES = [
  'প্রথম শ্রেণী', 'দ্বিতীয় শ্রেণী', 'তৃতীয় শ্রেণী', 'চতুর্থ শ্রেণী', 'পঞ্চম শ্রেণী',
  'ষষ্ঠ শ্রেণী', 'সপ্তম শ্রেণী', 'অষ্টম শ্রেণী', 'নবম শ্রেণী', 'দশম শ্রেণী',
  'একাদশ শ্রেণী', 'দ্বাদশ শ্রেণী'
];

const YT_LINK = "https://youtube.com/@tomteczone?si=iJzET3PGsmG8SaBO";

// Components
const Navbar = ({ onViewChange }: { onViewChange: (v: ViewState) => void }) => (
  <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between h-16 items-center">
        <div 
          className="flex items-center gap-2 cursor-pointer"
          onClick={() => onViewChange('home')}
        >
          <div className="bg-blue-600 p-2 rounded-xl">
            <GraduationCap className="text-white w-6 h-6" />
          </div>
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
            AI Teacher
          </span>
        </div>
        
        <div className="hidden md:flex items-center gap-6">
          <a 
            href={YT_LINK} 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-gray-600 hover:text-red-600 transition-colors font-medium"
          >
            <Youtube className="w-5 h-5" />
            <span>Tom Tec Zone</span>
          </a>
          <a 
            href={YT_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-red-600 text-white px-4 py-2 rounded-full text-sm font-semibold hover:bg-red-700 transition-all shadow-md active:scale-95"
          >
            সাবস্ক্রাইব করুন
          </a>
        </div>
      </div>
    </div>
  </nav>
);

const Footer = () => (
  <footer className="bg-gray-50 border-t border-gray-200 py-12 mt-auto">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-gray-600">
      <div className="flex flex-col items-center gap-6">
        <div className="flex items-center gap-2 text-xl font-bold text-gray-900">
          <GraduationCap className="w-6 h-6 text-blue-600" />
          <span>AI Teacher</span>
        </div>
        <p className="max-w-md">নতুন নতুন আপডেট পেতে এবং শিক্ষনীয় ভিডিও দেখতে আমাদের ইউটিউব চ্যানেলটি সাবস্ক্রাইব করুন।</p>
        <a 
          href={YT_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 bg-white border-2 border-red-600 text-red-600 px-8 py-3 rounded-2xl font-bold hover:bg-red-50 transition-all shadow-sm group"
        >
          <Youtube className="w-6 h-6 group-hover:scale-110 transition-transform" />
          <span>Tom Tec Zone YouTube</span>
          <ExternalLink className="w-4 h-4" />
        </a>
        <p className="text-sm opacity-50">© {new Date().getFullYear()} AI Teacher by Tom Tec Zone. All rights reserved.</p>
      </div>
    </div>
  </footer>
);

interface SubscriberLockProps {
  children: React.ReactNode;
  isSubscribed: boolean;
  isUnlocking: boolean;
  unlockingTimer: number;
  handleUnlock: () => void;
}

const SubscriberLock = ({ children, isSubscribed, isUnlocking, unlockingTimer, handleUnlock }: SubscriberLockProps) => {
  if (isSubscribed) return <>{children}</>;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto py-12 px-4"
    >
      <div className="bg-white rounded-[3rem] p-10 md:p-16 shadow-2xl border-4 border-red-50 text-center space-y-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-red-50 rounded-full -mr-16 -mt-16 blur-3xl opacity-50"></div>
        
        <div className="relative">
          <div className="w-24 h-24 bg-red-100 rounded-[2rem] flex items-center justify-center mx-auto mb-6 rotate-12">
            <Youtube className="w-12 h-12 text-red-600 -rotate-12" />
          </div>
          <h2 className="text-3xl font-black text-gray-900 leading-tight">
            চ্যানেলটি সাবস্ক্রাইব করে <br/> <span className="text-red-600">অপশনটি আনলক করুন</span>
          </h2>
          <p className="text-gray-500 mt-4 leading-relaxed font-medium">
            এই স্পেশাল ফিচারটি অ্যাক্সেস করতে প্রথমে আমাদের ইউটিউব চ্যানেলটি সাবস্ক্রাইব করুন। সাবস্ক্রাইব করার ১৫ সেকেন্ড পর এটি অটোমেটিক আনলক হয়ে যাবে।
          </p>
        </div>

        <div className="space-y-4">
          <button 
            onClick={handleUnlock}
            disabled={isUnlocking}
            className={cn(
              "w-full flex items-center justify-center gap-3 py-6 rounded-[2rem] font-black text-xl transition-all shadow-xl active:scale-95",
              isUnlocking 
                ? "bg-gray-100 text-gray-400 cursor-not-allowed" 
                : "bg-red-600 text-white hover:bg-red-700 shadow-red-200"
            )}
          >
            {isUnlocking ? (
              <>
                <Clock className="w-6 h-6 animate-spin" />
                <span>আনলক হচ্ছে... {unlockingTimer}s</span>
              </>
            ) : (
              <>
                <Youtube className="w-7 h-7" />
                <span>সাবস্ক্রাইব করুন</span>
              </>
            )}
          </button>
          <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Tom Tec Zone YouTube channel</p>
        </div>

        <div className="pt-8 border-t border-gray-50 flex items-center justify-center gap-6">
          <div className="flex items-center gap-2 text-xs font-bold text-gray-400">
            <CheckCircle2 className="w-4 h-4 text-green-500" />
            সেফ অ্যান্ড সিকিউর
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-gray-400">
            <CheckCircle2 className="w-4 h-4 text-green-500" />
            ২৪/৭ সাপোর্ট
          </div>
        </div>
      </div>
    </motion.div>
  );
};

interface PromoOverlayProps {
  showPromo: boolean;
  setShowPromo: (show: boolean) => void;
}

const PromoOverlay = ({ showPromo, setShowPromo }: PromoOverlayProps) => (
  <AnimatePresence>
    {showPromo && (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      >
        <motion.div 
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          className="bg-white rounded-[2rem] max-w-[360px] w-full overflow-visible shadow-2xl relative"
        >
          <button 
            onClick={() => setShowPromo(false)}
            className="absolute -top-3 -right-3 z-[210] p-3 bg-white hover:bg-gray-50 rounded-full shadow-xl border border-gray-100 transition-all active:scale-90 group"
          >
            <XCircle className="w-6 h-6 text-red-600 group-hover:scale-110 transition-transform" />
          </button>
          
          <div className="rounded-t-[2rem] overflow-hidden">
            <div className="aspect-video bg-gray-900 flex items-center justify-center relative group">
              <img 
                src="https://img.youtube.com/vi/iJzET3PGsmG8/maxresdefault.jpg" 
                alt="Promo Thumbnail"
                className="w-full h-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-all flex items-center justify-center">
                <a 
                  href={YT_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-red-600 p-4 rounded-full shadow-2xl shadow-red-500/50 scale-100 hover:scale-110 active:scale-95 transition-transform"
                >
                  <Youtube className="w-10 h-10 text-white" />
                </a>
              </div>
            </div>
          </div>

          <div className="p-6 text-center space-y-4">
            <h3 className="text-xl font-black text-gray-900 leading-tight">নতুন গাইড এবং <br/> <span className="text-red-500">স্পেশাল ভিডিও দেখুন!</span></h3>
            <p className="text-sm text-gray-500 font-medium leading-relaxed">আমাদের ইউটিউব চ্যানেলে আপনার জন্য গুরুত্বপূর্ণ সব ভিডিও শেয়ার করা হয়। আজই সাবস্ক্রাইব করুন!</p>
            
            <div className="pt-2">
              <a 
                href={YT_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-red-600 text-white px-8 py-4 rounded-2xl font-black text-lg hover:bg-red-700 shadow-xl shadow-red-100 hover:-translate-y-1 transition-all w-full justify-center"
              >
                <Youtube className="w-6 h-6" />
                <span>সাবস্ক্রাইব করুন</span>
              </a>
            </div>
          </div>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

interface HistoryOverlayProps {
  showHistory: boolean;
  setShowHistory: (show: boolean) => void;
  history: any[];
  setContent: (content: string) => void;
  setSubject: (subject: string) => void;
  setView: (view: ViewState) => void;
}

const HistoryOverlay = ({ showHistory, setShowHistory, history, setContent, setSubject, setView }: HistoryOverlayProps) => (
  <AnimatePresence>
    {showHistory && (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      >
        <motion.div 
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="bg-white h-full max-w-md w-full absolute right-0 shadow-2xl flex flex-col p-8"
        >
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-black text-gray-900 flex items-center gap-3">
              <History className="w-6 h-6 text-blue-600" />
              ইতিহাস (Last 3)
            </h2>
            <button 
              onClick={() => setShowHistory(false)}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <XCircle className="w-6 h-6 text-gray-400" />
            </button>
          </div>

          <div className="space-y-6 overflow-y-auto flex-1 custom-scrollbar pr-2">
            {history.length === 0 ? (
              <div className="text-center py-20 text-gray-400 space-y-4">
                <BookOpen className="w-12 h-12 mx-auto opacity-20" />
                <p className="font-bold">এখনো কোনো ইতিহাস নেই</p>
              </div>
            ) : (
              history.map((item) => (
                <div key={item.id} className="bg-gray-50 rounded-3xl p-6 border border-gray-100 space-y-3 group hover:border-blue-200 hover:bg-white transition-all shadow-sm">
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full">{item.type}</span>
                    <span className="text-[10px] text-gray-400 font-bold">{new Date(item.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <h4 className="font-bold text-gray-900 line-clamp-1">{item.title}</h4>
                  <p className="text-xs text-gray-500 line-clamp-3 leading-relaxed">{item.content.substring(0, 150)}...</p>
                  <button 
                    onClick={() => {
                      setContent(item.content);
                      setSubject(item.title);
                      const viewMap: any = { 'guide': 'guide', 'short-read': 'short-read', 'exam-prep': 'exam-prep', 'content-creation': 'content-creation' };
                      setView(viewMap[item.type] || 'guide');
                      setShowHistory(false);
                    }}
                    className="w-full text-center text-blue-600 font-bold text-sm py-2 hover:bg-blue-50 rounded-xl transition-all"
                  >
                    পুনরায় দেখুন
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="pt-8 border-t border-gray-100 text-center">
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Tom Tec Zone AI Teacher</p>
          </div>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

export default function App() {
  const [view, setView] = useState<ViewState>('home');
  const [selectedClass, setSelectedClass] = useState(CLASSES[9]); // Default Class 10
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Age Calculator State
  const [birthDate, setBirthDate] = useState({ d: '', m: '', y: '' });
  const [targetDate, setTargetDate] = useState({ 
    d: new Date().getDate().toString(), 
    m: (new Date().getMonth() + 1).toString(), 
    y: new Date().getFullYear().toString() 
  });
  const [ageResult, setAgeResult] = useState<{ y: number, m: number, d: number } | null>(null);
  
  // Math Calculator State
  const [calcDisplay, setCalcDisplay] = useState('0');
  const [calcFormula, setCalcFormula] = useState('');
  
  // Currency Converter State
  const [currencyFrom, setCurrencyFrom] = useState('USD');
  const [currencyTo, setCurrencyTo] = useState('BDT');
  const [currencyAmount, setCurrencyAmount] = useState(1);
  const [currencyResult, setCurrencyResult] = useState<any>(null);
  const [isCurrencyLoading, setIsCurrencyLoading] = useState(false);

  // Content Creation State
  const [videoAbout, setVideoAbout] = useState('');
  const [platform, setPlatform] = useState('YouTube');
  const [creationResult, setCreationResult] = useState<{ titles: string[], description: string } | null>(null);
  const [isCreationLoading, setIsCreationLoading] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  // Photo Prompt State
  const [photoGenPrompt, setPhotoGenPrompt] = useState<{ styleName: string, prompt: string, description: string, previewUrl?: string } | null>(null);
  const [isPhotoLoading, setIsPhotoLoading] = useState(false);
  const [photoPreference, setPhotoPreference] = useState('');

  // Voice Chat State
  const [isListening, setIsListening] = useState(false);
  const [voiceHistory, setVoiceHistory] = useState<{ role: 'user' | 'model', parts: { text: string }[] }[]>([]);
  const [isVoiceResponding, setIsVoiceResponding] = useState(false);
  const [voiceTranscription, setVoiceTranscription] = useState('');
  const [voiceAIResponse, setVoiceAIResponse] = useState('');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingText, setSpeakingText] = useState<string | null>(null);
  const [currentAudio, setCurrentAudio] = useState<HTMLAudioElement | null>(null);
  const audioContextRef = React.useRef<AudioContext | null>(null);
  const audioSourceRef = React.useRef<AudioBufferSourceNode | null>(null);

  const [isSubscribed, setIsSubscribed] = useState(false);
  const [unlockingTimer, setUnlockingTimer] = useState(0);
  const [isUnlocking, setIsUnlocking] = useState(false);

  // History State
  const [history, setHistory] = useState<{ id: string, type: string, title: string, content: string, timestamp: number }[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  // Promo State
  const [showPromo, setShowPromo] = useState(false);
  const [lastPromoShow, setLastPromoShow] = useState(0);

  // Persistence and Auto-Locks
  useEffect(() => {
    const savedSub = localStorage.getItem('isSubscribed');
    if (savedSub === 'true') setIsSubscribed(true);

    const savedHistory = localStorage.getItem('eduHistory');
    if (savedHistory) {
      try {
        const parsed = JSON.parse(savedHistory);
        if (Array.isArray(parsed)) setHistory(parsed);
      } catch (e) {
        console.error("History parse error", e);
      }
    }
  }, []);

  const saveToHistory = (type: string, title: string, content: string) => {
    const newEntry = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      title,
      content,
      timestamp: Date.now()
    };
    const updatedHistory = [newEntry, ...history].slice(0, 3);
    setHistory(updatedHistory);
    localStorage.setItem('eduHistory', JSON.stringify(updatedHistory));
  };

  const triggerPromo = () => {
    const now = Date.now();
    // Show promo every 10 minutes (600,000 ms) or if never shown
    if (now - lastPromoShow > 600000) {
      setShowPromo(true);
      setLastPromoShow(now);
    }
  };

  const resetAllStates = () => {
    setSubject('');
    setContent('');
    setLoading(false);
    setBirthDate({ d: '', m: '', y: '' });
    setAgeResult(null);
    setCalcDisplay('0');
    setCalcFormula('');
    setCurrencyResult(null);
    setVideoAbout('');
    setCreationResult(null);
    setQuestions([]);
    setQuizFinished(false);
    setPhotoGenPrompt(null);
    setPhotoPreference('');
    setVoiceAIResponse('');
    setVoiceTranscription('');
    setVoiceError(null);
    setVoiceHistory([]);
  };

  useEffect(() => {
    let interval: any;
    if (isUnlocking && unlockingTimer > 0) {
      interval = setInterval(() => {
        setUnlockingTimer(prev => prev - 1);
      }, 1000);
    } else if (isUnlocking && unlockingTimer === 0) {
      setIsSubscribed(true);
      setIsUnlocking(false);
      localStorage.setItem('isSubscribed', 'true');
    }
    return () => clearInterval(interval);
  }, [isUnlocking, unlockingTimer]);

  const handleUnlock = () => {
    window.open(YT_LINK, '_blank');
    setIsUnlocking(true);
    setUnlockingTimer(10); // 10 seconds unlock delay
  };


  // MCQ State
  const [questions, setQuestions] = useState<Question[]>([]);
  const [mcqCount, setMcqCount] = useState(10);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [answersStatus, setAnswersStatus] = useState<(boolean | null)[]>([]);
  const [userChoices, setUserChoices] = useState<(number | null)[]>([]);
  const [quizFinished, setQuizFinished] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  
  // Timer State
  const [timeLeft, setTimeLeft] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [timeSpent, setTimeSpent] = useState(0);

  useEffect(() => {
    let interval: any;
    if (timerActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && timerActive) {
      setQuizFinished(true);
      setTimerActive(false);
      if (startTime) setTimeSpent(Math.floor((Date.now() - startTime) / 1000));
    }
    return () => clearInterval(interval);
  }, [timerActive, timeLeft, startTime]);

  const handleGenerate = async (type: ViewState) => {
    if (!subject.trim()) {
      alert('অনুগ্রহ করে বিষয়টি লিখুন');
      return;
    }
    setLoading(true);
    setContent('');
    
    let prompt = '';
    if (type === 'guide') {
      prompt = `You are an expert Educational Consultant specializing in the Bangladesh National Curriculum. 
      Create a comprehensive, high-quality, and "Revolutionary" educational guide/note for ${selectedClass} on the subject "${subject}" in Bengali.
      Include:
      1. Clear explanation of core concepts.
      2. Important formulas or keywords (if applicable).
      3. Strategic tips for mastering this topic.
      4. Past Board exam patterns or likely questions for this topic.
      Format neatly using Markdown. Output in pure Bengali.`;
    } else if (type === 'short-read') {
      prompt = `Act as an expert tutor. Provide a revolutionary collection of critical short questions and answers (SQA) for ${selectedClass} in the subject "${subject}" in Bengali.
      Ensure the questions cover the most important aspects of the chapter/subject and follow the current curriculum standards. Use high-quality Bengali.`;
    } else if (type === 'exam-prep') {
      prompt = `Generate a master-level exam preparation roadmap and last-minute suggestions for ${selectedClass} for the subject "${subject}" in Bengali.
      Include:
      1. Focus areas.
      2. Mastery checklist.
      3. Time management tips for the exam.
      4. Highly probable questions based on current education board trends.
      Use professional and encouraging Bengali.`;
    }

    const result = await generateEducationalContent(prompt);
    setContent(result);
    saveToHistory(type, `${selectedClass}: ${subject}`, result);
    setLoading(false);
  };

  const calculateAge = () => {
    const birth = new Date(parseInt(birthDate.y), parseInt(birthDate.m) - 1, parseInt(birthDate.d));
    const target = new Date(parseInt(targetDate.y), parseInt(targetDate.m) - 1, parseInt(targetDate.d));

    if (isNaN(birth.getTime()) || isNaN(target.getTime())) {
      alert('অনুগ্রহ করে সঠিক তারিখ প্রদান করুন');
      return;
    }

    if (birth > target) {
      alert('জন্ম তারিখ বর্তমান তারিখের চেয়ে বড় হতে পারে না');
      return;
    }

    let years = target.getFullYear() - birth.getFullYear();
    let months = target.getMonth() - birth.getMonth();
    let days = target.getDate() - birth.getDate();

    if (days < 0) {
      months--;
      const lastMonth = new Date(target.getFullYear(), target.getMonth(), 0);
      days += lastMonth.getDate();
    }

    if (months < 0) {
      years--;
      months += 12;
    }

    setAgeResult({ y: years, m: months, d: days });
  };

  const startMCQ = async () => {
    if (!subject.trim()) {
      alert('অনুগ্রহ করে বিষয়টি লিখুন');
      return;
    }
    setLoading(true);
    const qs = await generateMCQs(selectedClass, subject, mcqCount);
    if (qs.length > 0) {
      setQuestions(qs);
      setCurrentQIndex(0);
      setScore(0);
      setWrong(0);
      setAnswersStatus(new Array(qs.length).fill(null));
      setUserChoices(new Array(qs.length).fill(null));
      setQuizFinished(false);
      setShowExplanation(false);
      setView('mcq');
      
      const totalSeconds = mcqCount * 60;
      setTimeLeft(totalSeconds);
      setTimerActive(true);
      setStartTime(Date.now());
    } else {
      alert('দুঃখিত, কুইজ জেনারেট করা সম্ভব হয়নি। আবার চেষ্টা করুন।');
    }
    setLoading(false);
  };

  const handleAnswer = (index: number) => {
    if (quizFinished || answersStatus[currentQIndex] !== null) return;

    const isCorrect = index === questions[currentQIndex].correctIndex;
    
    const newStatus = [...answersStatus];
    newStatus[currentQIndex] = isCorrect;
    setAnswersStatus(newStatus);

    const newUserChoices = [...userChoices];
    newUserChoices[currentQIndex] = index;
    setUserChoices(newUserChoices);

    if (isCorrect) {
      setScore(prev => prev + 1);
    } else {
      setWrong(prev => prev + 1);
    }

    setShowExplanation(true);

    // Auto-next after 5 seconds if not manual
    if (currentQIndex < questions.length - 1) {
      setTimeout(() => {
        // Use a functional update to check the current index safely, 
        // but here it's simpler to just check if we are still on the same question
        setCurrentQIndex(prev => {
          if (prev === currentQIndex) {
            setShowHint(false);
            setShowExplanation(false);
            stopAudio();
            return prev + 1;
          }
          return prev;
        });
      }, 5000);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleQuestionTTS = async (text: string) => {
    if (isSpeaking && speakingText === text && currentAudio) {
      currentAudio.pause();
      setIsSpeaking(false);
      setSpeakingText(null);
      setCurrentAudio(null);
      return;
    }

    stopAudio();
    setIsSpeaking(true);
    setSpeakingText(text);
    
    try {
      const audioUrl = await getGoogleTTS(text, 'bn');
      const audio = new Audio(audioUrl);
      setCurrentAudio(audio);
      audio.play();
      audio.onended = () => {
        setIsSpeaking(false);
        setSpeakingText(null);
        setCurrentAudio(null);
      };
      audio.onerror = () => {
        setIsSpeaking(false);
        setSpeakingText(null);
        setCurrentAudio(null);
      };
    } catch (err) {
      console.error("TTS Error:", err);
      setIsSpeaking(false);
      setSpeakingText(null);
    }
  };

  const stopAudio = () => {
    window.speechSynthesis.cancel();
    if (currentAudio) {
      currentAudio.pause();
      setCurrentAudio(null);
    }
    setIsSpeaking(false);
    setSpeakingText(null);
  };

  const renderPhotoGen = () => (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-4xl mx-auto py-8 space-y-8"
    >
      <button 
        onClick={() => {
          resetAllStates();
          setView('home');
        }}
        className="flex items-center gap-2 text-gray-500 hover:text-blue-600 font-medium transition-colors mb-4"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>ফিরে যান</span>
      </button>

      <div className="bg-white rounded-[2.5rem] p-8 md:p-12 shadow-2xl border border-gray-100 space-y-12">
        <div className="flex items-center gap-4">
          <div className="bg-gradient-to-br from-pink-500 to-rose-600 p-4 rounded-2xl shadow-lg shadow-pink-100">
            <Camera className="text-white w-8 h-8" />
          </div>
          <div>
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">এআই ফটো এডিটিং ম্যাজিক</h2>
            <p className="text-gray-500 font-medium">আপনার সাধারণ ছবিকে এআই দিয়ে অসাধারণ করে তুলুন</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
          <div className="space-y-6">
            <div className="relative group">
              <div className="absolute inset-0 bg-pink-100 rounded-[2.5rem] blur-2xl opacity-30 group-hover:opacity-50 transition-opacity"></div>
              <div className="relative aspect-[3/4] rounded-[2.5rem] overflow-hidden border-4 border-white shadow-2xl">
                <img 
                  src={photoGenPrompt?.previewUrl || USER_PHOTO} 
                  alt="Style Preview" 
                  className="w-full h-full object-cover transition-all duration-700 hover:scale-105"
                  key={photoGenPrompt?.previewUrl || 'default'}
                />
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6">
                  <span className="text-white font-black text-xs uppercase tracking-widest bg-pink-600 px-4 py-1.5 rounded-full shadow-lg">
                    {photoGenPrompt ? 'আর্টিফিশিয়াল প্রিভিউ' : 'আপনার ডেমো ফটো'}
                  </span>
                </div>
              </div>
            </div>
            
            <button 
              onClick={handleGeneratePhotoPrompt}
              disabled={isPhotoLoading}
              className="w-full bg-pink-600 text-white py-6 rounded-[2rem] font-black text-xl hover:bg-pink-700 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-pink-200 active:scale-[0.98] group"
            >
              {isPhotoLoading ? (
                <>
                  <Clock className="w-6 h-6 animate-spin" />
                  <span>ম্যাজিক চলছে...</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-6 h-6 group-hover:rotate-12 transition-transform" />
                  <span>নতুন স্টাইল জেনারেট করুন</span>
                </>
              )}
            </button>
          </div>

          <div className="space-y-8">
            {!photoGenPrompt && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-400 ml-1">আপনার যেমন ছবি চাই (ঐচ্ছিক)</label>
                  <textarea 
                    value={photoPreference}
                    onChange={(e) => setPhotoPreference(e.target.value)}
                    placeholder="যেমন: আমাকে একজন রাজকীয় যোদ্ধা হিসেবে দেখাও..."
                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-5 focus:ring-2 focus:ring-pink-500 outline-none transition-all font-medium h-32 resize-none"
                  />
                </div>
              </div>
            )}
            
            <AnimatePresence mode="wait">
              {photoGenPrompt ? (
                <motion.div 
                  key={photoGenPrompt.styleName}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="bg-pink-50 p-8 rounded-[2rem] border border-pink-100 space-y-3 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-pink-100 rounded-full -mr-12 -mt-12 blur-2xl opacity-40"></div>
                    <div className="flex items-center gap-3">
                      <Sparkles className="w-6 h-6 text-pink-600" />
                      <h3 className="text-2xl font-black text-pink-900">{photoGenPrompt.styleName}</h3>
                    </div>
                    <p className="text-pink-700 font-bold leading-relaxed">{photoGenPrompt.description}</p>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between px-2">
                      <h4 className="text-sm font-black text-gray-400 uppercase tracking-widest">AI Master Prompt (English)</h4>
                      <button 
                        onClick={() => copyToClipboard(photoGenPrompt.prompt, 'photo-prompt')}
                        className={cn(
                          "flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-black transition-all",
                          copyFeedback === 'photo-prompt' ? "bg-green-600 text-white shadow-lg shadow-green-100" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        )}
                      >
                        {copyFeedback === 'photo-prompt' ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        <span>{copyFeedback === 'photo-prompt' ? 'কপি হয়েছে' : 'কপি করুন'}</span>
                      </button>
                    </div>
                    <div className="bg-gray-900 rounded-[2rem] p-8 shadow-2xl relative group">
                      <div className="absolute inset-0 bg-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity rounded-[2rem]"></div>
                      <p className="text-blue-200 font-mono text-sm leading-relaxed tracking-tight break-words relative z-10 select-all">
                        {photoGenPrompt.prompt}
                      </p>
                    </div>
                  </div>

                  <div className="p-6 bg-blue-50 rounded-2xl border border-blue-100 flex gap-4">
                    <div className="bg-blue-100 p-2 rounded-lg h-fit">
                      <HelpCircle className="w-5 h-5 text-blue-600" />
                    </div>
                    <p className="text-blue-800 text-xs font-bold leading-relaxed">
                      কিভাবে ব্যবহার করবেন: উপরের প্রমটটি কপি করুন এবং আপনার ফটো আপলোড দিয়ে Gemini বা Bing AI-তে সাবমিট করুন। এটি আপনার ফেস ও লুক সম্পূর্ণ পরিবর্তন করে দিবে।
                    </p>
                  </div>

                  <button 
                    onClick={() => {
                      setPhotoGenPrompt(null);
                      setPhotoPreference('');
                    }}
                    className="w-full bg-white border-2 border-pink-600 text-pink-600 py-4 rounded-2xl font-black text-lg hover:bg-pink-50 transition-all flex items-center justify-center gap-3"
                  >
                    <ArrowLeft className="w-5 h-5" />
                    <span>আবার নতুন করে তৈরি করুন</span>
                  </button>
                </motion.div>
              ) : (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-gray-50 rounded-[2.5rem] p-12 flex flex-col items-center justify-center text-center space-y-6 h-full min-h-[450px] border-4 border-dotted border-gray-200"
                >
                  <div className="bg-white p-8 rounded-[2rem] shadow-xl relative">
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-pink-500 rounded-full animate-ping"></div>
                    <Sparkles className="w-16 h-16 text-pink-200" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-2xl font-black text-gray-900">ম্যাজিক শুরু করুন</h3>
                    <p className="text-gray-500 max-w-xs font-medium leading-relaxed">বাটনে ক্লিক করলে এআই আপনার ছবির জন্য একটি স্টাইলিশ প্রিভিউ এবং রেডিমেড এডিট প্রমট তৈরি করে দিবে।</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.div>
  );

  const renderHome = () => (
    <motion.div 
      key="home"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-12"
    >
      <section className="text-center space-y-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-full text-sm font-bold border border-blue-100"
        >
          <Bell className="w-4 h-4" />
          <span>স্বাগতম! আপনার শিক্ষা সহায়ক এআই শিক্ষক এখন আপনার পাশে</span>
        </motion.div>
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-4xl md:text-6xl font-black text-gray-900 leading-tight"
        >
          শিখুন সহজে, <br />
          <span className="text-blue-600">এআই শিক্ষকের</span> মাধ্যমে
        </motion.h1>
        
        <p className="text-gray-500 font-bold bg-blue-50 inline-block px-6 py-2 rounded-full border border-blue-100">
          ১ম শ্রেণী থেকে দ্বাদশ শ্রেণী পর্যন্ত সকল পড়ার সমাধান
        </p>
        
        <div className="flex justify-center gap-4 pt-4">
          <button 
            onClick={() => setShowHistory(true)}
            className="flex items-center gap-2 bg-white border border-gray-200 px-6 py-3 rounded-2xl font-bold text-gray-700 hover:bg-gray-50 transition-all shadow-sm"
          >
            <History className="w-5 h-5 text-indigo-600" />
            <span>ইতিহাস দেখুন</span>
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 px-4">
        {[
          { id: 'guide', title: 'গাইড দেখুন', icon: BookOpen, color: 'bg-blue-500', desc: 'বোর্ড পরীক্ষার জন্য গুরুত্বপূর্ণ নোট পান' },
          { id: 'short-read', title: 'সংক্ষিপ্ত পড়া', icon: FileText, color: 'bg-indigo-500', desc: 'গুরুত্বপূর্ণ সংক্ষিপ্ত প্রশ্ন ও উত্তর' },
          { id: 'exam-prep', title: 'পরীক্ষার প্রস্তুতি', icon: GraduationCap, color: 'bg-purple-500', desc: 'সেরা ফলাফলের জন্য বিশেষ প্রস্তুতি' },
          { id: 'mcq', title: 'MCQ পরীক্ষা', icon: HelpCircle, color: 'bg-rose-500', desc: '৩০টি প্রশ্নের মাধ্যমে নিজেকে যাচাই করুন' },
          { id: 'age-calc', title: 'বয়স ক্যালকুলেটর', icon: Clock, color: 'bg-emerald-500', desc: 'আপনার সঠিক বয়স বের করুন' },
          { id: 'math-calc', title: 'অংক ক্যালকুলেটর', icon: Calculator, color: 'bg-amber-500', desc: 'সায়েন্টিফিক ক্যালকুলেটর ও গাণিতিক সমাধান' },
          { id: 'currency-conv', title: 'টাকার মান', icon: Coins, color: 'bg-cyan-500', desc: 'বিশ্বের যেকোনো দেশের কারেন্সি রেট দেখুন' },
          { id: 'content-creation', title: 'কনটেন্ট ক্রিয়েশন', icon: Video, color: 'bg-red-500', desc: 'টাইটেল ও ডেসক্রিপশন জেনারেটর' },
          { id: 'photo-gen', title: 'এআই ফটো এডিটিং', icon: Camera, color: 'bg-pink-600', desc: 'ফটো এডিটিং প্রমট ও ডেমো দেখুন' },
          { id: 'voice-chat', title: 'শিক্ষক লাইভ টক', icon: Mic, color: 'bg-indigo-600', desc: 'এআই শিক্ষকের সাথে সরাসরি কথা বলুন' }
        ].map((item, idx) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 * idx }}
            whileHover={{ y: -5 }}
            onClick={() => {
              resetAllStates();
              triggerPromo();
              setView(item.id as ViewState);
            }}
            className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xl shadow-gray-200/50 cursor-pointer group active:scale-95 transition-all"
          >
            <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center text-white mb-4 shadow-lg", item.color)}>
              <item.icon className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">{item.title}</h3>
            <p className="text-sm text-gray-500 mb-4">{item.desc}</p>
            <div className="flex items-center gap-1 text-blue-600 font-bold text-sm">
              <span>শুরু করুন</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </motion.div>
        ))}
      </div>

      <div className="bg-red-50 rounded-3xl p-8 border border-red-100 mt-12 relative overflow-hidden group print:hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
          <Youtube className="w-32 h-32 text-red-600" />
        </div>
        <div className="relative z-10 space-y-4 max-w-lg">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Youtube className="text-red-600" />
            আমাদের ইউটিউব চ্যানেল
          </h2>
          <p className="text-gray-700">আরো শিক্ষনীয় ভিডিও এবং নতুন সব আপডেট পেতে আমাদের ইউটিউব চ্যানেলটি সাবস্ক্রাইব করে রাখুন।</p>
          <a 
            href={YT_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-red-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-red-700 shadow-lg shadow-red-200 transition-all active:scale-95"
          >
            Tom Tec Zone এ যান
          </a>
        </div>
      </div>
    </motion.div>
  );

  const renderForm = (title: string, onAction: () => void, btnLabel: string) => (
    <motion.div 
      key={title}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="max-w-3xl mx-auto space-y-8 py-8 print:hidden"
    >
      <button 
        onClick={() => setView('home')}
        className="flex items-center gap-2 text-gray-500 hover:text-blue-600 font-medium transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>ফিরে যান</span>
      </button>

      <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-2xl shadow-blue-100/50 space-y-6">
        <div className="space-y-2">
          <h2 className="text-3xl font-black text-gray-900">{title}</h2>
          <p className="text-gray-500">আপনার শ্রেণী এবং বিষয়টি দিন যাতে এআই আপনাকে সাহায্য করতে পারে</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1">শ্রেণী নির্বাচন করুন</label>
            <select 
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all appearance-none cursor-pointer"
            >
              {CLASSES.map(cl => <option key={cl} value={cl}>{cl}</option>)}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1">বিষয়ের নাম লিখুন</label>
            <input 
              type="text" 
              placeholder="উদাহরণ: বাংলা, গণিত, পদার্থ বিজ্ঞান"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            />
          </div>
          {view === 'mcq' && (
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 ml-1">কতটি MCQ তৈরি করবেন? (সর্বনিম্ন ১০)</label>
              <input 
                type="number" 
                min="10" 
                value={mcqCount}
                onChange={(e) => setMcqCount(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              />
            </div>
          )}
        </div>

        <button 
          onClick={onAction}
          disabled={loading}
          className="w-full bg-blue-600 text-white rounded-2xl py-4 font-bold text-lg hover:bg-blue-700 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-200"
        >
          {loading ? 'প্রসেসিং হচ্ছে...' : btnLabel}
        </button>
      </div>

      {content && !loading && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl p-8 border border-gray-100 shadow-xl prose prose-blue max-w-none print:shadow-none print:p-0 print:border-none"
        >
          <div className="flex justify-between items-center mb-8 pb-4 border-b border-gray-100 print:hidden">
            <h4 className="text-sm font-bold text-gray-400 uppercase tracking-widest">এআই জেনারেটেড নোট</h4>
            <button 
              onClick={handlePrint}
              className="flex items-center gap-2 bg-gray-900 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-gray-800 transition-all"
            >
              <FileText className="w-4 h-4" />
              <span>PDF হিসেবে সেভ করুন</span>
            </button>
          </div>
          
          <div className="markdown-body p-6 rounded-2xl print:p-0">
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>

          <div className="mt-12 pt-8 border-t border-gray-100 text-center space-y-4 print:hidden">
            <p className="text-gray-600 font-medium">পড়াটি কেমন লাগলো? আরো বিস্তারিত জানতে ইউটিউব চ্যানেলটি দেখুন</p>
            <a 
              href={YT_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-red-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-red-700 shadow-lg shadow-red-200 active:scale-95"
            >
              <Youtube className="w-5 h-5" />
              Tom Tec Zone সাবস্ক্রাইব করুন
            </a>
          </div>
        </motion.div>
      )}
    </motion.div>
  );

  const renderMCQ = () => {
    if (loading) return (
      <div className="flex flex-col items-center justify-center py-24 space-y-6 print:hidden">
        <div className="relative">
          <div className="w-20 h-20 border-4 border-blue-100 rounded-full"></div>
          <div className="w-20 h-20 border-4 border-blue-600 border-t-transparent rounded-full animate-spin absolute top-0"></div>
        </div>
        <div className="text-center space-y-2">
          <p className="text-2xl font-black text-gray-900 animate-pulse">প্রশ্নপত্র তৈরি হচ্ছে...</p>
          <p className="text-gray-500 font-medium">এআই আপনার জন্য ৩০টি বোর্ড স্ট্যান্ডার্ড প্রশ্ন সাজাচ্ছে</p>
        </div>
      </div>
    );

    if (quizFinished) {
      const percentage = Math.round((score / questions.length) * 100);
      const minutesSpent = Math.floor(timeSpent / 60);
      const secondsSpent = timeSpent % 60;

      return (
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl mx-auto py-12 text-center space-y-8"
        >
          <div className="bg-white rounded-[40px] p-12 border border-gray-100 shadow-2xl space-y-6">
            <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto text-4xl mb-4">🎉</div>
            <h2 className="text-4xl font-black text-gray-900">দারুণ পরীক্ষা দিয়েছেন!</h2>
            <p className="text-xl text-gray-600 font-bold">চমৎকার! আপনি {minutesSpent > 0 ? `${minutesSpent} মিনিট ${secondsSpent} সেকেন্ড` : `${secondsSpent} সেকেন্ড`} এর মধ্যে পরীক্ষাটি সম্পন্ন করেছেন।</p>
            
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-green-50 p-6 rounded-3xl border border-green-100">
                <div className="text-3xl font-black text-green-600">{score}</div>
                <div className="text-sm font-bold text-green-700 mt-1">সঠিক</div>
              </div>
              <div className="bg-red-50 p-6 rounded-3xl border border-red-100">
                <div className="text-3xl font-black text-red-600">{wrong}</div>
                <div className="text-sm font-bold text-red-700 mt-1">ভুল</div>
              </div>
              <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100">
                <div className="text-3xl font-black text-blue-600">{percentage}%</div>
                <div className="text-sm font-bold text-blue-700 mt-1">রেজাল্ট</div>
              </div>
            </div>

            <div className="space-y-4 pt-6">
              <div className="p-6 bg-gray-50 rounded-2xl text-left border border-gray-100">
                <h4 className="font-bold text-gray-900 mb-2">এআই শিক্ষকের পরামর্শ:</h4>
                <p className="text-gray-600 text-sm">
                  {percentage >= 80 ? 'আপনি দারুণ প্রস্তুতি নিয়েছেন। বোর্ড পরীক্ষায় আপনার ফল খুব ভালো হওয়ার সম্ভাবনা রয়েছে।' : 
                   percentage >= 50 ? 'আপনার জ্ঞান ভালো, তবে কিছু কিছু জায়গায় আরও মনোযোগ দেওয়া প্রয়োজন।' :
                   'আপনাকে আরও কঠোর পরিশ্রম করতে হবে। আমাদের গাইডগুলো নিয়মিত ফলো করুন।'}
                </p>
              </div>
              
              <div className="flex flex-col gap-3">
                <a 
                  href={YT_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 bg-red-600 text-white w-full py-4 rounded-2xl font-bold hover:bg-red-700 active:scale-95 shadow-xl shadow-red-200"
                >
                  <Youtube className="w-6 h-6" />
                  Tom Tec Zone সাবস্ক্রাইব করুন
                </a>
                <button 
                  onClick={() => {
                    setView('home');
                    setQuestions([]);
                  }}
                  className="w-full bg-gray-100 text-gray-700 py-4 rounded-2xl font-bold hover:bg-gray-200 transition-colors"
                >
                  অন্য বিষয়ে পরীক্ষা দিন
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      );
    }

    const currentQ = questions[currentQIndex];
    if (!currentQ) return null;

    const remaining = questions.length - (score + wrong);

    const formatTime = (seconds: number) => {
      const m = Math.floor(seconds / 60);
      const s = seconds % 60;
      return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    return (
      <motion.div 
        key="quiz-main"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-gray-50 z-[100] flex flex-col pt-4 overflow-y-auto pb-12"
      >
        <div className="max-w-3xl mx-auto w-full px-4 space-y-6">
          <div className="flex justify-between items-center mb-4">
            <button 
              onClick={() => {
                if(confirm('আপনি কি নিশ্চিত যে আপনি পরীক্ষা বাতিল করতে চান?')) {
                  stopAudio();
                  setQuestions([]);
                  setTimerActive(false);
                }
              }}
              className="text-gray-400 hover:text-red-500 font-bold flex items-center gap-2"
            >
              <XCircle className="w-5 h-5" />
              পরীক্ষা বাতিল
            </button>
            <div className="flex items-center gap-3">
              <div className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-2xl font-black transition-colors",
                timeLeft < 30 ? "bg-red-100 text-red-600 animate-pulse" : "bg-blue-100 text-blue-600"
              )}>
                <Clock className="w-5 h-5" />
                <span>{formatTime(timeLeft)}</span>
              </div>
              <div className="text-blue-600 font-black text-xl hidden sm:block">
                MCQ পরীক্ষা: {subject}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 justify-between items-center bg-white p-4 rounded-3xl border border-gray-100 shadow-xl sticky top-4 z-40">
            <div className="flex gap-4">
              <div className="flex items-center gap-2 text-green-600 bg-green-50 px-4 py-2 rounded-2xl font-bold border border-green-100">
                <CheckCircle2 className="w-4 h-4" />
                <span>{score}</span>
              </div>
              <div className="flex items-center gap-2 text-red-600 bg-red-50 px-4 py-2 rounded-2xl font-bold border border-red-100">
                <XCircle className="w-4 h-4" />
                <span>{wrong}</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {isSpeaking && (
                <button 
                  onClick={stopAudio}
                  className="bg-red-600 text-white p-2 rounded-full animate-pulse shadow-lg"
                  title="ভয়েস বন্ধ করুন"
                >
                  <VolumeX className="w-5 h-5" />
                </button>
              )}
              <div className="text-gray-400 font-bold bg-gray-50 px-4 py-2 rounded-2xl border border-gray-100">
                প্রশ্ন: {currentQIndex + 1} / {questions.length}
              </div>
            </div>
          </div>

          <div className="w-full bg-gray-200 h-3 rounded-full overflow-hidden shadow-inner">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${((currentQIndex + 1) / questions.length) * 100}%` }}
              className="h-full bg-gradient-to-r from-blue-500 to-blue-700"
            />
          </div>

          <motion.div 
            key={currentQIndex}
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-white rounded-[40px] p-8 md:p-12 border border-gray-100 shadow-2xl shadow-blue-100/50 space-y-10"
          >
            <div className="space-y-4">
              <h3 className="text-2xl md:text-3xl font-black text-gray-900 leading-normal text-center">
                {currentQ.question}
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {currentQ.options.map((opt, idx) => {
                const status = answersStatus[currentQIndex];
                const isSelected = status !== null;
                const isCorrect = idx === currentQ.correctIndex;
                const isUserChoice = userChoices[currentQIndex] === idx;

                return (
                  <div key={idx} className="flex gap-2">
                    <motion.button
                      whileHover={!isSelected ? { scale: 1.01 } : {}}
                      whileTap={!isSelected ? { scale: 0.99 } : {}}
                      onClick={() => handleAnswer(idx)}
                      disabled={isSelected}
                      className={cn(
                        "p-6 text-left rounded-3xl border-2 transition-all font-bold flex items-center justify-between min-h-[80px] text-lg flex-1",
                        !isSelected && "border-gray-100 hover:border-blue-500 hover:bg-blue-50 hover:shadow-lg hover:shadow-blue-100",
                        isSelected && isCorrect && "border-green-500 bg-green-50 text-green-700 shadow-lg shadow-green-100",
                        isSelected && !isCorrect && isUserChoice && "border-red-500 bg-red-50 text-red-700 shadow-lg shadow-red-100",
                        isSelected && !isCorrect && !isUserChoice && (answersStatus[currentQIndex] === false && idx === currentQ.correctIndex ? "border-green-500 bg-green-50" : "border-gray-100 opacity-50")
                      )}
                    >
                      <span className="flex-1">
                        <span className={cn(
                          "inline-block w-8 h-8 rounded-lg text-center leading-8 mr-4 shrink-0 transition-colors",
                          isSelected && isCorrect ? "bg-green-600 text-white" : 
                          isSelected && !isCorrect && isUserChoice ? "bg-red-600 text-white" : "bg-gray-100 text-gray-600"
                        )}>
                          {String.fromCharCode(65 + idx)}
                        </span>
                        {opt}
                      </span>
                      {isSelected && isCorrect && <CheckCircle2 className="w-6 h-6 text-green-600 shrink-0" />}
                      {isSelected && !isCorrect && isUserChoice && <XCircle className="w-6 h-6 text-red-600 shrink-0" />}
                    </motion.button>
                  </div>
                );
              })}
            </div>

            <div className="pt-8 border-t border-gray-100 flex flex-col gap-6">
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="flex gap-2 w-full sm:w-auto">
                    <button 
                        onClick={() => currentQIndex > 0 && setCurrentQIndex(prev => prev - 1)}
                        disabled={currentQIndex === 0}
                        className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-gray-100 text-gray-700 px-6 py-3 rounded-2xl font-bold disabled:opacity-30"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        <span>প্রিভিউ (আগেরটি)</span>
                    </button>
                    <button 
                        onClick={() => {
                            if (currentQIndex < questions.length - 1) {
                                setCurrentQIndex(prev => prev + 1);
                                setShowHint(false);
                                setShowExplanation(false);
                                stopAudio();
                            } else {
                                setQuizFinished(true);
                                setTimerActive(false);
                            }
                        }}
                        className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-2xl font-bold"
                    >
                        <span>{currentQIndex === questions.length - 1 ? 'শেষ করুন' : 'পরেরটি'}</span>
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>

                <div className="flex gap-4">
                  <button 
                    onClick={() => setShowHint(!showHint)}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-xl transition-all font-bold",
                      showHint ? "bg-amber-100 text-amber-700" : "text-gray-400 hover:text-blue-600"
                    )}
                  >
                    <HelpCircle className="w-5 h-5" />
                    <span>{showHint ? 'হিন্ট লুকান' : 'হিন্ট নিন'}</span>
                  </button>

                  {answersStatus[currentQIndex] !== null && !showExplanation && (
                    <button 
                      onClick={() => setShowExplanation(true)}
                      className="text-blue-600 font-bold bg-blue-50 px-4 py-2 rounded-xl flex items-center gap-2"
                    >
                      <MessageSquare className="w-4 h-4" />
                      ব্যাখ্যা দেখুন
                    </button>
                  )}
                </div>
              </div>

              <AnimatePresence>
                {showHint && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="bg-amber-50 p-6 rounded-2xl text-amber-900 text-sm font-medium border border-amber-100 shadow-sm"
                  >
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2 font-black uppercase tracking-widest text-xs opacity-50">
                            <Eye className="w-4 h-4" />
                            <span>এআই হিন্ট</span>
                        </div>
                    </div>
                    {currentQ.hint}
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {showExplanation && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className={cn(
                      "p-6 rounded-[2rem] border shadow-sm",
                      answersStatus[currentQIndex] ? "bg-green-50 border-green-100 text-green-900" : "bg-red-50 border-red-100 text-red-900"
                    )}
                  >
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2 font-black uppercase tracking-widest text-xs opacity-70">
                            <MessageSquare className="w-5 h-5" />
                            <span>এআই ব্যাখ্যা (Explanation)</span>
                        </div>
                    </div>
                    <p className="text-lg leading-relaxed font-medium">
                      {currentQ.explanation}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </motion.div>
    );
  };

  const renderAgeCalculator = () => (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="max-w-3xl mx-auto py-8 space-y-8"
    >
      <button 
        onClick={() => {
          resetAllStates();
          setView('home');
        }}
        className="flex items-center gap-2 text-gray-500 hover:text-blue-600 font-medium transition-colors mb-4"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>ফিরে যান</span>
      </button>

      <div className="bg-white rounded-[2.5rem] p-8 md:p-12 border border-gray-100 shadow-2xl space-y-10">
        <div className="text-center space-y-2">
          <h2 className="text-3xl md:text-4xl font-black text-gray-900">বয়স ক্যালকুলেটর</h2>
          <p className="text-gray-500">আপনার সঠিক বয়স বছর, মাস এবং দিন হিসেবে দেখুন</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <span className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm">১</span>
              জন্ম তারিখ
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {['দিন', 'মাস', 'বছর'].map((label, i) => (
                <div key={label} className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase ml-1">{label}</label>
                  <input 
                    type="number"
                    placeholder={i === 2 ? "YYYY" : label === 'দিন' ? "DD" : "MM"}
                    value={i === 0 ? birthDate.d : i === 1 ? birthDate.m : birthDate.y}
                    onChange={(e) => setBirthDate(prev => ({ 
                      ...prev, 
                      [i === 0 ? 'd' : i === 1 ? 'm' : 'y']: e.target.value 
                    }))}
                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all font-bold text-center"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <span className="w-8 h-8 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-sm">২</span>
              বর্তমান সময়
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {['দিন', 'মাস', 'বছর'].map((label, i) => (
                <div key={label} className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase ml-1">{label}</label>
                  <input 
                    type="number"
                    placeholder={i === 2 ? "YYYY" : label === 'দিন' ? "DD" : "MM"}
                    value={i === 0 ? targetDate.d : i === 1 ? targetDate.m : targetDate.y}
                    onChange={(e) => setTargetDate(prev => ({ 
                      ...prev, 
                      [i === 0 ? 'd' : i === 1 ? 'm' : 'y']: e.target.value 
                    }))}
                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 focus:ring-2 focus:ring-green-500 outline-none transition-all font-bold text-center"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        <button 
          onClick={calculateAge}
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-5 rounded-[2rem] font-black text-xl hover:shadow-2xl hover:shadow-blue-200 transition-all active:scale-[0.98] shadow-xl shadow-blue-100 flex items-center justify-center gap-2 group"
        >
          <span>বয়স দেখুন</span>
          <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
        </button>

        <AnimatePresence>
          {ageResult && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative p-1 rounded-[2.5rem] bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 overflow-hidden shadow-2xl"
            >
              <div className="absolute inset-0 bg-white/20 backdrop-blur-3xl animate-pulse"></div>
              <div className="relative bg-white/95 rounded-[2.4rem] p-8 md:p-12 text-center space-y-6">
                <div className="flex items-center justify-center gap-2 text-sm font-black text-blue-600 uppercase tracking-widest bg-blue-50 w-max mx-auto px-4 py-2 rounded-full mb-4">
                  <Clock className="w-4 h-4" />
                  সঠিক ফলাফল
                </div>
                
                <div className="grid grid-cols-3 gap-4 md:gap-8">
                  {[
                    { label: 'বছর', val: ageResult.y, color: 'text-blue-600' },
                    { label: 'মাস', val: ageResult.m, color: 'text-purple-600' },
                    { label: 'দিন', val: ageResult.d, color: 'text-pink-600' }
                  ].map((item) => (
                    <div key={item.label} className="space-y-1">
                      <div className={cn("text-4xl md:text-6xl font-black", item.color)}>
                        {item.val}
                      </div>
                      <div className="text-gray-500 font-bold">{item.label}</div>
                    </div>
                  ))}
                </div>

                <div className="pt-8 border-t border-gray-100">
                  <p className="text-gray-600 font-medium">
                    এই চমৎকার ক্যালকুলেটরটি তৈরি করা হয়েছে <span className="text-red-500 font-bold">Tom Tec Zone</span> এর সৌজন্যে।
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );

  const handleCalcClick = (val: string) => {
    if (val === 'C') {
      setCalcDisplay('0');
      setCalcFormula('');
      return;
    }
    if (val === '=') {
      try {
        // Simple evaluation logic (caution: eval/Function can be dangerous, but for a simple calc...)
        // Replacing symbols for compatibility
        let formula = calcFormula || calcDisplay;
        formula = formula.replace(/×/g, '*').replace(/÷/g, '/');
        // Handling scientific functions
        formula = formula.replace(/sin\(/g, 'Math.sin(')
                         .replace(/cos\(/g, 'Math.cos(')
                         .replace(/tan\(/g, 'Math.tan(')
                         .replace(/log\(/g, 'Math.log10(')
                         .replace(/ln\(/g, 'Math.log(')
                         .replace(/√\(/g, 'Math.sqrt(')
                         .replace(/π/g, 'Math.PI')
                         .replace(/e/g, 'Math.E');
        
        // Convert degrees to radians for trig
        if (formula.includes('Math.sin') || formula.includes('Math.cos') || formula.includes('Math.tan')) {
           // This is a naive replacement for demo purposes
        }

        const res = new Function(`return ${formula}`)();
        setCalcDisplay(Number.isFinite(res) ? res.toString() : 'Error');
        setCalcFormula('');
      } catch (e) {
        setCalcDisplay('Error');
      }
      return;
    }
    if (val === 'DEL') {
      setCalcDisplay(prev => prev.length > 1 ? prev.slice(0, -1) : '0');
      return;
    }
    
    setCalcDisplay(prev => prev === '0' || prev === 'Error' ? val : prev + val);
    setCalcFormula(prev => prev + val);
  };

  const renderMathCalculator = () => (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="max-w-md mx-auto py-8"
    >
      <button 
        onClick={() => {
          resetAllStates();
          setView('home');
        }}
        className="flex items-center gap-2 text-gray-500 hover:text-blue-600 font-medium transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>ফিরে যান</span>
      </button>

      <div className="bg-gray-900 rounded-[3rem] p-6 shadow-2xl border-4 border-gray-800 overflow-hidden">
        <div className="bg-gray-800/50 rounded-2xl p-6 mb-6 text-right space-y-2 h-32 flex flex-col justify-end">
          <div className="text-gray-400 text-sm font-mono overflow-ellipsis truncate">{calcFormula}</div>
          <div className="text-white text-4xl font-bold font-mono tracking-wider overflow-hidden">{calcDisplay}</div>
        </div>

        <div className="grid grid-cols-4 gap-3">
          {[
            'sin(', 'cos(', 'tan(', 'log(',
            '√(', 'π', 'e', '^',
            '(', ')', 'C', 'DEL',
            '7', '8', '9', '÷',
            '4', '5', '6', '×',
            '1', '2', '3', '-',
            '0', '.', '=', '+'
          ].map((btn) => {
            const isOp = ['+', '-', '×', '÷', '=', 'C', 'DEL'].includes(btn);
            const isSci = ['sin(', 'cos(', 'tan(', 'log(', '√(', 'π', 'e', '^', '(', ')'].includes(btn);
            return (
              <button
                key={btn}
                onClick={() => handleCalcClick(btn)}
                className={cn(
                  "p-4 rounded-2xl text-lg font-bold transition-all active:scale-90",
                  btn === '=' ? "bg-blue-600 text-white col-span-1 shadow-lg shadow-blue-900/20" :
                  isOp ? "bg-gray-700 text-orange-400" :
                  isSci ? "bg-gray-800 text-blue-300 text-sm" :
                  "bg-gray-800 text-white"
                )}
              >
                {btn === 'sin(' ? 'sin' : btn === 'cos(' ? 'cos' : btn === 'tan(' ? 'tan' : btn === 'log(' ? 'log' : btn}
              </button>
            );
          })}
        </div>
      </div>
      <p className="text-center text-gray-400 mt-6 text-sm">সায়েন্টিফিক অংক ক্যালকুলেটর - Tom Tec Zone</p>
    </motion.div>
  );

  const handleCurrencyConvert = async () => {
    if (!currencyFrom || !currencyTo || !currencyAmount) return;
    setIsCurrencyLoading(true);
    const result = await getCurrencyRate(currencyFrom, currencyTo, currencyAmount);
    setCurrencyResult(result);
    setIsCurrencyLoading(false);
  };

  const handleGenerateContent = async () => {
    if (!videoAbout.trim()) {
      alert('আপনার ভিডিও সম্পর্কে কিছু লিখুন');
      return;
    }
    setIsCreationLoading(true);
    const result = await generateContentMetadata(videoAbout, platform);
    setCreationResult(result);
    saveToHistory('content-creation', `${platform}: ${videoAbout.slice(0, 20)}...`, result.description);
    setIsCreationLoading(false);
  };

  const handleGeneratePhotoPrompt = async () => {
    setIsPhotoLoading(true);
    const result = await generateImageEditingPrompt(photoPreference);
    if (result) {
      // In a real app, we would generate a preview image here.
      // For this demo, we'll use high-quality Unsplash images that represent the styles.
      const previews: any = {
        'সাইবারপাঙ্ক যোদ্ধা': 'https://images.unsplash.com/photo-1605810230434-7631ac76ec81?auto=format&fit=crop&q=80&w=800',
        'রাজকীয় রেনেসাঁ রাজা': 'https://images.unsplash.com/photo-1599058917233-358384b060ef?auto=format&fit=crop&q=80&w=800',
        'ভবিষ্যতের মহাকাশচারী': 'https://images.unsplash.com/photo-1614728263952-84ea256f9679?auto=format&fit=crop&q=80&w=800',
        'কর্পোরেট প্রফেশনাল': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=800',
        'ফ্যান্টাসি উইজার্ড': 'https://images.unsplash.com/photo-1516110833967-0b5716ca1387?auto=format&fit=crop&q=80&w=800',
        'স্ট্রিটওয়্যার মডেল': 'https://images.unsplash.com/photo-1520975954732-35dd2229969e?auto=format&fit=crop&q=80&w=800'
      };
      
      setPhotoGenPrompt({
        ...result,
        previewUrl: previews[result.styleName] || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=800'
      });
    }
    setIsPhotoLoading(false);
  };

  // Voice Chat Logic
  const requestMicPermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop()); // Stop the stream immediately after permission is granted
      return true;
    } catch (err: any) {
      console.error("Mic permission error:", err);
      if (err.name === 'NotAllowedError') {
        setVoiceError('মাইক্রোফোন ব্যবহারের অনুমতি পাওয়া যায়নি। ব্রাউজার সেটিংস থেকে অনুমতি দিন।');
      } else {
        setVoiceError('মাইক্রোফন এক্সেস করতে সমস্যা হচ্ছে। আপনার ডিভাইসের সেটিংস চেক করুন।');
      }
      return false;
    }
  };

  const stopSpeaking = () => {
    if (audioSourceRef.current) {
      try {
        audioSourceRef.current.stop();
        audioSourceRef.current.disconnect();
      } catch (e) {
        console.error("Stop speaking error", e);
      }
      audioSourceRef.current = null;
    }
    setIsSpeaking(false);
  };

  const startListening = async () => {
    stopSpeaking(); // Stop AI if it's currently speaking
    if (!('webkitSpeechRecognition' in window)) {
      alert('দুঃখিত, আপনার ব্রাউজার ভয়েস সাপোর্ট করে না। অনুগ্রহ করে ক্রোম ব্রাউজার ব্যবহার করুন।');
      return;
    }

    setVoiceError(null);
    const hasPermission = await requestMicPermission();
    if (!hasPermission) return;

    if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
      await audioContextRef.current.resume();
    }

    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.lang = 'bn-BD';
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setIsListening(true);
      setVoiceTranscription('');
      setVoiceAIResponse('');
      setVoiceError(null);
    };

    recognition.onresult = async (event: any) => {
      if (!event.results || event.results.length === 0) return;
      
      const transcript = Array.from(event.results)
        .map((result: any) => result[0])
        .map((result: any) => result.transcript)
        .join('');
      
      setVoiceTranscription(transcript);
      
      const lastResult = event.results[event.results.length - 1];
      if (lastResult.isFinal) {
        setIsListening(false);
        handleVoiceConversation(transcript);
      }
    };

    recognition.onerror = (event: any) => {
      let errorMessage = 'একটি সমস্যা হয়েছে। আবার চেষ্টা করুন।';
      if (event.error === 'not-allowed') {
        errorMessage = 'মাইক্রোফোন ব্যবহারের অনুমতি পাওয়া যায়নি। ব্রাউজার সেটিংস থেকে অনুমতি দিন।';
      } else if (event.error === 'no-speech') {
        errorMessage = 'কোনো কথা শোনা যায়নি। আবার চেষ্টা করুন।';
      } else if (event.error === 'network') {
        errorMessage = 'নেটওয়ার্ক সমস্যা। আপনার ইন্টারনেট কানেকশন চেক করুন।';
      }
      setVoiceError(errorMessage);
      console.error(event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  const handleVoiceConversation = async (userText: string) => {
    setIsVoiceResponding(true);
    setVoiceError(null);
    const history = [...voiceHistory, { role: 'user' as const, parts: [{ text: userText }] }];
    
    // New optimized multimodal response (Text + Audio in one call)
    const result = await getMultimodalVoiceResponse(userText, voiceHistory);
    
    if (!result) {
      setVoiceError('এআই রেসপন্স পেতে সমস্যা হচ্ছে। নেটওয়ার্ক চেক করে আবার চেষ্টা করুন।');
      setIsVoiceResponding(false);
      return;
    }

    setVoiceAIResponse(result.text);
    setVoiceHistory([...history, { role: 'model' as const, parts: [{ text: result.text }] }]);
    setIsVoiceResponding(false);

    // Instant Playback
    if (result.audio) {
      playPCM(result.audio);
    } else if (result.text) {
      handleQuestionTTS(result.text);
    }
  };

  const playPCM = (base64: string, sampleRate = 24000) => {
    try {
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const pcmData = new Int16Array(bytes.buffer);
      
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const audioContext = audioContextRef.current;
      const buffer = audioContext.createBuffer(1, pcmData.length, sampleRate);
      const channelData = buffer.getChannelData(0);
      for (let i = 0; i < pcmData.length; i++) {
        channelData[i] = pcmData[i] / 32768;
      }
      const source = audioContextRef.current.createBufferSource();
      source.buffer = buffer;
      source.connect(audioContextRef.current.destination);
      source.onended = () => {
        if (audioSourceRef.current === source) {
          setIsSpeaking(false);
          audioSourceRef.current = null;
        }
      };
      stopSpeaking();
      audioSourceRef.current = source;
      setIsSpeaking(true);
      source.start();
    } catch (error) {
      console.error("Audio Playback Error:", error);
    }
  };

  const renderVoiceChat = () => (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-4xl mx-auto py-8 space-y-8"
    >
      <button 
        onClick={() => {
          resetAllStates();
          setView('home');
        }}
        className="flex items-center gap-2 text-gray-500 hover:text-blue-600 font-medium transition-colors mb-4"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>ফিরে যান</span>
      </button>

      <div className="bg-white rounded-[2.5rem] p-8 md:p-12 shadow-2xl border border-gray-100 space-y-12 text-center">
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-blue-500 to-indigo-600 w-24 h-24 rounded-[2rem] flex items-center justify-center mx-auto shadow-2xl shadow-blue-200">
            <Mic className="text-white w-12 h-12" />
          </div>
          <h2 className="text-4xl font-black text-gray-900 tracking-tight">AI শিক্ষক লাইভ</h2>
          <p className="text-gray-500 font-medium">সরাসরি কথা বলুন আপনার এআই শিক্ষকের সাথে</p>
        </div>

        <div className="relative py-12">
          {/* Animated Background Rings */}
          {isListening && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-64 h-64 bg-blue-100 rounded-full animate-ping opacity-20"></div>
              <div className="absolute w-48 h-48 bg-blue-200 rounded-full animate-pulse opacity-20"></div>
            </div>
          )}

            <div className="relative z-10 flex flex-col items-center gap-12">
              <div className="flex items-center gap-6">
                <button 
                  onClick={startListening}
                  disabled={isListening || isVoiceResponding}
                  className={cn(
                    "w-32 h-32 rounded-full flex items-center justify-center shadow-2xl transition-all active:scale-90 disabled:cursor-not-allowed",
                    isListening ? "bg-red-500 shadow-red-200" : isVoiceResponding ? "bg-gray-200" : "bg-blue-600 hover:bg-blue-700 shadow-blue-200"
                  )}
                >
                  {isListening ? (
                    <MicOff className="text-white w-12 h-12" />
                  ) : isVoiceResponding ? (
                    <RefreshCcw className="text-gray-400 w-12 h-12 animate-spin" />
                  ) : (
                    <Mic className="text-white w-12 h-12" />
                  )}
                </button>

                {isSpeaking && (
                  <button 
                    onClick={stopSpeaking}
                    className="w-16 h-16 rounded-full bg-red-100 hover:bg-red-200 flex items-center justify-center text-red-600 shadow-lg transition-all active:scale-90"
                    title="Stop AI Voice"
                  >
                    <VolumeX className="w-8 h-8" />
                  </button>
                )}
              </div>

            <div className="space-y-8 w-full max-w-lg mx-auto">
              {voiceError && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-red-50 border-2 border-red-100 p-6 rounded-3xl flex items-center gap-4 text-left"
                >
                  <div className="bg-red-100 p-2 rounded-xl">
                    <AlertCircle className="w-6 h-6 text-red-600" />
                  </div>
                  <p className="text-red-700 font-bold text-sm">{voiceError}</p>
                </motion.div>
              )}

              {voiceTranscription && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-gray-50 p-6 rounded-3xl border border-gray-100 shadow-sm"
                >
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">আপনি বলেছেন:</span>
                  <p className="text-gray-800 font-bold text-lg leading-relaxed">"{voiceTranscription}"</p>
                </motion.div>
              )}

              {isVoiceResponding && (
                <div className="flex items-center justify-center gap-2 text-blue-600 font-bold">
                  <span className="flex gap-1">
                    <span className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></span>
                    <span className="w-2 h-2 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                    <span className="w-2 h-2 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                  </span>
                  <span>শিক্ষক ভাবছেন...</span>
                </div>
              )}

              {voiceAIResponse && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-blue-600 p-8 rounded-[2rem] shadow-xl shadow-blue-100 text-left space-y-4 relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -mr-12 -mt-12 blur-2xl"></div>
                  <div className="flex items-center gap-3 text-blue-100 mb-2">
                    <Volume2 className="w-5 h-5" />
                    <span className="text-[10px] font-black uppercase tracking-widest">AI শিক্ষক রেসপন্স</span>
                  </div>
                  <p className="text-white font-bold text-lg leading-relaxed">{voiceAIResponse}</p>
                </motion.div>
              )}
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-gray-50 flex items-center justify-center gap-8">
          <div className="flex items-center gap-2 text-xs font-bold text-gray-400">
            <CheckCircle2 className="w-4 h-4 text-green-500" />
            রিয়েল-টাইম কনভার্সেশন
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-gray-400">
            <CheckCircle2 className="w-4 h-4 text-green-500" />
            বাংলা ভয়েস সাপোর্ট
          </div>
        </div>
      </div>
    </motion.div>
  );

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopyFeedback(id);
    setTimeout(() => setCopyFeedback(null), 2000);
  };

  const renderContentCreation = () => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto py-8 space-y-8"
    >
      <button 
        onClick={() => {
          resetAllStates();
          setView('home');
        }}
        className="flex items-center gap-2 text-gray-500 hover:text-blue-600 font-medium transition-colors mb-4"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>ফিরে যান</span>
      </button>

      <div className="bg-white rounded-[2.5rem] p-8 md:p-12 shadow-2xl border border-gray-100 space-y-10">
        <div className="flex items-center gap-4">
          <div className="bg-red-100 p-4 rounded-2xl">
            <Video className="text-red-600 w-8 h-8" />
          </div>
          <div>
            <h2 className="text-3xl font-black text-gray-900">কনটেন্ট ক্রিয়েশন</h2>
            <p className="text-gray-500">YouTube ও Facebook ভিডিওর জন্য মেটাডেটা জেনারেটর</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-400 ml-1">প্ল্যাটফর্ম সিলেক্ট করুন</label>
              <select 
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-5 focus:ring-2 focus:ring-red-500 outline-none transition-all font-bold appearance-none"
              >
                <option value="YouTube">YouTube</option>
                <option value="Facebook">Facebook</option>
                <option value="TikTok">TikTok</option>
                <option value="Instagram">Instagram</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-400 ml-1">আপনার ভিডিও সম্পর্কে লিখুন</label>
              <textarea 
                value={videoAbout}
                onChange={(e) => setVideoAbout(e.target.value)}
                placeholder="যেমন: ১ মিনিটে পাসপোর্ট তৈরির নিয়ম বা আজকের ব্লগ ভিডিও..."
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-5 focus:ring-2 focus:ring-red-500 outline-none transition-all font-medium h-40 resize-none"
              />
            </div>

            <button 
              onClick={handleGenerateContent}
              disabled={isCreationLoading}
              className="w-full bg-red-600 text-white py-5 rounded-2xl font-black text-xl hover:bg-red-700 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-red-100"
            >
              {isCreationLoading ? 'জেনারেট করা হচ্ছে...' : 'ম্যাজিক দেখুন'}
              {!isCreationLoading && <PlusCircle className="w-6 h-6" />}
            </button>
          </div>

          <div className="bg-gray-50 rounded-3xl p-8 border border-gray-100 h-full min-h-[300px] flex flex-col items-center justify-center text-center space-y-4">
            <div className="bg-white p-4 rounded-full shadow-sm">
              <History className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-bold text-gray-800">কীভাবে কাজ করে?</h3>
            <p className="text-gray-500 text-sm leading-relaxed">আপনার ভিডিওর বিষয়বস্তু লিখুন এবং জেনারেট বাটনে ক্লিক করুন। আমাদের AI আপনার জন্য সেরা ৫টি টাইটেল, SEO ডেসক্রিপশন এবং হ্যাশট্যাগ তৈরি করে দেবে।</p>
          </div>
        </div>

        <AnimatePresence>
          {creationResult && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-10 pt-10 border-t border-gray-100"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-black text-gray-900 flex items-center gap-2">
                    <TypeIcon className="w-5 h-5 text-red-600" />
                    টাইটেল সাজেশনস
                  </h3>
                </div>
                <div className="grid grid-cols-1 gap-3">
                  {creationResult.titles.map((title, i) => (
                    <div 
                      key={i} 
                      className="group flex items-center justify-between bg-white border border-gray-100 p-4 rounded-2xl hover:border-red-200 hover:shadow-md transition-all"
                    >
                      <span className="font-bold text-gray-800">{title}</span>
                      <button 
                        onClick={() => copyToClipboard(title, `title-${i}`)}
                        className={cn(
                          "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all",
                          copyFeedback === `title-${i}` ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        )}
                      >
                        {copyFeedback === `title-${i}` ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                        <span>{copyFeedback === `title-${i}` ? 'কপি হয়েছে' : 'কপি'}</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-black text-gray-900 flex items-center gap-2">
                    <Hash className="w-5 h-5 text-red-600" />
                    ডেসক্রিপশন বক্স
                  </h3>
                  <button 
                    onClick={() => copyToClipboard(creationResult.description, 'full-desc')}
                    className={cn(
                      "flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-black transition-all shadow-sm",
                      copyFeedback === 'full-desc' ? "bg-green-600 text-white" : "bg-red-600 text-white hover:bg-red-700"
                    )}
                  >
                    {copyFeedback === 'full-desc' ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <Copy className="w-5 h-5" />
                    )}
                    <span>সব কপি করুন</span>
                  </button>
                </div>
                
                <div className="relative group">
                  <div className="absolute inset-0 bg-red-100 rounded-3xl blur-xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
                  <pre className="relative bg-white border-2 border-red-100 rounded-3xl p-8 font-mono text-sm leading-relaxed whitespace-pre-wrap text-gray-700 h-[500px] overflow-y-auto custom-scrollbar shadow-inner">
                    {creationResult.description}
                  </pre>
                </div>
              </div>

              <div className="bg-red-50 p-6 rounded-3xl text-center">
                <p className="text-red-700 font-bold">
                  এই ডেসক্রিপশনটি SEO ফ্রেন্ডলি এবং কপিরাইট ডিসক্লেইমার সহ তৈরি করা হয়েছে।
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );

  const renderCurrencyConverter = () => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto py-8"
    >
      <button 
        onClick={() => {
          resetAllStates();
          setView('home');
        }}
        className="flex items-center gap-2 text-gray-500 hover:text-blue-600 font-medium transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>ফিরে যান</span>
      </button>

      <div className="bg-white rounded-[2.5rem] p-8 md:p-12 shadow-2xl border border-gray-100 space-y-8">
        <div className="flex items-center gap-3">
          <div className="bg-cyan-100 p-3 rounded-2xl">
            <Coins className="text-cyan-600 w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-gray-900">টাকার মান দেখুন</h2>
            <p className="text-gray-500 text-sm">কারেন্সি ও ক্রিপ্টো কনভার্টার</p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-400 ml-1">পরিমাণ</label>
            <input 
              type="number"
              value={currencyAmount}
              onChange={(e) => setCurrencyAmount(Number(e.target.value))}
              placeholder="পরিমাণ লিখুন"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-5 focus:ring-2 focus:ring-cyan-500 outline-none transition-all font-bold text-xl"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-400 ml-1">কারেন্সি থেকে</label>
              <input 
                type="text"
                value={currencyFrom}
                onChange={(e) => setCurrencyFrom(e.target.value.toUpperCase())}
                placeholder="যেমন: USD, BTC"
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-5 focus:ring-2 focus:ring-cyan-500 outline-none transition-all font-bold"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-400 ml-1">কারেন্সি তে</label>
              <input 
                type="text"
                value={currencyTo}
                onChange={(e) => setCurrencyTo(e.target.value.toUpperCase())}
                placeholder="যেমন: BDT, ETH"
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-5 focus:ring-2 focus:ring-cyan-500 outline-none transition-all font-bold"
              />
            </div>
          </div>

          <button 
            onClick={handleCurrencyConvert}
            disabled={isCurrencyLoading}
            className="w-full bg-cyan-600 text-white py-5 rounded-2xl font-bold text-lg hover:bg-cyan-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isCurrencyLoading ? 'লোড হচ্ছে...' : 'বর্তমান রেট দেখুন'}
            {!isCurrencyLoading && <ChevronRight className="w-5 h-5" />}
          </button>
        </div>

        {currencyResult && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-8 rounded-[2rem] bg-cyan-50 border-2 border-cyan-100 text-center space-y-4"
          >
            <div className="text-cyan-600 font-bold uppercase tracking-widest text-xs">কনভার্ট রেজাল্ট</div>
            <div className="text-3xl md:text-5xl font-black text-gray-900">
              {currencyResult.result} <span className="text-xl text-cyan-600">{currencyTo}</span>
            </div>
            <div className="text-gray-500 text-sm">১ {currencyFrom} = {currencyResult.rate} {currencyTo}</div>
            <div className="pt-4 border-t border-cyan-100 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-medium text-cyan-700">
              <span>আপডেট: {currencyResult.lastUpdated}</span>
              <span>উৎস: {currencyResult.source}</span>
            </div>
            <p className="text-sm text-gray-600 italic bg-white/50 p-4 rounded-xl">{currencyResult.note}</p>
          </motion.div>
        )}
      </div>
    </motion.div>
  );


  return (
    <div className="min-h-screen bg-[#FDFDFF] font-sans selection:bg-blue-100 selection:text-blue-900 flex flex-col">
      <Navbar onViewChange={(v) => {
        resetAllStates();
        setView(v);
        if (v !== 'home') triggerPromo();
      }} />
      <PromoOverlay showPromo={showPromo} setShowPromo={setShowPromo} />
      <HistoryOverlay 
        showHistory={showHistory} 
        setShowHistory={setShowHistory} 
        history={history}
        setContent={setContent}
        setSubject={setSubject}
        setView={setView}
      />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-1 w-full">
        <AnimatePresence mode="wait">
          <SubscriberLock 
            isSubscribed={isSubscribed}
            isUnlocking={isUnlocking}
            unlockingTimer={unlockingTimer}
            handleUnlock={handleUnlock}
          >
            {view === 'home' && renderHome()}
            {view === 'guide' && renderForm('বোর্ড পরীক্ষার গাইড', () => handleGenerate('guide'), 'নোট তৈরি করুন')}
            {view === 'short-read' && renderForm('সংক্ষিপ্ত পড়াশোনা', () => handleGenerate('short-read'), 'প্রশ্ন ও উত্তর দেখুন')}
            {view === 'exam-prep' && renderForm('পরীক্ষার প্রস্তুতি', () => handleGenerate('exam-prep'), 'প্রস্তুতি শুরু করুন')}
            {view === 'age-calc' && renderAgeCalculator()}
            {view === 'math-calc' && renderMathCalculator()}
            {view === 'currency-conv' && renderCurrencyConverter()}
            {view === 'content-creation' && renderContentCreation()}
            {view === 'photo-gen' && renderPhotoGen()}
            {view === 'voice-chat' && renderVoiceChat()}
            {view === 'mcq' && (
              questions.length === 0 
                ? renderForm('MCQ কুইজ পরীক্ষা', startMCQ, 'কুইজ শুরু করুন')
                : renderMCQ()
            )}
          </SubscriberLock>
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  );
}
