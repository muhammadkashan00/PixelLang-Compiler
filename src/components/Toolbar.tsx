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

// Draw mouth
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
color green = (0, 200, 0)
color blue = (0, 0, 255)
color purple = (128, 0, 128)

draw_rect 0, 0, 32, 5, red
draw_rect 0, 5, 32, 5, orange
draw_rect 0, 10, 32, 5, yellow
draw_rect 0, 15, 32, 6, green
draw_rect 0, 21, 32, 5, blue
draw_rect 0, 26, 32, 6, purple
`
  },

  checkerboard: {
    name: '◾ Checkerboard',
    code: `canvas 32 32

color dark = (20, 20, 20)
color light = (240, 240, 240)

draw_rect 0, 0, 32, 32, light

y = 0
loop 4 times
  x = 0
  loop 4 times
    draw_rect x, y, 8, 8, dark
    x = x + 16
  end
  y = y + 16
end

y = 8
loop 4 times
  x = 8
  loop 4 times
    draw_rect x, y, 8, 8, dark
    x = x + 16
  end
  y = y + 16
end
`
  },

  sunset: {
    name: '🌅 Sunset Sky',
    code: `canvas 32 32

color skyTop = (25, 25, 112)
color skyMid = (255, 100, 50)
color skyLow = (255, 60, 20)
color sun = (255, 220, 0)
color ground = (34, 139, 34)
color darkGround = (0, 80, 0)

draw_rect 0, 0, 32, 8, skyTop
draw_rect 0, 8, 32, 8, skyMid
draw_rect 0, 16, 32, 6, skyLow
draw_rect 12, 10, 8, 8, sun
draw_rect 0, 22, 32, 6, ground
draw_rect 0, 28, 32, 4, darkGround
`
  },

  heart: {
    name: '❤️ Pixel Heart',
    code: `canvas 32 32


color bg = (15, 15, 25)
color red = (220, 30, 60)
color pink = (255, 100, 130)

draw_rect 0, 0, 32, 32, bg
draw_rect 4, 5, 6, 6, red
draw_rect 22, 5, 6, 7, red
draw_rect 2, 9, 28, 8, red
draw_rect 6, 15, 20, 4, red
draw_rect 10, 19, 12, 4, red
draw_rect 13, 23, 6, 2, red
draw_rect 15, 25, 2, 2, red
draw_rect 5, 6, 2, 2, pink
draw_rect 25, 6, 2, 2, pink

`
  },

  tree: {
    name: '🌲 Pine Tree',
    code: `canvas 32 32

color sky = (100, 180, 240)
color darkGreen = (0, 100, 0)
color green = (34, 139, 34)
color brown = (101, 67, 33)
color snow = (240, 248, 255)

draw_rect 0, 0, 32, 32, sky
draw_rect 15, 2, 2, 2, darkGreen
draw_rect 13, 4, 6, 3, green
draw_rect 11, 7, 10, 3, green
draw_rect 9, 10, 14, 3, darkGreen
draw_rect 7, 13, 18, 3, green
draw_rect 5, 16, 22, 4, darkGreen
draw_rect 3, 20, 26, 4, green
draw_rect 15, 2, 2, 1, snow
draw_rect 13, 4, 3, 1, snow
draw_rect 11, 7, 3, 1, snow
draw_rect 9, 10, 4, 1, snow
draw_rect 13, 24, 6, 6, brown
`
  },

  rocket: {
    name: '🚀 Rocket Ship',
    code: `canvas 32 32

color bg = (5, 5, 20)
color body = (200, 210, 220)
color red = (220, 50, 50)
color window = (100, 200, 255)
color flame1 = (255, 180, 0)
color flame2 = (255, 80, 0)
color star = (255, 255, 200)

draw_rect 0, 0, 32, 32, bg
draw_pixel 2, 3, star
draw_pixel 8, 7, star
draw_pixel 25, 2, star
draw_pixel 28, 10, star
draw_pixel 4, 18, star
draw_pixel 29, 22, star
draw_rect 12, 4, 8, 18, body
draw_rect 14, 2, 4, 2, red
draw_rect 13, 3, 6, 2, red
draw_rect 14, 8, 4, 4, window
draw_rect 9, 16, 3, 6, red
draw_rect 20, 16, 3, 6, red
draw_rect 14, 22, 4, 4, flame1
draw_rect 13, 24, 6, 3, flame1
draw_rect 14, 26, 4, 4, flame2
draw_rect 15, 28, 2, 3, flame2
`
  },

  house: {
    name: '🏠 Pixel House',
    code: `canvas 32 32

color sky = (135, 206, 235)
color roof = (160, 50, 30)
color wall = (240, 200, 150)
color door = (101, 67, 33)
color windowC = (150, 220, 255)
color grass = (34, 139, 34)
color chimney = (100, 100, 100)

draw_rect 0, 0, 32, 32, sky
draw_rect 0, 24, 32, 8, grass
draw_rect 22, 6, 4, 8, chimney
draw_rect 4, 12, 24, 4, roof
draw_rect 6, 10, 20, 2, roof
draw_rect 8, 8, 16, 2, roof
draw_rect 10, 6, 12, 2, roof
draw_rect 13, 4, 6, 2, roof
draw_rect 4, 16, 24, 8, wall
draw_rect 13, 18, 6, 6, door
draw_rect 6, 17, 5, 5, windowC
draw_rect 21, 17, 5, 5, windowC
`
  },

  mountains: {
    name: '⛰️ Mountain Scene',
    code: `canvas 32 32

color sky = (70, 130, 200)
color moonY = (255, 240, 100)
color snowPeak = (240, 248, 255)
color mtn1 = (80, 80, 100)
color mtn2 = (60, 60, 80)
color pine = (0, 80, 0)
color ground = (40, 100, 40)

draw_rect 0, 0, 32, 32, sky
draw_rect 24, 2, 6, 6, moonY
draw_rect 0, 14, 32, 18, mtn2
draw_rect 5, 10, 22, 4, mtn2
draw_rect 12, 6, 8, 4, mtn2
draw_rect 14, 4, 4, 2, mtn2
draw_rect 14, 4, 4, 2, snowPeak
draw_rect 12, 6, 8, 2, snowPeak
draw_rect 0, 18, 32, 14, mtn1
draw_rect 5, 14, 22, 4, mtn1
draw_rect 11, 12, 10, 2, mtn1
draw_rect 13, 10, 6, 2, mtn1
draw_rect 13, 10, 6, 2, snowPeak
draw_rect 11, 12, 10, 2, snowPeak
draw_rect 0, 28, 32, 4, ground
draw_rect 2, 24, 2, 4, pine
draw_rect 1, 22, 4, 2, pine
draw_rect 27, 24, 2, 4, pine
draw_rect 26, 22, 4, 2, pine
`
  },

  pacman: {
    name: '👾 Pac-Man',
    code: `canvas 32 32

color bg = (0, 0, 0)
color yellow = (255, 220, 0)
color white = (255, 255, 255)
color red = (255, 50, 50)
color pink = (255, 180, 200)

draw_rect 0, 0, 32, 32, bg
draw_rect 2, 8, 14, 14, yellow
draw_rect 4, 6, 10, 2, yellow
draw_rect 4, 22, 10, 2, yellow
draw_rect 10, 13, 6, 2, bg
draw_rect 8, 15, 8, 2, bg
draw_pixel 8, 9, bg
draw_pixel 9, 9, bg
draw_rect 20, 6, 10, 14, red
draw_rect 20, 20, 2, 4, red
draw_rect 24, 20, 2, 4, red
draw_rect 28, 20, 2, 4, red
draw_rect 22, 10, 2, 3, white
draw_rect 26, 10, 2, 3, white
draw_pixel 22, 11, pink
draw_pixel 26, 11, pink
`
  },

  snake: {
    name: '🐍 Snake Pattern',
    code: `canvas 32 32

color bg = (10, 10, 10)
color snake = (0, 200, 80)
color snakeLight = (0, 255, 100)
color eye = (255, 50, 50)

draw_rect 0, 0, 32, 32, bg
draw_rect 2, 2, 28, 4, snake
draw_rect 26, 6, 4, 4, snake
draw_rect 2, 10, 28, 4, snakeLight
draw_rect 2, 14, 4, 4, snake
draw_rect 2, 18, 28, 4, snake
draw_rect 26, 22, 4, 4, snakeLight
draw_rect 10, 26, 20, 4, snake
draw_rect 26, 2, 4, 4, snakeLight
draw_pixel 2, 3, eye
`
  },

  diamond: {
    name: '💎 Diamond Gem',
    code: `canvas 32 32

color bg = (5, 5, 30)
color blue = (30, 100, 255)
color lightBlue = (100, 180, 255)
color white = (220, 240, 255)

draw_rect 0, 0, 32, 32, bg
draw_rect 10, 4, 12, 2, lightBlue
draw_rect 8, 6, 16, 2, blue
draw_rect 6, 8, 20, 8, blue
draw_rect 8, 16, 16, 4, lightBlue
draw_rect 10, 20, 12, 4, blue
draw_rect 12, 24, 8, 4, lightBlue
draw_rect 14, 28, 4, 2, blue
draw_rect 10, 6, 4, 2, white
draw_rect 8, 8, 2, 4, white
`
  },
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
          className={`flex items-center gap-2 px-3 py-1.5 border rounded-lg text-xs font-semibold transition-all ${showExamples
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
