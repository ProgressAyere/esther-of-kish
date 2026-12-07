'use client';

import { useRef, useEffect, useState } from 'react';
import { Check, Lightbulb } from 'lucide-react';

export function ARTryOn({ product, onClose }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [isTracking, setIsTracking] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [productImage, setProductImage] = useState(null);
  const streamRef = useRef(null);

  useEffect(() => {
    // Check if AR image exists
    if (!product.imageAR && !product.arImage) {
      setProductImage(null);
      return;
    }

    // Load product AR image
    const img = new Image();
    img.onload = () => setProductImage(img);
    img.onerror = () => {
      console.warn('AR image not found:', product.imageAR || product.arImage);
      setProductImage(null);
    };
    img.src = product.imageAR || product.arImage || `/products/${product.sku}/ar/${product.sku}-ar.png`;

    // Start camera
    startCamera();

    return () => {
      stopCamera();
    };
  }, [product]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 1280, height: 720 }
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        
        videoRef.current.onloadedmetadata = () => {
          videoRef.current.play();
          setTimeout(() => setIsTracking(true), 1000);
        };
      }
    } catch (err) {
      console.error('Camera access error:', err);
      setCameraError('Unable to access camera. Please grant camera permissions.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
  };

  useEffect(() => {
    if (!isTracking || !canvasRef.current || !videoRef.current || !productImage) return;

    const canvas = canvasRef.current;
    const video = videoRef.current;
    const ctx = canvas.getContext('2d');

    // Set canvas size to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const drawFrame = () => {
      // Draw video frame
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Overlay product (simplified positioning - in production use face detection library)
      const productWidth = canvas.width * 0.3;
      const productHeight = productImage.height * (productWidth / productImage.width);
      const x = (canvas.width - productWidth) / 2;
      const y = canvas.height * 0.35; // Position around neck area

      ctx.drawImage(productImage, x, y, productWidth, productHeight);

      requestAnimationFrame(drawFrame);
    };

    drawFrame();
  }, [isTracking, productImage]);

  const capturePhoto = () => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const dataURL = canvas.toDataURL('image/png');
    
    // Create download link
    const link = document.createElement('a');
    link.download = `${product.name}-try-on.png`;
    link.href = dataURL;
    link.click();

    // Show notification
    alert('Photo captured! Check your downloads.');
  };

  return (
    <div className="fixed inset-0 z-[130] flex items-center justify-center p-0 md:p-6" role="presentation">
      <div className="absolute inset-0 bg-black/95" onClick={onClose} />
      
      <div
        role="dialog"
        aria-modal="true"
        aria-label="AR Try-On"
        className="relative z-10 flex h-[100vh] w-full max-w-[800px] flex-col overflow-hidden bg-stone-900 shadow-2xl md:h-[90vh] md:rounded-xl"
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-20 grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white shadow transition hover:bg-white/20"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.8" fill="none">
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
          </svg>
        </button>

        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-700 px-7 py-5 flex-shrink-0">
          <h2 className="text-[1.375rem] font-semibold text-white">AR Try-On</h2>
        </div>

        {/* Body */}
        <div className="relative flex flex-1 flex-col">
          {cameraError ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-5 px-10 py-10 text-white">
              <svg width="60" height="60" fill="currentColor" viewBox="0 0 24 24" className="text-red-500">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
              </svg>
              <p className="text-center">{cameraError}</p>
              <button 
                onClick={startCamera}
                className="mt-3 rounded-lg bg-gradient-to-r from-purple-600 to-purple-800 px-8 py-3 text-[15px] font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                Try Again
              </button>
            </div>
          ) : (
            <div className="relative flex-1 overflow-hidden bg-black">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="hidden"
              />
              <canvas ref={canvasRef} className="h-full w-full object-cover" />

              {!isTracking && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 bg-black/70 text-white">
                  <div className="h-12 w-12 animate-spin rounded-full border-4 border-white/30 border-t-purple-600" />
                  <p>Initializing camera...</p>
                </div>
              )}

              {isTracking && (
                <div className="absolute left-1/2 top-5 -translate-x-1/2 flex items-center gap-2 rounded-full bg-green-500/90 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md">
                  <Check size={16} /> Tracking Active
                </div>
              )}

              <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
                <div className="mx-auto mb-2.5 h-[250px] w-[200px] animate-pulse rounded-[100px_100px_80px_80px] border-3 border-dashed border-white/50 md:h-[250px] md:w-[200px]" />
                <p className="text-sm text-white drop-shadow-lg">Position your face in the guide</p>
              </div>

              {/* AR Controls */}
              <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-4 bg-gradient-to-t from-black/90 to-transparent px-7 py-7">
                <button 
                  onClick={capturePhoto} 
                  disabled={!isTracking}
                  className="flex flex-col items-center gap-2 font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <div className="flex h-[70px] w-[70px] items-center justify-center rounded-full border-4 border-white/50 transition hover:scale-110">
                    <div className="h-[50px] w-[50px] rounded-full bg-white" />
                  </div>
                  <span>Capture</span>
                </button>
                
                <p className="flex items-center justify-center gap-2 text-center text-sm text-white/80">
                  <Lightbulb size={16} /> Move around to see the product from different angles
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
