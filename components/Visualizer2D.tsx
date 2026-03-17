import React, { useRef, useEffect } from 'react';
import { VisualStyle2D } from '../types';
import { audioAnalyzer } from '../services/audioService';

interface Visualizer2DProps {
  style: VisualStyle2D;
  width: number;
  height: number;
}

export const Visualizer2D: React.FC<Visualizer2DProps> = ({ style, width, height }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Handle high DPI displays
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const render = () => {
      // Clear with fade effect for trails
      ctx.fillStyle = 'rgba(5, 5, 5, 0.2)'; 
      ctx.fillRect(0, 0, width, height);

      if (style === VisualStyle2D.SPECTRUM) {
        const data = audioAnalyzer.getFrequencyData();
        drawSpectrum(ctx, data, width, height);
      } else if (style === VisualStyle2D.WAVEFORM) {
        const data = audioAnalyzer.getTimeDomainData();
        drawWaveform(ctx, data, width, height);
      }

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [style, width, height]);

  // --- Drawing Logic ---

  const drawSpectrum = (ctx: CanvasRenderingContext2D, data: Uint8Array, w: number, h: number) => {
    ctx.lineWidth = 2;
    const gradient = ctx.createLinearGradient(0, h, 0, 0);
    gradient.addColorStop(0, '#06b6d4');
    gradient.addColorStop(1, '#ec4899');
    ctx.fillStyle = gradient;
    
    const barWidth = (w / data.length) * 2.5;
    let x = 0;

    for (let i = 0; i < data.length; i++) {
      const barHeight = (data[i] / 255) * h;
      ctx.fillRect(x, h - barHeight, barWidth, barHeight);
      x += barWidth + 1;
    }
  };

  const drawWaveform = (ctx: CanvasRenderingContext2D, data: Uint8Array, w: number, h: number) => {
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#34d399'; // Emerald Green
    ctx.beginPath();
    
    const sliceWidth = w * 1.0 / data.length;
    let x = 0;

    for(let i = 0; i < data.length; i++) {
        const v = data[i] / 128.0;
        const y = v * h / 2;
        
        if(i === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
        x += sliceWidth;
    }
    
    ctx.lineTo(w, h/2);
    ctx.stroke();
  };

  return (
    <div className="w-full h-full relative rounded-2xl overflow-hidden bg-neutral-900 border border-white/10 shadow-inner">
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
};