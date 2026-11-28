import React, { useState, useRef, useCallback } from 'react';

interface ContainerScaleHandlesProps {
    children: React.ReactNode;
    containerId?: string | number;
    className?: string;
}

export const ContainerScaleHandles: React.FC<ContainerScaleHandlesProps> = ({
    children,
    containerId,
    className = ''
}) => {
    const [scale, setScale] = useState(1);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [size, setSize] = useState({ width: '100%', height: 'auto' });
    const [isInteracting, setIsInteracting] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    // Handle drag/resize interactions
    const handleMouseDown = useCallback((e: React.MouseEvent, direction: string) => {
        e.preventDefault();
        e.stopPropagation();
        setIsInteracting(true);

        const startX = e.clientX;
        const startY = e.clientY;
        const startPos = { ...position };
        const startScale = scale;

        const onMouseMove = (moveEvent: MouseEvent) => {
            const dx = moveEvent.clientX - startX;
            const dy = moveEvent.clientY - startY;

            if (direction === 'move') {
                setPosition({
                    x: startPos.x + dx,
                    y: startPos.y + dy
                });
            } else if (direction.includes('scale') || direction.includes('corner') || direction.includes('right') || direction.includes('bottom')) {
                const delta = (dx + dy) / 200;
                const newScale = Math.max(0.5, Math.min(2.0, startScale + delta));
                setScale(newScale);
            }
        };

        const onMouseUp = () => {
            setIsInteracting(false);
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mouseup', onMouseUp);
        };

        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onMouseUp);
    }, [position, scale]);

    return (
        <div 
            ref={containerRef}
            style={{
                transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
                transformOrigin: 'top left',
                width: size.width,
                height: size.height,
            }}
            className={`relative group/container transition-shadow ${isInteracting ? 'z-50 ring-2 ring-[#fc8347]' : ''} ${className}`}
        >
            {/* Main Content */}
            <div className="w-full h-full">
                {children}
            </div>

            {/* Scale and Position Handles (Visible on Hover or Interaction) */}
            <div className="absolute inset-0 pointer-events-none border border-transparent group-hover/container:border-[#fc8347]/50 rounded-[5px] transition-colors">
                
                {/* Move / Drag Handle (Center/Header banner or badge) */}
                <div 
                    onMouseDown={(e) => handleMouseDown(e, 'move')}
                    className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#fc8347] text-white text-[9px] font-bold px-2 py-0.5 rounded-[5px] cursor-move pointer-events-auto opacity-0 group-hover/container:opacity-100 transition-opacity shadow-md flex items-center gap-1"
                    title="Drag to move container"
                >
                    <span>Move {containerId ? `#${containerId}` : ''}</span>
                </div>

                {/* Top Side Handle */}
                <div 
                    onMouseDown={(e) => handleMouseDown(e, 'scale-top')}
                    className="absolute -top-1.5 left-0 right-0 h-3 cursor-ns-resize pointer-events-auto opacity-0 group-hover/container:opacity-100 flex items-center justify-center"
                >
                    <div className="w-8 h-1 bg-[#fc8347] rounded-full shadow-sm"></div>
                </div>

                {/* Bottom Side Handle */}
                <div 
                    onMouseDown={(e) => handleMouseDown(e, 'scale-bottom')}
                    className="absolute -bottom-1.5 left-0 right-0 h-3 cursor-ns-resize pointer-events-auto opacity-0 group-hover/container:opacity-100 flex items-center justify-center"
                >
                    <div className="w-8 h-1 bg-[#fc8347] rounded-full shadow-sm"></div>
                </div>

                {/* Left Side Handle */}
                <div 
                    onMouseDown={(e) => handleMouseDown(e, 'scale-left')}
                    className="absolute top-0 -left-1.5 bottom-0 w-3 cursor-ew-resize pointer-events-auto opacity-0 group-hover/container:opacity-100 flex items-center justify-center"
                >
                    <div className="w-1 h-8 bg-[#fc8347] rounded-full shadow-sm"></div>
                </div>

                {/* Right Side Handle */}
                <div 
                    onMouseDown={(e) => handleMouseDown(e, 'scale-right')}
                    className="absolute top-0 -right-1.5 bottom-0 w-3 cursor-ew-resize pointer-events-auto opacity-0 group-hover/container:opacity-100 flex items-center justify-center"
                >
                    <div className="w-1 h-8 bg-[#fc8347] rounded-full shadow-sm"></div>
                </div>

                {/* Corner Handles for Scaling */}
                {/* Top-Left */}
                <div 
                    onMouseDown={(e) => handleMouseDown(e, 'corner-tl')}
                    className="absolute -top-1.5 -left-1.5 w-3 h-3 bg-[#fc8347] border border-white rounded-sm cursor-nwse-resize pointer-events-auto opacity-0 group-hover/container:opacity-100 shadow-sm"
                ></div>

                {/* Top-Right */}
                <div 
                    onMouseDown={(e) => handleMouseDown(e, 'corner-tr')}
                    className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-[#fc8347] border border-white rounded-sm cursor-nesw-resize pointer-events-auto opacity-0 group-hover/container:opacity-100 shadow-sm"
                ></div>

                {/* Bottom-Left */}
                <div 
                    onMouseDown={(e) => handleMouseDown(e, 'corner-bl')}
                    className="absolute -bottom-1.5 -left-1.5 w-3 h-3 bg-[#fc8347] border border-white rounded-sm cursor-nesw-resize pointer-events-auto opacity-0 group-hover/container:opacity-100 shadow-sm"
                ></div>

                {/* Bottom-Right */}
                <div 
                    onMouseDown={(e) => handleMouseDown(e, 'corner-br')}
                    className="absolute -bottom-1.5 -right-1.5 w-3 h-3 bg-[#fc8347] border border-white rounded-sm cursor-nwse-resize pointer-events-auto opacity-0 group-hover/container:opacity-100 shadow-sm"
                ></div>

            </div>
        </div>
    );
};
