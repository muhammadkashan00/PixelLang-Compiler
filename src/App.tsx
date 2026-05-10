import React, { useState, useEffect, useCallback } from 'react';
import Editor from '@monaco-editor/react';
import { Lexer } from './compiler/lexer';
import { Parser } from './compiler/parser';
import { SemanticAnalyzer } from './compiler/semantic';
import { Interpreter } from './compiler/interpreter';
import { IRGenerator } from './compiler/ir';
import { Optimizer } from './compiler/optimizer';
import type { RenderCommand } from './compiler/interpreter';
import type { IRInstruction } from './compiler/ir';
import type { OptimizationReport } from './compiler/optimizer';
import type { Token, ASTNode } from './compiler/types';
import Visualizer from './components/Visualizer';
import PixelCanvas from './components/PixelCanvas';
import Toolbar from './components/Toolbar';
import ErrorPanel from './components/ErrorPanel';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Layers, Code, Image as ImageIcon, Info, Zap, GitCompare } from 'lucide-react';
import { definePixelLang, PIXELLANG_LANGUAGE_ID } from './compiler/monaco';

const INITIAL_CODE = `canvas 32 32

color red = (255, 0, 0)
color blue = (0, 0, 255)
color skin = (255, 220, 180)

// Draw a simple face
draw_rect 8, 8, 16, 16, skin
draw_pixel 12, 12, blue
draw_pixel 20, 12, blue

loop 8 times
  draw_pixel 12 + 1, 20, red
end
`;

type TabId = 'preview' | 'tokens' | 'ast' | 'ir' | 'optimizer';

function App() {
  const [code, setCode] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('pixelart-code');
      return saved || INITIAL_CODE;
    } catch (e) {
      return INITIAL_CODE;
    }
  });

  const [tokens, setTokens] = useState<Token[]>([]);
  const [ast, setAst] = useState<ASTNode | null>(null);
  const [ir, setIr] = useState<IRInstruction[]>([]);
  const [optimizedIr, setOptimizedIr] = useState<IRInstruction[]>([]);
  const [optimizationReports, setOptimizationReports] = useState<OptimizationReport[]>([]);
  const [optimizationStats, setOptimizationStats] = useState<{ foldedCount: number; eliminatedCount: number }>({ foldedCount: 0, eliminatedCount: 0 });
  const [renderCommands, setRenderCommands] = useState<RenderCommand[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<TabId>('preview');
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');
  const [hasBackup, setHasBackup] = useState<boolean>(() => {
    try {
      return !!localStorage.getItem('pixelart-code-backup');
    } catch (e) {
      return false;
    }
  });

  // Auto-save
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        localStorage.setItem('pixelart-code', code);
        setSaveStatus('saved');
      } catch (e) {
        console.error('Failed to save code:', e);
      }
    }, 1000);
    return () => {
      clearTimeout(timer);
      setSaveStatus('unsaved');
    };
  }, [code]);

  const compile = useCallback((input: string) => {
    try {
      setErrors([]);

      // ── Phase 1: Lexical Analysis ─────────────────────────────────────────
      const lexer = new Lexer(input);
      const generatedTokens = lexer.tokenize();
      setTokens(generatedTokens);

      // ── Phase 2: Syntax Analysis ──────────────────────────────────────────
      const parser = new Parser(generatedTokens);
      const generatedAst = parser.parse();
      setAst(generatedAst);

      // ── Phase 3: Semantic Analysis ────────────────────────────────────────
      const semantic = new SemanticAnalyzer();
      const semanticErrors = semantic.analyze(generatedAst);
      if (semanticErrors.length > 0) {
        setErrors(semanticErrors.map(e => e.message));
        return;
      }

      // ── Phase 4: Intermediate Code Generation (TAC) ───────────────────────
      const irGen = new IRGenerator();
      const generatedIr = irGen.generate(generatedAst);
      setIr(generatedIr);

      // ── Phase 5: Optimization ─────────────────────────────────────────────
      const optimizer = new Optimizer();
      const optResult = optimizer.optimize(generatedIr);
      setOptimizedIr(optResult.optimized);
      setOptimizationReports(optResult.reports);
      setOptimizationStats({ foldedCount: optResult.foldedCount, eliminatedCount: optResult.eliminatedCount });

      // ── Phase 6: Code Generation (Interpreter) ───────────────────────────
      const interpreter = new Interpreter();
      const commands = interpreter.interpret(generatedAst);
      setRenderCommands(commands);

    } catch (err: any) {
      setErrors([err.message]);
    }
  }, []);

  useEffect(() => {
    compile(code);
  }, [code, compile]);

  const handleClearCode = () => {
    if (window.confirm('Are you sure you want to clear all code? This cannot be undone.')) {
      setCode(INITIAL_CODE);
      localStorage.setItem('pixelart-code', INITIAL_CODE);
    }
  };

  const handleExportCode = () => {
    const link = document.createElement('a');
    link.download = 'pixel-art-code.px';
    link.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(code);
    link.click();
  };

  const handleLoadExample = (exampleCode: string) => {
    try {
      localStorage.setItem('pixelart-code-backup', code);
      setHasBackup(true);
    } catch (e) {
      console.error('Failed to backup code:', e);
    }
    setCode(exampleCode);
    localStorage.setItem('pixelart-code', exampleCode);
  };

  const handleRestoreBackup = () => {
    try {
      const backup = localStorage.getItem('pixelart-code-backup');
      if (backup) {
        setCode(backup);
        localStorage.setItem('pixelart-code', backup);
        localStorage.removeItem('pixelart-code-backup');
        setHasBackup(false);
      }
    } catch (e) {
      console.error('Failed to restore backup:', e);
    }
  };

  const tabs: { id: TabId; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'preview',   label: 'Live Preview',  icon: <Play size={13} /> },
    { id: 'tokens',    label: 'Tokens',         icon: <Layers size={13} />,     badge: tokens.length },
    { id: 'ast',       label: 'AST Tree',       icon: <Info size={13} /> },
    { id: 'ir',        label: 'IR / TAC',       icon: <Code size={13} />,       badge: ir.length },
    { id: 'optimizer', label: 'Optimizer',      icon: <Zap size={13} />,        badge: optimizationStats.foldedCount + optimizationStats.eliminatedCount },
  ];

  return (
    <div className="flex flex-col h-screen bg-slate-950 text-slate-100 overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/50 backdrop-blur-xl z-50">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-600 rounded-lg shadow-lg shadow-blue-500/20">
            <ImageIcon size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">PixelLang <span className="text-blue-500">IDE</span></h1>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-widest">Compiler Construction Project</p>
          </div>
        </div>
        <Toolbar
          onRun={() => compile(code)}
          onClear={handleClearCode}
          onExportCode={handleExportCode}
          onLoadExample={handleLoadExample}
          onRestoreBackup={handleRestoreBackup}
          hasBackup={hasBackup}
          saveStatus={saveStatus}
        />
      </header>

      <main className="flex-1 flex overflow-hidden">
        {/* Left: Code Editor */}
        <div className="w-1/2 border-r border-slate-800 flex flex-col relative">
          <div className="flex items-center gap-2 px-4 py-2 bg-slate-900/30 text-xs font-semibold text-slate-400 border-b border-slate-800">
            <Code size={14} />
            <span>EDITOR.PX</span>
          </div>
          <Editor
            height="100%"
            defaultLanguage={PIXELLANG_LANGUAGE_ID}
            theme="vs-dark"
            value={code}
            onChange={(val) => setCode(val || "")}
            beforeMount={(monaco) => definePixelLang(monaco)}
            options={{
              fontSize: 14,
              fontFamily: 'JetBrains Mono, Menlo, Monaco, Courier New, monospace',
              minimap: { enabled: false },
              padding: { top: 20 },
              smoothScrolling: true,
              cursorBlinking: "smooth",
              lineNumbersMinChars: 3,
            }}
          />
          <AnimatePresence>
            {errors.length > 0 && <ErrorPanel errors={errors} />}
          </AnimatePresence>
        </div>

        {/* Right: Output/Visualization */}
        <div className="w-1/2 flex flex-col bg-slate-900/20">
          {/* Tabs */}
          <div className="flex border-b border-slate-800 bg-slate-900/50 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-4 py-3 text-xs font-medium transition-all relative whitespace-nowrap ${
                  activeTab === tab.id ? 'text-blue-400' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {tab.icon}
                {tab.label}
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span className="ml-1 text-[10px] bg-slate-700 text-slate-300 px-1.5 py-0.5 rounded-full">
                    {tab.badge}
                  </span>
                )}
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500"
                  />
                )}
              </button>
            ))}
          </div>

          <div className="flex-1 p-6 overflow-auto flex items-start justify-center relative">
            {activeTab === 'preview' && (
              <PixelCanvas
                commands={renderCommands}
                onCanvasReady={(canvas) => {
                  (window as any).setExportCanvas?.(canvas);
                }}
              />
            )}
            {activeTab === 'tokens' && (
              <Visualizer type="tokens" data={tokens} />
            )}
            {activeTab === 'ast' && (
              <div className="w-full h-full">
                <Visualizer type="ast" data={ast} />
              </div>
            )}
            {activeTab === 'ir' && (
              <Visualizer type="ir" data={null} irData={ir} />
            )}
            {activeTab === 'optimizer' && (
              <Visualizer
                type="optimizer"
                data={null}
                irData={ir}
                optimizedIrData={optimizedIr}
                optimizationReports={optimizationReports}
                optimizationStats={optimizationStats}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
