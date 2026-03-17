import React from 'react';
import { VisualStyle3D, VisualStyle2D } from '../types';
import { 
  Box, Droplets, Wind, Aperture, Activity, CircleDot, Spline, Camera, Video, Download, Mic, StopCircle, Play, Grid, Sun, Hexagon, Monitor, Waves, Disc, Layers, Triangle, Component, Zap, Globe, Flower, Command, Tornado, Dna, Mountain, Orbit, Building2, Circle, Sparkles, LayoutGrid, Cloud, Network, Gem, Bug, Infinity, Umbrella, Binary, Radar, Grip, TreeDeciduous, Bomb, Shapes
} from 'lucide-react';

interface UIControlsProps {
  current3D: VisualStyle3D;
  set3D: (s: VisualStyle3D) => void;
  current2D: VisualStyle2D;
  set2D: (s: VisualStyle2D) => void;
  isRecording: boolean;
  isVideoRecording: boolean;
  onToggleRecord: () => void;
  onToggleVideoRecord: () => void;
  onExportImage: () => void;
}

export const UIControls: React.FC<UIControlsProps> = ({
  current3D, set3D, current2D, set2D, isRecording, isVideoRecording, onToggleRecord, onToggleVideoRecord, onExportImage,
}) => {
  return (
    <div className="bg-neutral-900/90 backdrop-blur-xl border-t border-white/10 p-6 flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
      
      {/* 3D Controls */}
      <div className="flex flex-col gap-2 max-w-[50%]">
        <label className="text-xs font-mono text-neutral-500 uppercase tracking-widest">3D Mode</label>
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
          <ControlButton active={current3D === VisualStyle3D.CRYSTAL} onClick={() => set3D(VisualStyle3D.CRYSTAL)} icon={<Box size={18} />} label="Crystal" />
          <ControlButton active={current3D === VisualStyle3D.LIQUID_METAL} onClick={() => set3D(VisualStyle3D.LIQUID_METAL)} icon={<Droplets size={18} />} label="Liquid" />
          <ControlButton active={current3D === VisualStyle3D.HELIX} onClick={() => set3D(VisualStyle3D.HELIX)} icon={<Activity size={18} />} label="Helix" />
          <ControlButton active={current3D === VisualStyle3D.PARTICLE_CLOUD} onClick={() => set3D(VisualStyle3D.PARTICLE_CLOUD)} icon={<Wind size={18} />} label="Cloud" />
          <ControlButton active={current3D === VisualStyle3D.WAVE_PLANE} onClick={() => set3D(VisualStyle3D.WAVE_PLANE)} icon={<Grid size={18} />} label="Plane" />
          <ControlButton active={current3D === VisualStyle3D.NEON_BLOCKS} onClick={() => set3D(VisualStyle3D.NEON_BLOCKS)} icon={<Layers size={18} />} label="Blocks" />
          <ControlButton active={current3D === VisualStyle3D.RINGS} onClick={() => set3D(VisualStyle3D.RINGS)} icon={<Disc size={18} />} label="Rings" />
          <ControlButton active={current3D === VisualStyle3D.TUNNEL} onClick={() => set3D(VisualStyle3D.TUNNEL)} icon={<Aperture size={18} />} label="Tunnel" />
          <ControlButton active={current3D === VisualStyle3D.PYRAMID} onClick={() => set3D(VisualStyle3D.PYRAMID)} icon={<Triangle size={18} />} label="Pyramid" />
          <ControlButton active={current3D === VisualStyle3D.CUBE_FIELD} onClick={() => set3D(VisualStyle3D.CUBE_FIELD)} icon={<Component size={18} />} label="Matrix" />
          
          <div className="w-px h-8 bg-white/10 mx-1 shrink-0"></div>
          
          <ControlButton active={current3D === VisualStyle3D.MANDALA} onClick={() => set3D(VisualStyle3D.MANDALA)} icon={<CircleDot size={18} />} label="Mandala" />
          <ControlButton active={current3D === VisualStyle3D.LOTUS} onClick={() => set3D(VisualStyle3D.LOTUS)} icon={<Flower size={18} />} label="Lotus" />
          <ControlButton active={current3D === VisualStyle3D.SACRED_GEO} onClick={() => set3D(VisualStyle3D.SACRED_GEO)} icon={<Globe size={18} />} label="Sacred" />
          <ControlButton active={current3D === VisualStyle3D.CYBER_ORB} onClick={() => set3D(VisualStyle3D.CYBER_ORB)} icon={<Command size={18} />} label="Orb" />
          <ControlButton active={current3D === VisualStyle3D.VORTEX} onClick={() => set3D(VisualStyle3D.VORTEX)} icon={<Tornado size={18} />} label="Vortex" />
          
          <div className="w-px h-8 bg-white/10 mx-1 shrink-0"></div>

          <ControlButton active={current3D === VisualStyle3D.DNA} onClick={() => set3D(VisualStyle3D.DNA)} icon={<Dna size={18} />} label="DNA" />
          <ControlButton active={current3D === VisualStyle3D.TERRAIN} onClick={() => set3D(VisualStyle3D.TERRAIN)} icon={<Mountain size={18} />} label="Terrain" />
          <ControlButton active={current3D === VisualStyle3D.SOLAR_SYSTEM} onClick={() => set3D(VisualStyle3D.SOLAR_SYSTEM)} icon={<Orbit size={18} />} label="Solar" />
          <ControlButton active={current3D === VisualStyle3D.CITY} onClick={() => set3D(VisualStyle3D.CITY)} icon={<Building2 size={18} />} label="City" />
          <ControlButton active={current3D === VisualStyle3D.BLACK_HOLE} onClick={() => set3D(VisualStyle3D.BLACK_HOLE)} icon={<Circle size={18} />} label="Void" />

          <div className="w-px h-8 bg-white/10 mx-1 shrink-0"></div>

          <ControlButton active={current3D === VisualStyle3D.GALAXY} onClick={() => set3D(VisualStyle3D.GALAXY)} icon={<Sparkles size={18} />} label="Galaxy" />
          <ControlButton active={current3D === VisualStyle3D.CYBER_GRID} onClick={() => set3D(VisualStyle3D.CYBER_GRID)} icon={<LayoutGrid size={18} />} label="Cyber" />
          <ControlButton active={current3D === VisualStyle3D.FLOATING_ISLANDS} onClick={() => set3D(VisualStyle3D.FLOATING_ISLANDS)} icon={<Cloud size={18} />} label="Islands" />
          <ControlButton active={current3D === VisualStyle3D.NEURAL_NET} onClick={() => set3D(VisualStyle3D.NEURAL_NET)} icon={<Network size={18} />} label="Neural" />
          <ControlButton active={current3D === VisualStyle3D.PRISM} onClick={() => set3D(VisualStyle3D.PRISM)} icon={<Gem size={18} />} label="Prism" />

          <div className="w-px h-8 bg-white/10 mx-1 shrink-0"></div>
          
          <ControlButton active={current3D === VisualStyle3D.SWARM} onClick={() => set3D(VisualStyle3D.SWARM)} icon={<Bug size={18} />} label="Swarm" />
          <ControlButton active={current3D === VisualStyle3D.GLOBE} onClick={() => set3D(VisualStyle3D.GLOBE)} icon={<Globe size={18} />} label="Globe" />
          <ControlButton active={current3D === VisualStyle3D.INFINITY} onClick={() => set3D(VisualStyle3D.INFINITY)} icon={<Infinity size={18} />} label="Infinity" />
          <ControlButton active={current3D === VisualStyle3D.JELLYFISH} onClick={() => set3D(VisualStyle3D.JELLYFISH)} icon={<Umbrella size={18} />} label="Jelly" />
          <ControlButton active={current3D === VisualStyle3D.DIGITAL_RAIN} onClick={() => set3D(VisualStyle3D.DIGITAL_RAIN)} icon={<Binary size={18} />} label="Rain" />
          <ControlButton active={current3D === VisualStyle3D.NEXUS} onClick={() => set3D(VisualStyle3D.NEXUS)} icon={<Radar size={18} />} label="Nexus" />
          <ControlButton active={current3D === VisualStyle3D.RIPPLE_TANK} onClick={() => set3D(VisualStyle3D.RIPPLE_TANK)} icon={<Grip size={18} />} label="Ripples" />
          <ControlButton active={current3D === VisualStyle3D.FRACTAL_TREE} onClick={() => set3D(VisualStyle3D.FRACTAL_TREE)} icon={<TreeDeciduous size={18} />} label="Tree" />
          <ControlButton active={current3D === VisualStyle3D.SUPERNOVA} onClick={() => set3D(VisualStyle3D.SUPERNOVA)} icon={<Bomb size={18} />} label="Nova" />
          <ControlButton active={current3D === VisualStyle3D.NEON_SHAPES} onClick={() => set3D(VisualStyle3D.NEON_SHAPES)} icon={<Shapes size={18} />} label="Neon" />
        </div>
      </div>

      {/* Main Actions */}
      <div className="flex items-center gap-4 shrink-0">
        <button
          onClick={onToggleRecord}
          className={`
            w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 shadow-lg
            ${isRecording 
              ? 'bg-red-500 hover:bg-red-600 shadow-red-500/40' 
              : 'bg-cyan-500 hover:bg-cyan-400 shadow-cyan-500/20'
            }
          `}
        >
          {isRecording ? <StopCircle size={32} color="white" /> : <Mic size={32} color="white" />}
        </button>
      </div>

      {/* 2D & Export Controls */}
      <div className="flex flex-col gap-2 max-w-[30%] items-end">
        <label className="text-xs font-mono text-neutral-500 uppercase tracking-widest">Tools</label>
        <div className="flex gap-2">
           <ControlButton active={current2D === VisualStyle2D.SPECTRUM} onClick={() => set2D(VisualStyle2D.SPECTRUM)} icon={<Activity size={18} />} label="Spectrum" />
           <ControlButton active={current2D === VisualStyle2D.WAVEFORM} onClick={() => set2D(VisualStyle2D.WAVEFORM)} icon={<Waves size={18} />} label="Wave" />
           
           <div className="h-8 w-px bg-white/10 mx-2"></div>
           
           <button 
             onClick={onExportImage}
             className="flex flex-col items-center justify-center p-2 rounded-lg min-w-[60px] bg-neutral-800 hover:bg-neutral-700 text-fuchsia-400 border border-white/5 shrink-0 transition-all hover:border-fuchsia-500/50"
           >
             <Camera size={18} />
             <span className="text-[10px] mt-1 font-medium">Capture</span>
           </button>
           
           {isRecording && (
               <button 
                 onClick={onToggleVideoRecord}
                 className={`flex flex-col items-center justify-center p-2 rounded-lg min-w-[60px] border border-white/5 shrink-0 transition-all ${
                     isVideoRecording 
                     ? 'bg-red-500/20 text-red-500 border-red-500 animate-pulse' 
                     : 'bg-neutral-800 hover:bg-neutral-700 text-white'
                 }`}
               >
                 {isVideoRecording ? <StopCircle size={18} /> : <Video size={18} />}
                 <span className="text-[10px] mt-1 font-medium">{isVideoRecording ? 'REC' : 'Record'}</span>
               </button>
           )}
        </div>
      </div>

    </div>
  );
};

const ControlButton = ({ active, onClick, icon, label }: any) => (
  <button
    onClick={onClick}
    className={`
      flex flex-col items-center justify-center p-2 rounded-lg min-w-[60px] transition-all shrink-0
      ${active ? 'bg-white/10 text-cyan-400 border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.15)]' : 'text-neutral-400 hover:bg-white/5 hover:text-neutral-200'}
    `}
  >
    {icon}
    <span className="text-[10px] mt-1 font-medium">{label}</span>
  </button>
);