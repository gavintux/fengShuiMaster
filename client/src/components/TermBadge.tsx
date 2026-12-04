import React from 'react';
import { HelpCircle } from 'lucide-react';
import { useTermDrawer } from '../context/TermDrawerContext';

interface TermBadgeProps {
  termId: string;
  children: React.ReactNode;
  className?: string;
}

export const TermBadge: React.FC<TermBadgeProps> = ({ termId, children, className = '' }) => {
  const { openTerm } = useTermDrawer();
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        openTerm(termId);
      }}
      title="點擊查看專有名詞與實務解法"
      className={`inline-flex items-center gap-1 border-b border-dashed border-[#B08439] text-[#8C5B16] hover:text-[#B33A2B] hover:border-[#B33A2B] transition cursor-pointer ${className}`}
    >
      <span>{children}</span>
      <HelpCircle className="h-3 w-3 opacity-75 shrink-0" />
    </button>
  );
};
