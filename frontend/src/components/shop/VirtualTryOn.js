'use client';

import { useState } from 'react';
import { Viewer3D } from './Viewer3D';
import { ARTryOn } from './ARTryOn';

export function VirtualTryOn({ product }) {
  const [activeMode, setActiveMode] = useState(null);

  const isNecklace = product.category?.toLowerCase().includes('necklace') || 
                     product.tags?.includes('neck') ||
                     product.category === 'necklaces';

  const handleARClick = () => {
    if (!isNecklace) {
      alert('AR try-on is currently available only for necklaces and items worn around the neck. Use 3D View to explore this product!');
      return;
    }
    setActiveMode('ar');
  };

  return (
    <div className="virtual-tryon-section">
      <div className="tryon-buttons">
        <button
          onClick={() => setActiveMode('3d')}
          className="tryon-btn btn-3d"
        >
          <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z"/>
          </svg>
          <span>View in 3D</span>
        </button>

        <button
          onClick={handleARClick}
          className={`tryon-btn btn-ar ${!isNecklace ? 'btn-disabled' : ''}`}
          disabled={!isNecklace}
        >
          <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
          </svg>
          <span>Try with AR</span>
        </button>
      </div>

      {activeMode === '3d' && (
        <Viewer3D
          product={product}
          onClose={() => setActiveMode(null)}
        />
      )}

      {activeMode === 'ar' && isNecklace && (
        <ARTryOn
          product={product}
          onClose={() => setActiveMode(null)}
        />
      )}

      <style jsx>{`
        .virtual-tryon-section {
          margin: 20px 0;
        }

        .tryon-buttons {
          display: flex;
          gap: 12px;
        }

        .tryon-btn {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 14px 20px;
          border: 2px solid #e0e0e0;
          background: white;
          border-radius: 10px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .tryon-btn:hover:not(.btn-disabled) {
          border-color: #667eea;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(102, 126, 234, 0.3);
        }

        .btn-disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .btn-disabled:hover {
          border-color: #e0e0e0;
          background: white;
          color: inherit;
          transform: none;
          box-shadow: none;
        }

        .tryon-btn svg {
          width: 20px;
          height: 20px;
        }

        @media (max-width: 768px) {
          .tryon-buttons {
            flex-direction: column;
          }

          .tryon-btn {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}
