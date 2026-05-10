import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import type { IRInstruction } from '../compiler/ir';
import type { OptimizationReport } from '../compiler/optimizer';

// ─── Types ────────────────────────────────────────────────────────────────────

interface VisualizerProps {
  type: 'tokens' | 'ast' | 'ir' | 'optimizer';
  data: any;
  irData?: IRInstruction[];
  optimizedIrData?: IRInstruction[];
  optimizationReports?: OptimizationReport[];
  optimizationStats?: { foldedCount: number; eliminatedCount: number };
}

// ─── Main Visualizer ─────────────────────────────────────────────────────────

const Visualizer: React.FC<VisualizerProps> = ({
  type,
  data,
  irData,
  optimizedIrData,
  optimizationReports,
  optimizationStats,
}) => {
  if (type === 'tokens') return <TokenVisualizer tokens={data} />;
  if (type === 'ast') return <ASTVisualizer ast={data} />;
  if (type === 'ir') return <IRVisualizer ir={irData ?? []} />;
  if (type === 'optimizer')
    return (
      <OptimizerVisualizer
        originalIr={irData ?? []}
        optimizedIr={optimizedIrData ?? []}
        reports={optimizationReports ?? []}
        stats={optimizationStats ?? { foldedCount: 0, eliminatedCount: 0 }}
      />
    );
  return null;
};

export default Visualizer;

// ─── Token Visualizer ─────────────────────────────────────────────────────────

const TOKEN_COLORS: Record<string, string> = {
  CANVAS: '#6366f1',
  COLOR: '#8b5cf6',
  DRAW_PIXEL: '#06b6d4',
  DRAW_RECT: '#0ea5e9',
  LOOP: '#f59e0b',
  TIMES: '#f59e0b',
  END: '#f59e0b',
  NUMBER: '#10b981',
  IDENTIFIER: '#f97316',
  LPAREN: '#94a3b8',
  RPAREN: '#94a3b8',
  COMMA: '#94a3b8',
  EQUALS: '#e2e8f0',
  PLUS: '#e2e8f0',
  MINUS: '#e2e8f0',
  STAR: '#e2e8f0',
  SLASH: '#e2e8f0',
  EOF: '#475569',
};

const TokenVisualizer: React.FC<{ tokens: any[] }> = ({ tokens }) => {
  if (!tokens?.length) return <EmptyState message="No tokens yet" />;
  return (
    <div className="w-full max-w-4xl bg-slate-900/50 rounded-xl border border-slate-800 overflow-hidden">
      <div className="grid grid-cols-4 gap-4 p-3 border-b border-slate-800 bg-slate-900 text-xs font-bold text-slate-400 uppercase tracking-wider">
        <div>Type</div>
        <div>Value</div>
        <div>Line</div>
        <div>Column</div>
      </div>
      <div className="max-h-[560px] overflow-y-auto divide-y divide-slate-800/40">
        {tokens.map((token: any, i: number) => (
          <motion.div
            initial={{ x: -10, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: Math.min(i * 0.008, 0.3) }}
            key={i}
            className="grid grid-cols-4 gap-4 px-3 py-2 hover:bg-slate-800/30 transition-colors text-sm font-mono"
          >
            <div
              className="text-xs font-semibold px-2 py-0.5 rounded w-fit"
              style={{
                color: TOKEN_COLORS[token.type] ?? '#94a3b8',
                background: (TOKEN_COLORS[token.type] ?? '#94a3b8') + '22',
              }}
            >
              {token.type}
            </div>
            <div className="text-amber-300 truncate">"{token.value}"</div>
            <div className="text-slate-500">{token.line}</div>
            <div className="text-slate-500">{token.column}</div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

// ─── AST Visualizer (SVG Tree) ────────────────────────────────────────────────

interface LayoutNode {
  id: string;
  label: string;
  sublabel?: string;
  color: string;
  x: number;
  y: number;
  width: number;
  height: number;
  children: LayoutNode[];
}

const NODE_W = 130;
const NODE_H = 36;
const H_GAP = 20;
const V_GAP = 60;

const AST_NODE_COLORS: Record<string, string> = {
  Program:       '#6366f1',
  LoopStmt:      '#f59e0b',
  DrawPixelStmt: '#06b6d4',
  DrawRectStmt:  '#0ea5e9',
  CanvasStmt:    '#8b5cf6',
  ColorStmt:     '#a855f7',
  VarAssign:     '#f97316',
  BinaryExpr:    '#10b981',
  Literal:       '#34d399',
  Identifier:    '#fb923c',
  ColorRef:      '#c084fc',
  ColorLiteral:  '#e879f9',
};

let nodeIdCounter = 0;

function buildLayout(node: any, depth: number): LayoutNode | null {
  if (!node || typeof node !== 'object') return null;
  const id = `n${nodeIdCounter++}`;
  const color = AST_NODE_COLORS[node.type] ?? '#64748b';

  // Determine a short sublabel
  let sublabel: string | undefined;
  if (node.type === 'Literal') sublabel = String(node.value);
  else if (node.type === 'Identifier') sublabel = node.name;
  else if (node.type === 'BinaryExpr') sublabel = node.operator;
  else if (node.type === 'CanvasStmt') sublabel = `${node.width}×${node.height}`;
  else if (node.type === 'ColorStmt') sublabel = node.name;
  else if (node.type === 'VarAssign') sublabel = node.name;
  else if (node.type === 'ColorRef') sublabel = node.name;

  // Collect child nodes
  const childASTNodes: any[] = [];

  if (node.type === 'Program' && Array.isArray(node.body)) {
    childASTNodes.push(...node.body);
  } else if (node.type === 'LoopStmt') {
    childASTNodes.push(node.count);
    if (Array.isArray(node.body)) childASTNodes.push(...node.body);
  } else if (node.type === 'DrawPixelStmt') {
    childASTNodes.push(node.x, node.y, node.color);
  } else if (node.type === 'DrawRectStmt') {
    childASTNodes.push(node.x, node.y, node.w, node.h, node.color);
  } else if (node.type === 'VarAssign') {
    childASTNodes.push(node.value);
  } else if (node.type === 'BinaryExpr') {
    childASTNodes.push(node.left, node.right);
  } else if (node.type === 'ColorStmt') {
    // leaf
  }

  const children = childASTNodes
    .filter(Boolean)
    .map((c) => buildLayout(c, depth + 1))
    .filter(Boolean) as LayoutNode[];

  return { id, label: node.type, sublabel, color, x: 0, y: depth * (NODE_H + V_GAP), width: NODE_W, height: NODE_H, children };
}

function computeSubtreeWidth(node: LayoutNode): number {
  if (!node.children.length) return NODE_W;
  const childWidths = node.children.map(computeSubtreeWidth);
  return Math.max(NODE_W, childWidths.reduce((a, b) => a + b + H_GAP, 0) - H_GAP);
}

function assignX(node: LayoutNode, startX: number): void {
  const totalW = computeSubtreeWidth(node);
  node.x = startX + (totalW - NODE_W) / 2;

  let cx = startX;
  for (const child of node.children) {
    const cw = computeSubtreeWidth(child);
    assignX(child, cx);
    cx += cw + H_GAP;
  }
}

function collectAll(node: LayoutNode): LayoutNode[] {
  return [node, ...node.children.flatMap(collectAll)];
}

function collectEdges(node: LayoutNode): { x1: number; y1: number; x2: number; y2: number }[] {
  const edges: any[] = [];
  for (const child of node.children) {
    edges.push({
      x1: node.x + NODE_W / 2,
      y1: node.y + NODE_H,
      x2: child.x + NODE_W / 2,
      y2: child.y,
    });
    edges.push(...collectEdges(child));
  }
  return edges;
}

const ASTVisualizer: React.FC<{ ast: any }> = ({ ast }) => {
  const [tooltip, setTooltip] = useState<{ node: LayoutNode; mx: number; my: number } | null>(null);

  const { allNodes, edges, svgW, svgH } = useMemo(() => {
    if (!ast) return { allNodes: [], edges: [], svgW: 0, svgH: 0 };
    nodeIdCounter = 0;
    const root = buildLayout(ast, 0);
    if (!root) return { allNodes: [], edges: [], svgW: 0, svgH: 0 };
    assignX(root, 0);
    const all = collectAll(root);
    const edgs = collectEdges(root);
    const maxX = Math.max(...all.map((n) => n.x + NODE_W));
    const maxY = Math.max(...all.map((n) => n.y + NODE_H));
    return { allNodes: all, edges: edgs, svgW: maxX + 40, svgH: maxY + 40 };
  }, [ast]);

  if (!ast) return <EmptyState message="No AST yet" />;

  return (
    <div className="w-full h-full flex flex-col">
      <div className="text-xs text-slate-500 mb-2 px-1 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-indigo-500 inline-block" /> Statement
        <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block ml-2" /> Expression
        <span className="w-2 h-2 rounded-full bg-amber-400 inline-block ml-2" /> Loop
        <span className="w-2 h-2 rounded-full bg-slate-400 inline-block ml-2" /> Literal/Ref
      </div>
      <div className="flex-1 overflow-auto rounded-xl border border-slate-800 bg-slate-900/50">
        <svg
          width={svgW + 20}
          height={svgH + 20}
          style={{ display: 'block', minWidth: svgW + 20 }}
        >
          <g transform="translate(10,10)">
            {/* Edges */}
            {edges.map((e, i) => (
              <path
                key={i}
                d={`M${e.x1},${e.y1} C${e.x1},${e.y1 + V_GAP / 2} ${e.x2},${e.y2 - V_GAP / 2} ${e.x2},${e.y2}`}
                stroke="#334155"
                strokeWidth={1.5}
                fill="none"
              />
            ))}
            {/* Nodes */}
            {allNodes.map((node) => (
              <g
                key={node.id}
                transform={`translate(${node.x},${node.y})`}
                style={{ cursor: 'pointer' }}
                onMouseEnter={(e) => setTooltip({ node, mx: e.clientX, my: e.clientY })}
                onMouseLeave={() => setTooltip(null)}
              >
                <rect
                  width={NODE_W}
                  height={NODE_H}
                  rx={8}
                  ry={8}
                  fill={node.color + '22'}
                  stroke={node.color}
                  strokeWidth={1.5}
                />
                <text
                  x={NODE_W / 2}
                  y={node.sublabel ? NODE_H / 2 - 4 : NODE_H / 2 + 4}
                  textAnchor="middle"
                  fontSize={10}
                  fontWeight="bold"
                  fill={node.color}
                  fontFamily="JetBrains Mono, monospace"
                >
                  {node.label}
                </text>
                {node.sublabel && (
                  <text
                    x={NODE_W / 2}
                    y={NODE_H / 2 + 9}
                    textAnchor="middle"
                    fontSize={9}
                    fill="#94a3b8"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {node.sublabel}
                  </text>
                )}
              </g>
            ))}
          </g>
        </svg>
      </div>
      {tooltip && (
        <div
          style={{ position: 'fixed', left: tooltip.mx + 12, top: tooltip.my - 8, zIndex: 9999 }}
          className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-slate-200 shadow-xl pointer-events-none"
        >
          <span style={{ color: tooltip.node.color }} className="font-bold">{tooltip.node.label}</span>
          {tooltip.node.sublabel && <span className="text-slate-400 ml-2">= {tooltip.node.sublabel}</span>}
        </div>
      )}
    </div>
  );
};

// ─── IR Visualizer ────────────────────────────────────────────────────────────

const IRVisualizer: React.FC<{ ir: IRInstruction[] }> = ({ ir }) => {
  if (!ir?.length) return <EmptyState message="No IR generated yet" />;

  let indent = 0;
  return (
    <div className="w-full max-w-4xl bg-slate-900/50 rounded-xl border border-slate-800 overflow-hidden">
      <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
        Three-Address Code (TAC) — Intermediate Representation
      </div>
      <div className="p-4 overflow-auto max-h-[550px] font-mono text-sm space-y-0.5">
        {ir.map((instr, i) => {
          if (instr.op === 'LOOP_END') indent = Math.max(0, indent - 1);
          const currentIndent = indent;
          if (instr.op === 'LOOP_START') indent++;

          // Build the display line based on op type
          let lineContent: React.ReactNode;

          if (instr.op === 'ASSIGN') {
            lineContent = (
              <>
                <span className="text-amber-300">{instr.result}</span>
                <span className="text-slate-500 mx-1">=</span>
                <span className="text-emerald-300">{instr.arg1}</span>
              </>
            );
          } else if (instr.op === 'BINOP') {
            lineContent = (
              <>
                <span className="text-amber-300">{instr.result}</span>
                <span className="text-slate-500 mx-1">=</span>
                <span className="text-cyan-300">{instr.arg1}</span>
                <span className="text-pink-400 mx-1">{instr.operator}</span>
                <span className="text-cyan-300">{instr.arg2}</span>
              </>
            );
          } else if (instr.op === 'CALL') {
            lineContent = (
              <>
                <span className="text-blue-400 font-bold">CALL</span>
                <span className="text-violet-300 ml-2 font-semibold">{instr.callTarget}</span>
                {instr.callArgs && instr.callArgs.length > 0 && (
                  <>
                    <span className="text-slate-500">,</span>
                    {instr.callArgs.map((a, ai) => (
                      <span key={ai}>
                        <span className="text-amber-300 ml-2">{a}</span>
                        {ai < (instr.callArgs?.length ?? 0) - 1 && <span className="text-slate-500">,</span>}
                      </span>
                    ))}
                  </>
                )}
              </>
            );
          } else if (instr.op === 'LOOP_START') {
            lineContent = (
              <>
                <span className="text-yellow-400 font-bold">LOOP_START</span>
                <span className="text-amber-300 ml-2">{instr.arg1}</span>
              </>
            );
          } else if (instr.op === 'LOOP_END') {
            lineContent = (
              <span className="text-yellow-400 font-bold">LOOP_END</span>
            );
          }

          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: Math.min(i * 0.008, 0.3) }}
              className="flex items-baseline gap-2 hover:bg-slate-800/40 px-2 py-0.5 rounded"
              style={{ paddingLeft: `${currentIndent * 24 + 8}px` }}
            >
              <span className="text-slate-600 text-xs w-6 text-right shrink-0 select-none">{i}</span>
              <span className="flex items-baseline gap-1 flex-wrap">{lineContent}</span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

// ─── Optimizer Visualizer ─────────────────────────────────────────────────────

const OptimizerVisualizer: React.FC<{
  originalIr: IRInstruction[];
  optimizedIr: IRInstruction[];
  reports: OptimizationReport[];
  stats: { foldedCount: number; eliminatedCount: number };
}> = ({ originalIr, optimizedIr, reports, stats }) => {
  const [activeView, setActiveView] = useState<'before' | 'after' | 'diff'>('diff');

  return (
    <div className="w-full max-w-4xl space-y-4">
      {/* Stats banner */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard
          label="Constant Folds"
          value={stats.foldedCount}
          color="#10b981"
          desc="Expressions evaluated at compile-time"
        />
        <StatCard
          label="Dead Instructions Removed"
          value={stats.eliminatedCount}
          color="#f97316"
          desc="Unused temporaries eliminated"
        />
      </div>

      {/* Tab switcher */}
      <div className="flex gap-2 bg-slate-900/60 rounded-lg p-1 border border-slate-800">
        {(['diff', 'before', 'after'] as const).map((v) => (
          <button
            key={v}
            onClick={() => setActiveView(v)}
            className={`flex-1 text-xs py-1.5 rounded font-semibold transition-all ${
              activeView === v
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {v === 'diff' ? 'Optimization Report' : v === 'before' ? 'Before' : 'After'}
          </button>
        ))}
      </div>

      {activeView === 'diff' && (
        <div className="space-y-3">
          {reports.length === 0 ? (
            <div className="text-slate-500 text-sm text-center py-8">
              No optimizations applied — code is already optimal.
            </div>
          ) : (
            reports.map((r, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-2"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="text-xs font-bold px-2 py-0.5 rounded"
                    style={{
                      color: r.technique === 'constant_folding' ? '#10b981' : '#f97316',
                      background: r.technique === 'constant_folding' ? '#10b98122' : '#f9741622',
                    }}
                  >
                    {r.technique === 'constant_folding' ? 'Constant Folding' : 'Dead Code Elimination'}
                  </span>
                  <span className="text-slate-400 text-xs">{r.description}</span>
                </div>
                <div className="grid grid-cols-2 gap-3 font-mono text-xs">
                  <div className="bg-red-950/30 border border-red-900/40 rounded-lg p-3">
                    <div className="text-red-400 font-bold mb-1 text-xs uppercase tracking-wider">Before</div>
                    <div className="text-red-300">{r.before}</div>
                  </div>
                  <div className="bg-emerald-950/30 border border-emerald-900/40 rounded-lg p-3">
                    <div className="text-emerald-400 font-bold mb-1 text-xs uppercase tracking-wider">After</div>
                    <div className="text-emerald-300">{r.after}</div>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}

      {activeView === 'before' && <IRVisualizer ir={originalIr} />}
      {activeView === 'after' && <IRVisualizer ir={optimizedIr} />}
    </div>
  );
};

// ─── Shared Components ────────────────────────────────────────────────────────

const StatCard: React.FC<{
  label: string;
  value: number;
  color: string;
  desc: string;
}> = ({ label, value, color, desc }) => (
  <div
    className="rounded-xl border p-4 bg-slate-900/60"
    style={{ borderColor: color + '44' }}
  >
    <div className="text-3xl font-bold" style={{ color }}>
      {value}
    </div>
    <div className="text-sm font-semibold text-slate-200 mt-1">{label}</div>
    <div className="text-xs text-slate-500 mt-0.5">{desc}</div>
  </div>
);

const EmptyState: React.FC<{ message: string }> = ({ message }) => (
  <div className="flex items-center justify-center h-32 text-slate-500 text-sm">{message}</div>
);
