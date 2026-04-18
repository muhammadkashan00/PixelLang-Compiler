import React, { useRef, useState } from 'react';
import { Play, Download, Save, Sparkles, Trash2, FileDown, Code as CodeIcon, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ToolbarProps {
  onRun: () => void;
  onClear: () => void;
  onExportCode: () => void;
  onLoadExample: (code: string) => void;
  onRestoreBackup?: () => void;
  hasBackup?: boolean;
  saveStatus: 'saved' | 'saving' | 'unsaved';
}

const EXAMPLES = {
  smiley: {
    name: '😊 Smiley Face',
    code: `canvas 32 32

color white = (255, 255, 255)
color black = (0, 0, 0)
color yellow = (255, 255, 0)

// Draw face
draw_rect 4, 4, 24, 24, yellow

// Draw left eye
draw_pixel 10, 12, black
draw_pixel 11, 12, black

// Draw right eye  
draw_pixel 19, 12, black
draw_pixel 20, 12, black

// Draw mouth curve
draw_pixel 12, 20, black
draw_pixel 13, 20, black
draw_pixel 14, 20, black
draw_pixel 15, 20, black
draw_pixel 16, 20, black
draw_pixel 17, 20, black
draw_pixel 18, 20, black
`
  },
  
  stripes: {
    name: '🌈 Rainbow Stripes',
    code: `canvas 32 32

color red = (255, 0, 0)
color orange = (255, 165, 0)
color yellow = (255, 255, 0)
color green = (0, 255, 0)
color blue = (0, 0, 255)
color purple = (128, 0, 128)

// Draw horizontal stripes
draw_rect 0, 0, 32, 5, red
draw_rect 0, 5, 32, 5, orange
draw_rect 0, 10, 32, 5, yellow
draw_rect 0, 15, 32, 6, green
draw_rect 0, 21, 32, 5, blue
draw_rect 0, 26, 32, 6, purple
`
  },
  
  grid: {
    name: '◾ Grid Pattern',
    code: `canvas 32 32

color black = (0, 0, 0)
color white = (255, 255, 255)

y = 0
loop 4 times
  x = 0
  loop 4 times
    draw_rect x, y, 8, 8, black
    x = x + 16
  end
  y = y + 16
end
`
  },
  
  border: {
    name: '⬜ Border Frame',
    code: `canvas 32 32

color cyan = (0, 255, 255)
color black = (0, 0, 0)

// Draw outer border
draw_rect 0, 0, 32, 32, cyan

// Draw inner area
draw_rect 2, 2, 28, 28, black

// Draw inner border
draw_rect 4, 4, 24, 24, cyan
`
  },
  
  diamond: {
    name: '◇ Diamond',
    code: `canvas 32 32

color white = (255, 255, 255)
color purple = (128, 0, 128)

// Draw diamond shape
draw_pixel 16, 2, white
draw_pixel 16, 3, white

draw_pixel 14, 5, white
draw_pixel 15, 5, white
draw_pixel 17, 5, white
draw_pixel 18, 5, white

draw_pixel 12, 8, white
draw_pixel 13, 8, white
draw_pixel 19, 8, white
draw_pixel 20, 8, white

draw_pixel 10, 10, white
draw_pixel 11, 10, white
draw_pixel 21, 10, white
draw_pixel 22, 10, white

draw_pixel 8, 12, white
draw_pixel 9, 12, white
draw_pixel 23, 12, white
draw_pixel 24, 12, white

draw_pixel 6, 14, white
draw_pixel 7, 14, white
draw_pixel 25, 14, white
draw_pixel 26, 14, white

// Center fill
draw_rect 14, 16, 4, 4, purple
`
  }
};


const Toolbar: React.FC<ToolbarProps> = ({ onRun, onClear, onExportCode, onLoadExample, onRestoreBackup, hasBackup, saveStatus }) => {
  const exportCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [showExamples, setShowExamples] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Click-away listener for dropdown
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (showExamples && dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowExamples(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showExamples]);

  const handleDownload = () => {
    let canvas = exportCanvasRef.current;
    
    if (!canvas) {
      canvas = document.querySelector('canvas');
    }
    
    if (canvas) {
      const link = document.createElement('a');
      link.download = 'pixel-art.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    }
  };

  React.useEffect(() => {
    (window as any).setExportCanvas = (canvas: HTMLCanvasElement) => {
      exportCanvasRef.current = canvas;
    };
  }, []);

  const handleSelectExample = (code: string) => {
    if (!code) return;
    
    // Use window.confirm directly for robustness
    if (window.confirm('⚠️ Loading this example will replace your current code.\n\nContinue?')) {
      onLoadExample(code);
      setShowExamples(false);
    }
  };

  const getSaveStatusColor = () => {
    if (saveStatus === 'saved') return 'text-green-500';
    if (saveStatus === 'saving') return 'text-yellow-500';
    return 'text-slate-400';
  };

  return (
    <div className="flex items-center gap-3">
      <button 
        onClick={onRun}
        className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-semibold text-sm transition-all shadow-lg shadow-blue-900/40 active:scale-95"
      >
        <Play size={16} fill="currentColor" />
        Compile & Run
      </button>
      
      <div className="h-6 w-px bg-slate-800" />
      
      <div className="flex items-center gap-2">
        <button 
          className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-all" 
          title="Code is auto-saved to browser"
          disabled
        >
          <Save size={20} />
        </button>
        <span className={`text-xs font-semibold tracking-wider uppercase ${getSaveStatusColor()}`}>
          {saveStatus === 'saved' ? '✓ Saved' : saveStatus === 'saving' ? 'Saving...' : 'Unsaved'}
        </span>
      </div>
      
      <button 
        onClick={handleDownload}
        className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-all" 
        title="Download PNG"
      >
        <Download size={20} />
      </button>

      <button 
        onClick={onExportCode}
        className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-all" 
        title="Export Code as .px file"
      >
        <FileDown size={20} />
      </button>

      <button 
        onClick={onClear}
        className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-all" 
        title="Clear all code (cannot be undone)"
      >
        <Trash2 size={20} />
      </button>

      {hasBackup && onRestoreBackup && (
        <button 
          onClick={onRestoreBackup}
          className="px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-all border border-slate-700 hover:border-slate-600"
          title="Restore previous code before loading example"
        >
          ↩️ Restore
        </button>
      )}

      <div className="h-6 w-px bg-slate-800" />

      <div className="relative" ref={dropdownRef}>
        <button 
          onClick={() => setShowExamples(!showExamples)}
          className={`flex items-center gap-2 px-3 py-1.5 border rounded-lg text-xs font-semibold transition-all ${
            showExamples 
              ? 'border-blue-500 bg-blue-500/10 text-white shadow-[0_0_15px_rgba(59,130,246,0.2)]' 
              : 'border-slate-700 hover:border-slate-500 text-slate-400 hover:text-white bg-slate-900/50'
          }`}
        >
          <Sparkles size={14} className={showExamples ? 'text-blue-400' : 'text-amber-400'} />
          Examples
        </button>

        <AnimatePresence>
          {showExamples && (
            <motion.div 
              initial={{ opacity: 0, y: 8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              className="absolute top-full right-0 mt-2 bg-slate-900 border border-slate-700 rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.6)] overflow-hidden z-[100] min-w-[220px] backdrop-blur-2xl ring-1 ring-white/5"
            >
              <div className="px-3.5 py-2 border-b border-slate-800 bg-slate-800/30 flex items-center gap-2">
                <CodeIcon size={12} className="text-slate-500" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Preset Templates</span>
              </div>
              <div className="py-1">
                {Object.entries(EXAMPLES).map(([key, example]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleSelectExample(example.code)}
                    className="w-full text-left px-3.5 py-2.5 hover:bg-slate-800/80 transition-all text-sm text-slate-300 hover:text-white flex items-center justify-between group active:bg-slate-700 cursor-pointer"
                  >
                    <span className="font-medium group-hover:translate-x-0.5 transition-transform">{example.name}</span>
                    <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition-all text-blue-400" />
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Toolbar;
