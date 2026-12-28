import React from 'react';

interface InkCheckboxProps {
  checked: boolean;
  onToggle: () => void;
  title: string;
  subtitle?: string;
  priority?: string;
  rightSlot?: React.ReactNode;
}

const PRIORITY_STYLES: Record<string, string> = {
  P1: 'bg-[#F9EBE6] text-[#A65339] border-[#E8C5B8]',
  P2: 'bg-[#E8F0ED] text-[#3A6B5C] border-[#C6D8D1]',
  P3: 'bg-[#EFECE4] text-[#5C5F62] border-[#DBD5C9]',
};

export const InkCheckbox: React.FC<InkCheckboxProps> = ({
  checked,
  onToggle,
  title,
  subtitle,
  priority,
  rightSlot,
}) => {
  return (
    <div
      className={`group flex items-start gap-3 rounded-xl border px-3.5 py-2.5 transition-all duration-200 ${
        checked
          ? 'bg-[#F4F2EC]/80 border-[#E5DFD3]'
          : 'bg-[#FCF9F4] border-[#E5DFD3] hover:border-[#C8BFA9]'
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={checked}
        aria-label={checked ? `Mark "${title}" incomplete` : `Mark "${title}" complete`}
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-[1.5px] transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C86D51]/50 ${
          checked
            ? 'bg-[#3A6B5C] border-[#3A6B5C] text-[#FAF7F2]'
            : 'bg-[#FAF7F2] border-[#B9B0A0] group-hover:border-[#3A6B5C]'
        }`}
      >
        {checked && (
          <svg
            className="h-3.5 w-3.5"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path className="ink-check-path" d="M3.2 8.4L6.5 11.7L12.8 4.8" />
          </svg>
        )}
      </button>

      <div className="min-w-0 flex-1 cursor-pointer" onClick={onToggle}>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`text-[14px] leading-snug transition-colors ${
              checked ? 'line-through text-[#8A857C]' : 'text-[#2B2D2F] font-medium'
            }`}
          >
            {title}
          </span>
          {priority && PRIORITY_STYLES[priority] && (
            <span
              className={`inline-flex items-center rounded-md border px-1.5 py-0.2 text-[10.5px] font-medium leading-tight ${PRIORITY_STYLES[priority]}`}
            >
              {priority}
            </span>
          )}
        </div>
        {subtitle && (
          <p
            className={`mt-0.5 text-[12.5px] leading-relaxed ${
              checked ? 'text-[#A09A8E]' : 'text-[#66696C]'
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>

      {rightSlot && <div className="shrink-0 self-center">{rightSlot}</div>}
    </div>
  );
};
