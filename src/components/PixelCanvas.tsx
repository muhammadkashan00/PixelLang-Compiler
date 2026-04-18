import React, { useEffect, useRef, useState } from 'react';
import type { RenderCommand } from '../compiler/interpreter';
import { motion } from 'framer-motion';

interface PixelCanvasProps {
  commands: RenderCommand[];
  onCanvasReady?: (exportCanvas: HTMLCanvasElement) => void;
}

const PixelCanvas: React.FC<PixelCanvasProps> = ({ commands, onCanvasReady }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const exportCanvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 32, h: 32 });
  const pixelSize = 15; // Zoom level for display
  const exportScale = 20; // Scale for high-quality export

  useEffect(() => {
    const canvas = canvasRef.current;
    const exportCanvas = exportCanvasRef.current;
    if (!canvas || !exportCanvas) return;

    const ctx = canvas.getContext('2d');
    const exportCtx = exportCanvas.getContext('2d');
    if (!ctx || !exportCtx) return;

    // Clear and reset for new canvas command
    const canvasCmd = commands.find(c => c.type === 'canvas');
    if (canvasCmd) {
      setSize({ w: canvasCmd.w || 32, h: canvasCmd.h || 32 });
    }

    const w = canvasCmd?.w || size.w;
    const h = canvasCmd?.h || size.h;

    // Set display canvas dimensions (small)
    canvas.width = w;
    canvas.height = h;
    
    // Set export canvas dimensions (large for quality)
    exportCanvas.width = w * exportScale;
    exportCanvas.height = h * exportScale;
    
    // Clear both canvases
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    exportCtx.clearRect(0, 0, exportCanvas.width, exportCanvas.height);

    // Filter out the canvas command for drawing
    const drawCommands = commands.filter(c => c.type !== 'canvas');

    // Draw on display canvas (small pixels)
    drawCommands.forEach(cmd => {
      ctx.fillStyle = cmd.color || 'black';
      if (cmd.type === 'pixel') {
        ctx.fillRect(cmd.x || 0, cmd.y || 0, 1, 1);
      } else if (cmd.type === 'rect') {
        ctx.fillRect(cmd.x || 0, cmd.y || 0, cmd.w || 1, cmd.h || 1);
      }
    });

    // Draw on export canvas (scaled up)
    drawCommands.forEach(cmd => {
      exportCtx.fillStyle = cmd.color || 'black';
      if (cmd.type === 'pixel') {
        exportCtx.fillRect((cmd.x || 0) * exportScale, (cmd.y || 0) * exportScale, exportScale, exportScale);
      } else if (cmd.type === 'rect') {
        exportCtx.fillRect((cmd.x || 0) * exportScale, (cmd.y || 0) * exportScale, (cmd.w || 1) * exportScale, (cmd.h || 1) * exportScale);
      }
    });

    // Notify parent that export canvas is ready
    if (onCanvasReady) {
      onCanvasReady(exportCanvas);
    }

  }, [commands, size.w, size.h, onCanvasReady]);

  return (
    <>
      {/* Hidden export canvas */}
      <canvas ref={exportCanvasRef} style={{ display: 'none' }} />
      
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative p-8 bg-slate-900 rounded-2xl shadow-2xl border border-slate-800"
      >
        <div 
          className="relative overflow-hidden shadow-2xl border border-slate-700 bg-black"
          style={{ 
            imageRendering: 'pixelated',
            width: size.w * pixelSize,
            height: size.h * pixelSize,
          }}
        >
          {/* Grid Overlay */}
          <div 
            className="absolute inset-0 pointer-events-none opacity-20"
            style={{
              backgroundSize: `${pixelSize}px ${pixelSize}px`,
              backgroundImage: `linear-gradient(to right, #444 1px, transparent 1px), linear-gradient(to bottom, #444 1px, transparent 1px)`
            }}
          />
          
          <canvas
            ref={canvasRef}
            style={{
              width: '100%',
              height: '100%',
              imageRendering: 'pixelated'
            }}
          />
        </div>
        
        <div className="absolute -bottom-4 right-4 flex gap-4">
          <div className="px-3 py-1 bg-slate-800 rounded-full text-[10px] font-bold text-slate-400 border border-slate-700 uppercase tracking-widest">
             {size.w} x {size.h} PX
          </div>
        </div>
      </motion.div>
    </>
  );
};

export default PixelCanvas;
