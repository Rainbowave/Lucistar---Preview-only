import React from 'react';

interface ResizableContainerProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
  canInteract?: boolean;
  initialSize?: { width: string | number; height: string | number };
  initialPosition?: { x: number; y: number };
  onLayoutChange?: (size: { width: string | number; height: string | number }, position: { x: number; y: number }) => void;
}

export function ResizableContainer({ 
  children, 
  className = '', 
}: ResizableContainerProps) {
  return (
    <div className={`w-full relative ${className}`}>
      <div className="w-full h-full rounded-[5px]">
        {children}
      </div>
    </div>
  );
}
