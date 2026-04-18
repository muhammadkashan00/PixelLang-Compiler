import React from 'react';
import { motion } from 'framer-motion';

interface VisualizerProps {
  type: 'tokens' | 'ast';
  data: any;
}

const Visualizer: React.FC<VisualizerProps> = ({ type, data }) => {
  if (!data) return <div className="text-slate-500">No data to visualize</div>;

  if (type === 'tokens') {
    return (
      <div className="w-full max-w-4xl bg-slate-900/50 rounded-xl border border-slate-800 overflow-hidden">
        <div className="grid grid-cols-4 gap-4 p-4 border-b border-slate-800 bg-slate-900 text-xs font-bold text-slate-400 uppercase tracking-wider">
          <div>Type</div>
          <div>Value</div>
          <div>Line</div>
          <div>Column</div>
        </div>
        <div className="max-h-[600px] overflow-y-auto">
          {data.map((token: any, i: number) => (
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: i * 0.01 }}
              key={i}
              className="grid grid-cols-4 gap-4 p-4 border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors text-sm font-mono"
            >
              <div className="text-blue-400">{token.type}</div>
              <div className="text-amber-300">"{token.value}"</div>
              <div className="text-slate-500">{token.line}</div>
              <div className="text-slate-500">{token.column}</div>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  // AST Visualization
  return (
    <div className="w-full max-w-4xl p-6 bg-slate-900/50 rounded-xl border border-slate-800 overflow-auto max-h-[600px]">
      <div className="font-mono text-sm">
        <ASTTreeNode node={data} />
      </div>
    </div>
  );
};

const ASTTreeNode: React.FC<{ node: any; depth?: number }> = ({ node, depth = 0 }) => {
  if (!node || typeof node !== 'object') return <span className="text-amber-200">{JSON.stringify(node)}</span>;

  const entries = Object.entries(node).filter(([key]) => key !== 'type');
  
  return (
    <div style={{ marginLeft: `${depth * 12}px` }} className="border-l border-slate-700 pl-3 py-0.5">
      <div className="flex items-center gap-2 text-xs">
        <span className="text-pink-400 font-bold">{node.type}</span>
      </div>
      <div className="mt-0.5 space-y-0.5">
        {entries.map(([key, value]) => (
          <div key={key} className="flex gap-2 text-xs">
            <span className="text-slate-400 min-w-16">{key}:</span>
            {Array.isArray(value) ? (
              <div className="flex-1">
                <span className="text-slate-500">[{value.length} items]</span>
                <div>
                  {value.map((child, i) => (
                    <ASTTreeNode key={i} node={child} depth={depth + 1} />
                  ))}
                </div>
              </div>
            ) : typeof value === 'object' && value !== null ? (
              <ASTTreeNode node={value} depth={depth + 1} />
            ) : (
              <span className="text-amber-300">{JSON.stringify(value)}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Visualizer;
