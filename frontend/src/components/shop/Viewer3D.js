'use client';

import { useRef, useEffect, useState } from 'react';

export function Viewer3D({ product, onClose }) {
  const canvasRef = useRef(null);
  const [currentAngle, setCurrentAngle] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [images, setImages] = useState([]);
  const isDragging = useRef(false);
  const lastX = useRef(0);

  useEffect(() => {
    // Load 360° images
    const imageUrls = product.images3D || product.images360 || generateImageUrls(product);
    
    // Check if images exist
    if (!imageUrls || imageUrls.length === 0) {
      setIsLoading(false);
      setImages([]);
      return;
    }
    
    Promise.all(
      imageUrls.map(url => {
        return new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = url;
        });
      })
    ).then(loadedImages => {
      setImages(loadedImages);
      setIsLoading(false);
    }).catch(err => {
      console.warn('Could not load 3D images - images may not exist yet:', err);
      setIsLoading(false);
      setImages([]);
    });
  }, [product]);

  useEffect(() => {
    if (!canvasRef.current || images.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    // Set canvas size
    canvas.width = canvas.offsetWidth * window.devicePixelRatio;
    canvas.height = canvas.offsetHeight * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    // Draw current image
    const imageIndex = Math.floor((currentAngle / 360) * images.length) % images.length;
    const img = images[imageIndex];
    
    if (img) {
      const scale = Math.min(
        canvas.offsetWidth / img.width,
        canvas.offsetHeight / img.height
      );
      const x = (canvas.offsetWidth - img.width * scale) / 2;
      const y = (canvas.offsetHeight - img.height * scale) / 2;
      
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
    }
  }, [currentAngle, images]);

  const handleMouseDown = (e) => {
    isDragging.current = true;
    lastX.current = e.clientX;
  };

  const handleMouseMove = (e) => {
    if (!isDragging.current) return;

    const deltaX = e.clientX - lastX.current;
    setCurrentAngle((prev) => (prev + deltaX) % 360);
    lastX.current = e.clientX;
  };

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  const handleTouchStart = (e) => {
    isDragging.current = true;
    lastX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e) => {
    if (!isDragging.current) return;

    const deltaX = e.touches[0].clientX - lastX.current;
    setCurrentAngle((prev) => (prev + deltaX) % 360);
    lastX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    isDragging.current = false;
  };

  return (
    <div className="fixed inset-0 z-[130] flex items-end justify-center md:items-center md:p-6" role="presentation">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      
      <div
        role="dialog"
        aria-modal="true"
        aria-label="3D Product Viewer"
        className="relative z-10 flex max-h-[94svh] w-full max-w-[1000px] flex-col overflow-y-auto rounded-t-2xl bg-white text-stone-900 shadow-2xl md:max-h-[88svh] md:overflow-hidden md:rounded-xl"
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-20 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-stone-800 shadow transition hover:bg-white"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.8" fill="none">
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
          </svg>
        </button>

        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200 px-7 py-5 flex-shrink-0">
          <h2 className="text-[1.375rem] font-semibold text-stone-900">3D Product Viewer</h2>
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-7 py-5 md:py-7">
          {isLoading ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-5">
              <div className="h-12 w-12 animate-spin rounded-full border-4 border-stone-200 border-t-purple-600" />
              <p className="text-stone-600">Loading 3D view...</p>
            </div>
          ) : images.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-5 px-10 py-10 text-center">
              <svg width="80" height="80" fill="none" stroke="currentColor" viewBox="0 0 24 24" className="text-purple-600 opacity-60">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <h3 className="text-xl font-semibold text-stone-900">3D Images Not Available Yet</h3>
              <p className="text-stone-600">This product doesn't have 360° images uploaded yet.</p>
              <p className="max-w-md text-sm leading-relaxed text-stone-400">
                To enable 3D view, upload 24-36 rotation images via the admin dashboard.
              </p>
              <button 
                onClick={onClose}
                className="mt-5 rounded-lg bg-gradient-to-r from-purple-600 to-purple-800 px-8 py-3 text-[15px] font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                Close
              </button>
            </div>
          ) : (
            <>
              <canvas
                ref={canvasRef}
                className="flex-1 w-full rounded-xl bg-stone-50 cursor-grab active:cursor-grabbing min-h-[400px]"
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
              />

              {/* Controls */}
              <div className="flex flex-col gap-4 border-t border-stone-200 pt-5">
                <p className="flex items-center justify-center gap-2 text-sm text-stone-600">
                  <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24" className="opacity-50">
                    <path d="M9 11H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2zm2-7h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11z"/>
                  </svg>
                  Drag left or right to rotate • Angle: {Math.round(currentAngle)}°
                </p>
                <div className="flex flex-wrap justify-center gap-2.5">
                  <button 
                    onClick={() => setCurrentAngle(0)}
                    className="rounded-lg border-2 border-purple-600 bg-white px-5 py-2.5 text-sm font-semibold text-purple-600 transition hover:bg-purple-600 hover:text-white"
                  >
                    Front
                  </button>
                  <button 
                    onClick={() => setCurrentAngle(90)}
                    className="rounded-lg border-2 border-purple-600 bg-white px-5 py-2.5 text-sm font-semibold text-purple-600 transition hover:bg-purple-600 hover:text-white"
                  >
                    Side
                  </button>
                  <button 
                    onClick={() => setCurrentAngle(180)}
                    className="rounded-lg border-2 border-purple-600 bg-white px-5 py-2.5 text-sm font-semibold text-purple-600 transition hover:bg-purple-600 hover:text-white"
                  >
                    Back
                  </button>
                  <button 
                    onClick={() => setCurrentAngle(270)}
                    className="rounded-lg border-2 border-purple-600 bg-white px-5 py-2.5 text-sm font-semibold text-purple-600 transition hover:bg-purple-600 hover:text-white"
                  >
                    Other Side
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// Helper function to generate image URLs from product data
function generateImageUrls(product) {
  // If product has 360 images array
  if (product.images360 && Array.isArray(product.images360)) {
    return product.images360;
  }

  // Fallback: generate URLs based on SKU pattern
  const baseUrl = `/products/${product.sku}/3d`;
  const angles = 36; // 36 images for 360° view
  
  return Array.from({ length: angles }, (_, i) => {
    const angle = String(i * 10).padStart(3, '0');
    return `${baseUrl}/angle-${angle}.png`;
  });
}
