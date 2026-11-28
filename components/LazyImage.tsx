import React, { useState, useEffect, useRef } from 'react';
import { getShatterImage, resolveSafeMediaUrl } from '../utils/shatterMedia';

interface LazyImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
    src: string;
    placeholderColor?: string;
    variant?: 'default' | 'black-fade';
}

export const LazyImage: React.FC<LazyImageProps> = ({ 
    src, 
    className, 
    alt, 
    placeholderColor = 'bg-dark-800',
    variant = 'default',
    ...props 
}) => {
    const safeInitialSrc = resolveSafeMediaUrl(src, alt || src || 'media');
    const [imgSrc, setImgSrc] = useState(safeInitialSrc);
    const [isVisible, setIsVisible] = useState(false);
    const [isLoaded, setIsLoaded] = useState(false);
    const imgRef = useRef<HTMLImageElement>(null);

    useEffect(() => {
        setImgSrc(resolveSafeMediaUrl(src, alt || src || 'media'));
    }, [src, alt]);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.disconnect();
                }
            },
            { rootMargin: '600px' } 
        );

        if (imgRef.current) {
            observer.observe(imgRef.current);
        }

        return () => observer.disconnect();
    }, []);

    const handleLoad = () => {
        setIsLoaded(true);
    };

    const handleError = () => {
        const fallback = getShatterImage(alt || src || 'fallback');
        if (imgSrc !== fallback) {
            setImgSrc(fallback);
        }
        setIsLoaded(true);
    };

    return (
        <div className={`relative overflow-hidden ${className}`}>
            {!isLoaded && (
                <div className={`absolute inset-0 z-0 animate-pulse ${placeholderColor}`}></div>
            )}
            
            {variant === 'black-fade' && (
                <div className={`absolute inset-0 bg-black/50 z-20 transition-opacity duration-300 pointer-events-none ${isLoaded ? 'opacity-0' : 'opacity-100'}`} />
            )}

            <img
                ref={imgRef}
                src={isVisible ? imgSrc : safeInitialSrc}
                alt={alt || ""}
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover transition-opacity duration-300 ease-in-out relative z-10 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
                onLoad={handleLoad}
                onError={handleError}
                {...props}
            />
        </div>
    );
};