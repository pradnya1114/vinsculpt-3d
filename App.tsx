import React, { useState, useEffect, useRef } from 'react';
import { VisualStyle3D, VisualStyle2D } from './types';
import { audioAnalyzer } from './services/audioService';
import { Visualizer3D } from './components/Visualizer3D';
import { Visualizer2D } from './components/Visualizer2D';
import { UIControls } from './components/UIControls';
import { HashRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { Mic, Upload, Play, Info, Maximize2, Minimize2 } from 'lucide-react';

const StartScreen = ({ onStart, onFileUpload }: { onStart: () => void, onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void }) => {
  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center relative overflow-hidden bg-black">
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-neutral-800 via-black to-black opacity-40"></div>
      <div className="absolute top-0 left-0 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-150"></div>
      
      <div className="z-10 text-center max-w-2xl px-6">
        <h1 className="text-6xl md:text-8xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-white to-fuchsia-500 mb-6 tracking-tighter drop-shadow-[0_0_30px_rgba(255,255,255,0.2)]">
          SonicSculpt
        </h1>
        <p className="text-xl text-neutral-400 mb-12 font-light leading-relaxed">
          Transform sound into living, breathing 3D geometry. <br/>
          Speak, sing, or play music to generate unique digital artifacts.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-6 justify-center">
          <button 
            onClick={onStart}
            className="group relative px-8 py-4 bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-lg rounded-full transition-all hover:scale-105 hover:shadow-[0_0_40px_rgba(6,182,212,0.4)] flex items-center gap-3"
          >
            <Mic size={24} />
            <span>Enable Microphone</span>
            <div className="absolute inset-0 rounded-full border border-white/20 scale-110 opacity-0 group-hover:scale-125 group-hover:opacity-100 transition-all duration-500"></div>
          </button>
          
          <label className="cursor-pointer px-8 py-4 bg-transparent border border-white/20 hover:border-fuchsia-500 hover:text-fuchsia-400 text-white font-medium text-lg rounded-full transition-all hover:shadow-[0_0_20px_rgba(217,70,239,0.2)] flex items-center gap-3">
             <Upload size={24} />
             <span>Upload Audio</span>
             <input type="file" accept="audio/*" onChange={onFileUpload} className="hidden" />
          </label>
        </div>
      </div>
      
      <div className="absolute bottom-8 text-neutral-600 text-xs font-mono uppercase tracking-widest flex items-center gap-2">
         <Info size={14} /> 
         Headphones recommended for best experience
      </div>
    </div>
  );
};

const MainApp = () => {
  const [style3D, setStyle3D] = useState<VisualStyle3D>(VisualStyle3D.CRYSTAL);
  const [style2D, setStyle2D] = useState<VisualStyle2D>(VisualStyle2D.SPECTRUM);
  const [isRecording, setIsRecording] = useState(false);
  const [isVideoRecording, setIsVideoRecording] = useState(false);
  const [fullScreenView, setFullScreenView] = useState<'none' | '3d' | '2d'>('none');
  
  const canvasRef3D = useRef<HTMLCanvasElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // Audio Initialization
  const handleToggleRecord = async () => {
    if (isRecording) {
      if(isVideoRecording) stopVideoRecording(); // Auto stop video if mic stops
      audioAnalyzer.reset();
      setIsRecording(false);
    } else {
      try {
        await audioAnalyzer.initializeMicrophone();
        audioAnalyzer.resume();
        setIsRecording(true);
      } catch (e) {
        console.error(e);
        alert("Microphone access denied or error occurred.");
      }
    }
  };

  const startVideoRecording = () => {
      if(!canvasRef3D.current || !isRecording) return;
      
      const canvasStream = canvasRef3D.current.captureStream(30); // 30 FPS
      const audioStream = audioAnalyzer.getAudioStream();
      
      const tracks = [
          ...canvasStream.getVideoTracks(),
          ...(audioStream ? audioStream.getAudioTracks() : [])
      ];
      
      const combinedStream = new MediaStream(tracks);
      
      try {
        const recorder = new MediaRecorder(combinedStream, { mimeType: 'video/webm; codecs=vp9' });
        
        recorder.ondataavailable = (e) => {
            if(e.data.size > 0) chunksRef.current.push(e.data);
        };
        
        recorder.onstop = () => {
            const blob = new Blob(chunksRef.current, { type: 'video/webm' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `sonic-sculpture-${Date.now()}.webm`;
            a.click();
            URL.revokeObjectURL(url);
            chunksRef.current = [];
        };
        
        recorder.start();
        mediaRecorderRef.current = recorder;
        setIsVideoRecording(true);
      } catch(e) {
          console.error("Failed to start recording", e);
          alert("Screen recording failed. Browser might not support it.");
      }
  };

  const stopVideoRecording = () => {
      if(mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
          mediaRecorderRef.current.stop();
          setIsVideoRecording(false);
      }
  };

  const handleToggleVideoRecord = () => {
      if(isVideoRecording) {
          stopVideoRecording();
      } else {
          startVideoRecording();
      }
  };

  const handleExport = () => {
    if (canvasRef3D.current) {
        const link = document.createElement('a');
        link.download = `sonic-sculpture-${Date.now()}.png`;
        link.href = canvasRef3D.current.toDataURL('image/png').replace('image/png', 'image/octet-stream');
        link.click();
    }
  };

  const toggleFullScreen = (view: '3d' | '2d') => {
    if (fullScreenView === view) {
      setFullScreenView('none');
    } else {
      setFullScreenView(view);
    }
  };

  return (
    <div className="h-[100dvh] w-screen flex flex-col bg-black text-white overflow-hidden">
      {/* Top Bar */}
      <header className="h-14 border-b border-white/10 flex items-center justify-between px-6 bg-black/50 backdrop-blur-md z-20">
        <div className="font-bold text-xl tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-white">
          SonicSculpt
        </div>
        <div className="text-xs font-mono text-neutral-500 flex gap-4">
            <span className={isRecording ? "text-red-500 animate-pulse" : "text-neutral-600"}>
                ● {isRecording ? (isVideoRecording ? "RECORDING VIDEO" : "LIVE SIGNAL") : "STANDBY"}
            </span>
        </div>
      </header>

      {/* Main Viewport */}
      <main className="flex-1 relative flex flex-col md:flex-row gap-4 p-4 min-h-0">
        
        {/* 3D Viewport (Primary) */}
        <div className={`
            relative group transition-all duration-500 ease-in-out min-h-0
            ${fullScreenView === '3d' ? 'flex-[1] w-full h-full' : fullScreenView === '2d' ? 'flex-0 w-0 overflow-hidden opacity-0' : 'flex-[2] h-[50vh] md:h-auto'}
        `}>
           <div className="absolute top-4 left-4 z-10 flex gap-2">
             <div className="bg-black/40 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 pointer-events-none">
                <span className="text-xs font-mono text-cyan-400 tracking-widest uppercase">3D // {style3D.replace('_', ' ')}</span>
             </div>
           </div>
           
           <button 
             onClick={() => toggleFullScreen('3d')}
             className="absolute top-4 right-4 z-10 p-2 bg-black/40 hover:bg-black/60 rounded-full border border-white/10 text-white/70 hover:text-white transition-colors"
           >
             {fullScreenView === '3d' ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
           </button>

           <Visualizer3D style={style3D} canvasRef={canvasRef3D} />
        </div>

        {/* 2D Viewport (Secondary) */}
        <div className={`
            flex flex-col gap-4 transition-all duration-500 ease-in-out min-h-0
            ${fullScreenView === '2d' ? 'flex-[1] w-full h-full' : fullScreenView === '3d' ? 'flex-0 w-0 overflow-hidden opacity-0 p-0 m-0' : 'flex-1 h-[30vh] md:h-auto'}
        `}>
            <div className="relative flex-1 min-h-0">
               <div className="absolute top-4 left-4 z-10 flex gap-2">
                 <div className="bg-black/40 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 pointer-events-none">
                    <span className="text-xs font-mono text-fuchsia-400 tracking-widest uppercase">2D // {style2D}</span>
                 </div>
               </div>

               <button 
                 onClick={() => toggleFullScreen('2d')}
                 className="absolute top-4 right-4 z-10 p-2 bg-black/40 hover:bg-black/60 rounded-full border border-white/10 text-white/70 hover:text-white transition-colors"
               >
                 {fullScreenView === '2d' ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
               </button>

               <Visualizer2D style={style2D} width={400} height={300} />
            </div>
            
            <div className="flex-1 bg-neutral-900/50 rounded-2xl border border-white/5 p-4 overflow-y-auto">
                <h3 className="text-sm font-bold text-neutral-400 mb-2 uppercase tracking-wide">Analysis</h3>
                <div className="space-y-2">
                    <div className="h-1 w-full bg-neutral-800 rounded overflow-hidden">
                        <div className="h-full bg-cyan-500 w-[45%] animate-pulse"></div>
                    </div>
                    <div className="text-xs text-neutral-500 font-mono">Frequency Response: Mid-Range Dominant</div>
                    <div className="text-xs text-neutral-500 font-mono mt-2">Mood: Energetic</div>
                </div>
            </div>
        </div>
      </main>

      {/* Controls */}
      <UIControls 
        current3D={style3D} 
        set3D={setStyle3D}
        current2D={style2D}
        set2D={setStyle2D}
        isRecording={isRecording}
        isVideoRecording={isVideoRecording}
        onToggleRecord={handleToggleRecord}
        onToggleVideoRecord={handleToggleVideoRecord}
        onExportImage={handleExport}
      />
    </div>
  );
};

const AppRoutes = () => {
    const navigate = useNavigate();

    const startMic = async () => {
        try {
            await audioAnalyzer.initializeMicrophone();
            navigate('/studio');
        } catch(e) {
            console.error(e);
            alert("Could not access microphone");
        }
    }

    const startFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if(e.target.files && e.target.files[0]) {
            await audioAnalyzer.initializeFile(e.target.files[0]);
            audioAnalyzer.resume();
            navigate('/studio');
            // Hack to trigger playing for file
            const audio = document.querySelector('audio'); 
            if(audio) audio.play();
        }
    }

    return (
        <Routes>
            <Route path="/" element={<StartScreen onStart={startMic} onFileUpload={startFile} />} />
            <Route path="/studio" element={<MainApp />} />
        </Routes>
    )
}

const App: React.FC = () => {
  return (
    <HashRouter>
        <AppRoutes />
    </HashRouter>
  );
};

export default App;