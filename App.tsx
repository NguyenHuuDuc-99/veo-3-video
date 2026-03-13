
import React, { useState, useEffect, useCallback } from 'react';
import { VeoPrompt, GenerationState, VideoHistoryItem } from './types';
import { generateProfessionalPrompt, generateVeoVideo } from './services/geminiService';
import { PlayIcon, WandIcon, MovieIcon, CheckIcon } from './components/Icons';

// Fix: Use the AIStudio interface and readonly modifier to match the environment's global definition
interface AIStudio {
  hasSelectedApiKey: () => Promise<boolean>;
  openSelectKey: () => Promise<void>;
}

declare global {
  interface Window {
    readonly aistudio: AIStudio;
  }
}

const App: React.FC = () => {
  const [userInput, setUserInput] = useState('');
  const [hasKey, setHasKey] = useState(false);
  const [history, setHistory] = useState<VideoHistoryItem[]>([]);
  const [state, setState] = useState<GenerationState>({
    isGeneratingPrompt: false,
    isGeneratingVideo: false,
    error: null,
    videoUrl: null,
    currentPrompt: null,
    statusMessage: ''
  });

  useEffect(() => {
    const checkKey = async () => {
      const selected = await window.aistudio.hasSelectedApiKey();
      setHasKey(selected);
    };
    checkKey();
  }, []);

  const handleOpenKeySelector = async () => {
    await window.aistudio.openSelectKey();
    // Assume key selection was successful to mitigate race condition
    setHasKey(true);
  };

  const handleGeneratePrompt = async () => {
    if (!userInput.trim()) return;

    setState(prev => ({ ...prev, isGeneratingPrompt: true, error: null, currentPrompt: null, videoUrl: null }));
    try {
      const promptResult = await generateProfessionalPrompt(userInput);
      setState(prev => ({ ...prev, currentPrompt: promptResult, isGeneratingPrompt: false }));
    } catch (err: any) {
      setState(prev => ({ ...prev, isGeneratingPrompt: false, error: "Failed to generate prompt. Please try again." }));
    }
  };

  const handleGenerateVideo = async () => {
    if (!state.currentPrompt) return;

    setState(prev => ({ ...prev, isGeneratingVideo: true, error: null, statusMessage: "Initializing..." }));
    try {
      const videoUrl = await generateVeoVideo(state.currentPrompt.englishPrompt, (msg) => {
        setState(prev => ({ ...prev, statusMessage: msg }));
      });
      
      setState(prev => ({ ...prev, isGeneratingVideo: false, videoUrl }));
      
      const newItem: VideoHistoryItem = {
        id: Date.now().toString(),
        prompt: state.currentPrompt!,
        videoUrl,
        timestamp: Date.now()
      };
      setHistory(prev => [newItem, ...prev]);

    } catch (err: any) {
      let errorMsg = "Video generation failed.";
      // Handle missing API key/billing project error as per guidelines
      if (err.message?.includes("Requested entity was not found")) {
        setHasKey(false);
        errorMsg = "API Key error. Please re-select your key.";
      }
      setState(prev => ({ ...prev, isGeneratingVideo: false, error: errorMsg }));
    }
  };

  return (
    <div className="min-h-screen pb-20 px-4 md:px-0">
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-white/5 bg-black/50 py-4 mb-8">
        <div className="max-w-5xl mx-auto flex items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-white flex items-center justify-center rounded-lg shadow-lg shadow-white/10">
              <MovieIcon className="w-6 h-6 text-black" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">VEO3 Master Director</h1>
              <p className="text-[10px] text-white/40 uppercase tracking-[0.2em]">Commercial & Product Advertising</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {!hasKey ? (
              <button 
                onClick={handleOpenKeySelector}
                className="px-4 py-2 bg-white text-black text-sm font-semibold rounded-full hover:bg-gray-200 transition-all flex items-center gap-2"
              >
                Connect API Key
              </button>
            ) : (
              <div className="flex items-center gap-2 text-green-400 text-xs font-medium">
                <CheckIcon className="w-4 h-4" />
                <span>Connected</span>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto space-y-12">
        {/* Input Section */}
        <section className="space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-3xl md:text-5xl font-serif gradient-text">Visionary Director's Suite</h2>
            <p className="text-white/60 text-sm md:text-base max-w-2xl mx-auto">
              Chuyển đổi ý tưởng của bạn thành các kịch bản hình ảnh đỉnh cao cho Google VEO3. 
              Chuyên biệt cho quảng cáo thương mại và sản phẩm.
            </p>
          </div>

          <div className="glass p-6 md:p-8 rounded-3xl space-y-6 max-w-3xl mx-auto">
            <div className="space-y-4">
              <label className="block text-sm font-medium text-white/80">Ý tưởng sản phẩm (Tiếng Việt)</label>
              <textarea 
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder="Ví dụ: Quảng cáo cho lon nước giải khát vị chanh, cần cảm giác mát lạnh sảng khoái, slow motion..."
                className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 min-h-[120px] text-white focus:ring-2 focus:ring-white/20 focus:border-transparent transition-all outline-none"
              />
            </div>
            
            <button 
              onClick={handleGeneratePrompt}
              disabled={state.isGeneratingPrompt || !userInput.trim()}
              className="w-full py-4 bg-white text-black font-bold rounded-2xl flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:scale-100"
            >
              {state.isGeneratingPrompt ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                  <span>Đang xây dựng kịch bản...</span>
                </div>
              ) : (
                <>
                  <WandIcon />
                  <span>Generate AI Prompt</span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* Results Section */}
        {(state.currentPrompt || state.error) && (
          <section className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {state.error && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-center">
                {state.error}
              </div>
            )}

            {state.currentPrompt && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Prompt Details */}
                <div className="glass p-8 rounded-3xl space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-white">Master Prompt</h3>
                    <span className="text-[10px] px-2 py-1 bg-white/10 rounded uppercase">VEO 3.1 Optimized</span>
                  </div>

                  <div className="space-y-4">
                    <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                      <p className="text-sm font-mono text-white/90 leading-relaxed italic">
                        "{state.currentPrompt.englishPrompt}"
                      </p>
                    </div>

                    <div className="space-y-3">
                      <p className="text-sm text-white/60 leading-relaxed">
                        <span className="text-white font-semibold">Ghi chú từ Đạo diễn:</span> {state.currentPrompt.vietnameseExplanation}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-4">
                      {Object.entries(state.currentPrompt.structure).map(([key, value]) => (
                        <div key={key} className="p-3 bg-white/5 rounded-xl border border-white/5">
                          <p className="text-[10px] uppercase text-white/40 mb-1">{key}</p>
                          <p className="text-[11px] text-white/80 line-clamp-2">{value}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button 
                    onClick={handleGenerateVideo}
                    disabled={state.isGeneratingVideo || !hasKey}
                    className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-2xl flex items-center justify-center gap-3 hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-50"
                  >
                    {state.isGeneratingVideo ? (
                      <div className="flex flex-col items-center">
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          <span>Generating Video...</span>
                        </div>
                        <span className="text-[10px] font-normal text-white/60 animate-pulse">{state.statusMessage}</span>
                      </div>
                    ) : (
                      <>
                        <PlayIcon />
                        <span>Render Cinematic Video</span>
                      </>
                    )}
                  </button>
                  {!hasKey && (
                    <div className="space-y-2 text-center">
                      <p className="text-[10px] text-red-400 mt-2">
                        * Bạn cần kết nối API Key trước khi tạo video.
                      </p>
                      <a 
                        href="https://ai.google.dev/gemini-api/docs/billing" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-[10px] text-white/40 hover:text-white/60 transition-colors underline"
                      >
                        Billing Documentation
                      </a>
                    </div>
                  )}
                </div>

                {/* Video Output / Placeholder */}
                <div className="aspect-video relative rounded-3xl overflow-hidden glass flex items-center justify-center">
                  {state.videoUrl ? (
                    <video 
                      src={state.videoUrl} 
                      controls 
                      autoPlay 
                      loop 
                      className="w-full h-full object-cover"
                    />
                  ) : state.isGeneratingVideo ? (
                    <div className="text-center space-y-4 animate-pulse">
                      <MovieIcon className="w-16 h-16 text-white/20 mx-auto" />
                      <div className="space-y-2">
                        <p className="text-white font-medium">{state.statusMessage}</p>
                        <p className="text-xs text-white/40">Đây có thể mất vài phút. Hãy thư giãn.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center space-y-4">
                      <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto">
                        <PlayIcon className="w-8 h-8 text-white/40" />
                      </div>
                      <p className="text-sm text-white/40">Kịch bản đã sẵn sàng. Hãy bắt đầu quay.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>
        )}

        {/* History Gallery */}
        {history.length > 0 && (
          <section className="space-y-6 pt-12 border-t border-white/5">
            <h3 className="text-xl font-bold text-white px-4">Production Archives</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {history.map((item) => (
                <div key={item.id} className="glass rounded-2xl overflow-hidden group">
                  <div className="aspect-video relative overflow-hidden">
                    <video src={item.videoUrl} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                       <a href={item.videoUrl} download="veo3-video.mp4" className="p-3 bg-white text-black rounded-full hover:scale-110 transition-transform">
                         <PlayIcon className="w-5 h-5" />
                       </a>
                    </div>
                  </div>
                  <div className="p-4 space-y-2">
                    <p className="text-xs text-white/80 line-clamp-2 font-mono">"{item.prompt.englishPrompt}"</p>
                    <p className="text-[10px] text-white/40">{new Date(item.timestamp).toLocaleDateString()} at {new Date(item.timestamp).toLocaleTimeString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      <footer className="mt-20 py-10 border-t border-white/5 text-center">
        <p className="text-xs text-white/20 tracking-widest uppercase">Powered by Google VEO 3.1 & Gemini 3</p>
      </footer>
    </div>
  );
};

export default App;
