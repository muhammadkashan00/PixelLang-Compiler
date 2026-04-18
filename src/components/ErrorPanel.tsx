import React from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, X } from 'lucide-react';

interface ErrorPanelProps {
  errors: string[];
}

const ErrorPanel: React.FC<ErrorPanelProps> = ({ errors }) => {
  return (
    <motion.div
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 100, opacity: 0 }}
      className="absolute bottom-6 left-6 right-6 p-4 bg-red-950/90 backdrop-blur-md border border-red-500/50 rounded-xl shadow-2xl z-50"
    >
      <div className="flex items-start gap-4">
        <div className="p-2 bg-red-500 rounded-lg text-white">
          <AlertCircle size={20} />
        </div>
        <div className="flex-1">
          <h3 className="text-sm font-bold text-red-100 flex items-center justify-between">
            Compilation Errors
            <span className="text-[10px] bg-red-500/20 px-2 py-0.5 rounded-full border border-red-500/30">
              {errors.length} {errors.length === 1 ? 'Error' : 'Errors'}
            </span>
          </h3>
          <ul className="mt-2 space-y-1">
            {errors.map((err, i) => (
              <li key={i} className="text-xs text-red-200/80 font-mono leading-relaxed">
                • {err}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </motion.div>
  );
};

export default ErrorPanel;
