import React from 'react';
import { motion } from 'framer-motion';

interface SkillNodeProps {
  id: string;
  title: string;
  status: 'locked' | 'active' | 'completed';
  onClick?: () => void;
  x: number;
  y: number;
}

export const SkillNode: React.FC<SkillNodeProps> = ({ title, status, onClick, x, y }) => {
  const isLocked = status === 'locked';
  const isCompleted = status === 'completed';
  const isActive = status === 'active';

  return (
    <motion.div
      className={`absolute w-24 h-24 rounded-full flex flex-col items-center justify-center cursor-pointer transition-all z-10 ${
        isLocked ? 'bg-brand-bg border-brand-border border-2 opacity-50' :
        isActive ? 'bg-brand-bg border-primary-glow border-4 shadow-[0_0_25px_rgba(74,222,128,0.4)]' :
        'bg-primary-glow/10 border-primary-glow border-2'
      }`}
      style={{ left: x, top: y, transform: 'translate(-50%, -50%)' }}
      whileHover={!isLocked ? { scale: 1.1 } : {}}
      onClick={!isLocked ? onClick : undefined}
    >
      <div className="text-center px-2">
        <span className="text-xs font-bold font-mono text-text-light line-clamp-3">
          {title}
        </span>
      </div>
      {isCompleted && (
        <div className="absolute -top-2 -right-2 bg-primary-glow text-brand-bg rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold shadow-lg">
          ✓
        </div>
      )}
    </motion.div>
  );
};
