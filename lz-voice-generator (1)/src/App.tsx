import { useState, useEffect, useCallback } from 'react';
import { 
  Mic, 
  Play, 
  Download, 
  History as HistoryIcon, 
  Settings2, 
  User, 
  Sparkles,
  Volume2,
  Trash2,
  Type,
  X,
  Languages
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from './utils/cn';

// --- Types ---
interface Voice {
  id: string;
  name: string;
  gender: 'male' | 'female';
  dialect: string;
}

interface Generation {
  id: string;
  text: string;
  voice: string;
  date: string;
}

// --- Constants ---
const LEZGI_VOICES: Voice[] = [
  { id: 'saida', name: 'Саида', gender: 'female', dialect: 'Кюринский (Стандарт)' },
  { id: 'rahman', name: 'Рахман', gender: 'male', dialect: 'Ахтынский' },
  { id: 'leila', name: 'Лейла', gender: 'female', dialect: 'Кусарский' },
  { id: 'murad', name: 'Мурад', gender: 'male', dialect: 'Яркинский' },
];

const QUICK_PHRASES = [
  { cyrillic: 'Шаба къуьре кьуьлер ийиз!', latin: 'Shaba qüre qüler iyiz!', translation: 'Пойдем танцевать лезгинку!' },
  { cyrillic: 'Вун атуй, рагъ атуй!', latin: 'Vun atuy, rağ atuy!', translation: 'Добро пожаловать!' },
  { cyrillic: 'Лезги чIал — зи хайи чIал я.', latin: 'Lezgi č’al — zi xayi č’al ya.', translation: 'Лезгинский язык — мой родной язык.' },
  { cyrillic: 'Сагърай лезгияр!', latin: 'Sağray lezgiyar!', translation: 'Слава лезгинам!' },
];

// --- Component ---
export default function App() {
  const [text, setText] = useState('');
  const [isCyrillic, setIsCyrillic] = useState(true);
  const [selectedVoice, setSelectedVoice] = useState(LEZGI_VOICES[0]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [history, setHistory] = useState<Generation[]>([]);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('elevenlabs_key') || '');
  const [showSettings, setShowSettings] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Initialize History safely
  useEffect(() => {
    try {
      const saved = localStorage.getItem('lezgi_history');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setHistory(parsed);
      }
    } catch (e) {
      console.error('Failed to load history', e);
    }
  }, []);

  // Persist History
  useEffect(() => {
    localStorage.setItem('lezgi_history', JSON.stringify(history));
  }, [history]);

  // Real voice synthesis for simulation
  const speakTextFallback = useCallback((textToSpeak: string) => {
    if (!window.speechSynthesis) return;
    
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    const voices = window.speechSynthesis.getVoices();
    const ruVoice = voices.find(v => v.lang.startsWith('ru')) || voices[0];
    
    if (ruVoice) utterance.voice = ruVoice;
    utterance.pitch = selectedVoice.gender === 'female' ? 1.2 : 0.8;
    utterance.rate = 0.9;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }, [selectedVoice]);

  const handleGenerate = async () => {
    if (!text.trim()) return;
    setIsGenerating(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const newGen: Generation = {
        id: Date.now().toString(),
        text: text.trim(),
        voice: selectedVoice.name,
        date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setHistory(prev => [newGen, ...prev].slice(0, 50));
      speakTextFallback(text);
      
    } catch (error) {
      console.error(error);
      alert('Ошибка синтеза.');
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadHistoryItem = (item: Generation) => {
    alert(`Загрузка аудио для: "${item.text.slice(0, 20)}..." (Демо режим)`);
  };

  const deleteHistoryItem = (id: string) => {
    setHistory(prev => prev.filter(h => h.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-slate-100 font-sans selection:bg-emerald-500/30">
      {/* Header */}
      <nav className="border-b border-white/5 bg-black/20 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Mic className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
                Lezgi AI Voice
              </h1>
              <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-widest leading-none">AI Agent Platform</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 hover:bg-white/5 rounded-full transition-colors relative"
            >
              <Settings2 className="w-5 h-5 text-slate-400" />
              {apiKey && <span className="absolute top-1 right-1 w-2 h-2 bg-emerald-500 rounded-full border-2 border-[#0a0a0c]"></span>}
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Avatar & Voices */}
        <div className="lg:col-span-4 space-y-6">
          {/* Avatar Card */}
          <div className="relative aspect-square rounded-3xl overflow-hidden border border-white/10 bg-gradient-to-b from-white/5 to-transparent group">
            <img 
              src="https://images.unsplash.com/photo-1614283233556-f35b0c801ef1?q=80&w=1000&auto=format&fit=crop" 
              alt="AI Agent" 
              className={cn(
                "w-full h-full object-cover transition-transform duration-700",
                isSpeaking ? 'scale-110' : 'scale-100'
              )}
            />
            
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
            
            {isSpeaking && (
              <div className="absolute bottom-10 left-0 right-0 flex justify-center items-end gap-1 h-12 z-10">
                {[...Array(12)].map((_, i) => (
                  <motion.div
                    key={i}
                    animate={{ height: [10, 40, 15, 35, 10] }}
                    transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.1 }}
                    className="w-1.5 bg-emerald-400 rounded-full shadow-[0_0_15px_rgba(52,211,153,0.5)]"
                  />
                ))}
              </div>
            )}

            <div className="absolute bottom-6 left-6 z-10">
              <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-bold px-2 py-1 rounded-md border border-emerald-500/30 uppercase tracking-tighter">
                {isSpeaking ? 'Говорит...' : 'Ожидание'}
              </span>
              <h3 className="text-xl font-bold mt-2 text-white">{selectedVoice.name}</h3>
              <p className="text-white/60 text-sm">{selectedVoice.dialect}</p>
            </div>
          </div>

          {/* Voice Selector */}
          <div className="bg-white/5 rounded-3xl p-6 border border-white/5">
            <h3 className="text-sm font-semibold text-slate-400 mb-4 flex items-center gap-2">
              <User className="w-4 h-4" /> Выберите голос
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {LEZGI_VOICES.map((voice) => (
                <button
                  key={voice.id}
                  onClick={() => setSelectedVoice(voice)}
                  className={cn(
                    "p-3 rounded-2xl border transition-all text-left",
                    selectedVoice.id === voice.id 
                    ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.1)]" 
                    : "bg-white/5 border-white/5 hover:border-white/20 text-slate-400"
                  )}
                >
                  <p className="font-bold text-sm">{voice.name}</p>
                  <p className="text-[10px] opacity-60 truncate">{voice.gender === 'male' ? 'Мужской' : 'Женский'}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Editor & Controls */}
        <div className="lg:col-span-8 space-y-6">
          
          <AnimatePresence>
            {showSettings && (
              <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-emerald-500/10 border border-emerald-500/20 rounded-3xl p-6 mb-6 relative overflow-hidden"
              >
                <div className="flex items-center justify-between mb-4 relative z-10">
                  <div className="flex items-center gap-2 text-emerald-400">
                    <Settings2 className="w-5 h-5" />
                    <h3 className="font-bold">Настройки ElevenLabs</h3>
                  </div>
                  <button onClick={() => setShowSettings(false)} className="text-emerald-400/50 hover:text-emerald-400">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="flex gap-3 relative z-10">
                  <input 
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="Ваш API Key"
                    className="flex-1 bg-black/40 border border-emerald-500/30 rounded-xl px-4 py-2 text-sm text-emerald-200 outline-none focus:border-emerald-500 transition-colors"
                  />
                  <button 
                    onClick={() => {
                      localStorage.setItem('elevenlabs_key', apiKey);
                      setShowSettings(false);
                    }}
                    className="bg-emerald-500 hover:bg-emerald-400 text-black font-bold px-6 py-2 rounded-xl transition-all"
                  >
                    Сохранить
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main Editor */}
          <div className="bg-white/5 rounded-3xl border border-white/5 p-8 flex flex-col gap-6 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setIsCyrillic(!isCyrillic)}
                  className="flex items-center gap-2 bg-white/5 hover:bg-white/10 px-4 py-2 rounded-full border border-white/5 transition-colors"
                >
                  <Type className="w-4 h-4 text-emerald-400" />
                  <span className="text-sm font-medium">{isCyrillic ? 'Кириллица' : 'Латиница'}</span>
                </button>
                <div className="h-4 w-px bg-white/10" />
                <span className="text-xs text-slate-500">{text.length} симв.</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-500/80">
                <Languages className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-tighter">Lezgi (LEZ)</span>
              </div>
            </div>

            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={isCyrillic ? "Вут авуна кIанда?" : "Vut avuna k'anda?"}
              className="w-full h-48 bg-transparent text-2xl font-medium placeholder:text-white/10 focus:outline-none resize-none leading-relaxed"
            />

            <div className="space-y-3">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-2">Быстрые фразы</p>
              <div className="flex flex-wrap gap-2">
                {QUICK_PHRASES.map((phrase, idx) => (
                  <button
                    key={idx}
                    onClick={() => setText(isCyrillic ? phrase.cyrillic : phrase.latin)}
                    className="text-xs bg-white/5 hover:bg-white/10 hover:border-emerald-500/30 border border-white/5 px-4 py-2 rounded-full transition-all group/phrase"
                  >
                    <span className="text-slate-300">{isCyrillic ? phrase.cyrillic : phrase.latin}</span>
                    <span className="ml-2 text-slate-600 group-hover/phrase:text-emerald-500/50">— {phrase.translation}</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={!text.trim() || isGenerating}
              className={cn(
                "w-full py-5 rounded-2xl font-black text-lg tracking-wider flex items-center justify-center gap-3 transition-all relative overflow-hidden",
                isGenerating 
                ? "bg-slate-800 text-slate-500 cursor-not-allowed" 
                : "bg-emerald-500 hover:bg-emerald-400 text-black shadow-[0_10px_30px_rgba(16,185,129,0.3)] hover:-translate-y-1"
              )}
            >
              {isGenerating ? (
                <>
                  <div className="w-5 h-5 border-2 border-slate-500 border-t-white rounded-full animate-spin" />
                  ГЕНЕРАЦИЯ...
                </>
              ) : (
                <>
                  <Sparkles className="w-6 h-6 fill-current" />
                  СИНТЕЗИРОВАТЬ РЕЧЬ
                </>
              )}
            </button>
          </div>

          {/* History Section */}
          <div className="bg-white/5 rounded-3xl border border-white/5 p-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <HistoryIcon className="w-5 h-5 text-emerald-400" />
                История
              </h3>
              {history.length > 0 && (
                <button 
                  onClick={() => setHistory([])}
                  className="text-xs text-slate-500 hover:text-red-400 transition-colors"
                >
                  Очистить всё
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <div className="py-12 flex flex-col items-center justify-center text-slate-600 border-2 border-dashed border-white/5 rounded-2xl">
                <Volume2 className="w-12 h-12 mb-3 opacity-20" />
                <p>Здесь будут ваши сгенерированные файлы</p>
              </div>
            ) : (
              <div className="space-y-4">
                {history.map((item) => (
                  <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    key={item.id}
                    className="flex items-center justify-between bg-black/40 border border-white/5 p-4 rounded-2xl group hover:border-emerald-500/30 transition-all"
                  >
                    <div className="flex-1 min-w-0 pr-4">
                      <p className="text-sm font-medium truncate mb-1">{item.text}</p>
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] bg-white/5 px-2 py-0.5 rounded text-slate-400">{item.voice}</span>
                        <span className="text-[10px] text-slate-600">{item.date}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => speakTextFallback(item.text)}
                        className="p-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-lg transition-colors"
                      >
                        <Play className="w-4 h-4 fill-current" />
                      </button>
                      <button 
                        onClick={() => downloadHistoryItem(item)}
                        className="p-2 hover:bg-white/5 text-slate-400 rounded-lg transition-colors"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => deleteHistoryItem(item.id)}
                        className="p-2 hover:bg-red-500/10 text-slate-600 hover:text-red-400 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-white/5 text-center">
        <p className="text-slate-500 text-sm">
          Создано для поддержки и сохранения лезгинского языка. 2024 © Lezgi AI Labs
        </p>
      </footer>
    </div>
  );
}
