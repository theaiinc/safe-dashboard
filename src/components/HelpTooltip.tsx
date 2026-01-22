import { useState, useRef, useEffect } from 'react';
import { HelpCircle, X } from 'lucide-react';

interface HelpTooltipProps {
  content: string;
  title?: string;
  position?: 'top' | 'bottom' | 'auto';
}

export default function HelpTooltip({ content, title, position = 'auto' }: HelpTooltipProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState<'top' | 'bottom'>('bottom');
  const buttonRef = useRef<HTMLButtonElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && position === 'auto' && buttonRef.current && tooltipRef.current) {
      const buttonRect = buttonRef.current.getBoundingClientRect();
      const tooltipHeight = tooltipRef.current.offsetHeight;
      const viewportHeight = window.innerHeight;
      const spaceBelow = viewportHeight - buttonRect.bottom;
      const spaceAbove = buttonRect.top;

      // If not enough space below but enough space above, position on top
      if (spaceBelow < tooltipHeight + 20 && spaceAbove > tooltipHeight + 20) {
        setTooltipPosition('top');
      } else {
        setTooltipPosition('bottom');
      }
    } else if (position !== 'auto') {
      setTooltipPosition(position);
    }
  }, [isOpen, position]);

  return (
    <div className="relative inline-block">
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className="text-blue-600 hover:text-blue-700"
        type="button"
      >
        <HelpCircle className="h-4 w-4" />
      </button>
      {isOpen && (
        <div
          ref={tooltipRef}
          className={`absolute z-50 w-64 p-3 bg-white border border-gray-200 rounded-lg shadow-lg left-0 ${
            tooltipPosition === 'top' ? 'bottom-full mb-2' : 'top-full mt-2'
          }`}
          style={{ maxHeight: '300px', overflowY: 'auto' }}
        >
          <div className="flex items-start justify-between mb-2">
            {title && <h4 className="text-sm font-semibold text-gray-900">{title}</h4>}
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-gray-600 flex-shrink-0 ml-2"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
          <p className="text-xs text-gray-600 leading-relaxed">{content}</p>
        </div>
      )}
    </div>
  );
}
