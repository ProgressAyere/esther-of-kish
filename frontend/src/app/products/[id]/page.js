'use client';

import { useState } from 'react';
import { Check } from 'lucide-react';
import { VirtualTryOn } from '@/components/shop/VirtualTryOn';

// Sample product data - replace with your actual data fetching
const sampleProduct = {
  id: 'EOK-NK-M-002',
  sku: 'EOK-NK-M-002',
  name: "Tiger's Eye & Wood Bead Necklace",
  category: 'necklace',
  tags: ['neck', 'men', 'tiger-eye'],
  price: 16000,
  currency: '₦',
  description: "Warm gold-brown stone with a band of moving light. Tiger's eye is known for its chatoyancy, a silky band of light that seems to shift as you move.",
  images: [
    '/products/EOK-NK-M-002/main.jpg',
    '/products/EOK-NK-M-002/detail-1.jpg',
    '/products/EOK-NK-M-002/detail-2.jpg',
  ],
  images360: [
    // Array of 36 images for 360° view
    ...Array.from({ length: 36 }, (_, i) => 
      `/products/EOK-NK-M-002/3d/angle-${String(i * 10).padStart(3, '0')}.png`
    )
  ],
  imageAR: '/products/EOK-NK-M-002/ar/EOK-NK-M-002-ar.png',
  sizes: [
    { label: '20"', value: '20', cm: '51 cm' },
    { label: '22"', value: '22', cm: '56 cm' },
    { label: '24"', value: '24', cm: '61 cm' },
  ],
  colors: [
    { name: 'Golden Brown', value: 'golden', hex: '#d4a574' },
    { name: 'Red Stone', value: 'red', hex: '#8b4513' },
    { name: 'Blue Stone', value: 'blue', hex: '#4a7c8c' },
  ],
  inStock: true,
};

export default function ProductPage({ params }) {
  const [selectedSize, setSelectedSize] = useState(sampleProduct.sizes[0].value);
  const [selectedColor, setSelectedColor] = useState(sampleProduct.colors[0].value);
  const [currentImage, setCurrentImage] = useState(0);

  return (
    <div className="product-page">
      <div className="product-container">
        {/* Product Images */}
        <div className="product-images">
          <div className="main-image">
            <img 
              src={sampleProduct.images[currentImage]} 
              alt={sampleProduct.name}
              onError={(e) => {
                e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="600" height="600"%3E%3Crect fill="%23f0f0f0" width="600" height="600"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" fill="%23999" font-size="24"%3EProduct Image%3C/text%3E%3C/svg%3E';
              }}
            />
          </div>
          <div className="thumbnail-list">
            {sampleProduct.images.map((img, idx) => (
              <div
                key={idx}
                className={`thumbnail ${currentImage === idx ? 'active' : ''}`}
                onClick={() => setCurrentImage(idx)}
              >
                <img src={img} alt={`View ${idx + 1}`} />
              </div>
            ))}
          </div>
        </div>

        {/* Product Details */}
        <div className="product-details">
          <div className="product-header">
            <div className="breadcrumbs">
              <span>MEN</span>
              <span>•</span>
              <span>NECKLACES</span>
            </div>
            <h1>{sampleProduct.name}</h1>
            <p className="sku">SKU: {sampleProduct.sku}</p>
          </div>

          <div className="product-price">
            <span className="price">
              {sampleProduct.currency}{sampleProduct.price.toLocaleString()}
            </span>
          </div>

          <div className="product-description">
            <p>{sampleProduct.description}</p>
          </div>

          {/* Color Selection */}
          <div className="product-option">
            <label>Colour: <strong>{sampleProduct.colors.find(c => c.value === selectedColor)?.name}</strong></label>
            <div className="color-options">
              {sampleProduct.colors.map((color) => (
                <button
                  key={color.value}
                  className={`color-option ${selectedColor === color.value ? 'selected' : ''}`}
                  onClick={() => setSelectedColor(color.value)}
                  style={{ backgroundColor: color.hex }}
                  title={color.name}
                >
                  {selectedColor === color.value && <Check size={16} strokeWidth={3} />}
                </button>
              ))}
            </div>
          </div>

          {/* Size Selection */}
          <div className="product-option">
            <div className="option-header">
              <label>Length: <strong>Select</strong></label>
              <a href="#" className="size-guide">Size guide</a>
            </div>
            <div className="size-options">
              {sampleProduct.sizes.map((size) => (
                <button
                  key={size.value}
                  className={`size-option ${selectedSize === size.value ? 'selected' : ''}`}
                  onClick={() => setSelectedSize(size.value)}
                >
                  <span className="size-label">{size.label}</span>
                  <span className="size-cm">{size.cm}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Virtual Try-On Component */}
          <VirtualTryOn product={sampleProduct} />

          {/* Add to Cart */}
          <div className="product-actions">
            <button className="add-to-cart-btn">
              ADD TO CART
            </button>
            <button className="wishlist-btn">
              <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </button>
          </div>

          {/* Product Info */}
          <div className="product-info">
            <details>
              <summary>About this piece</summary>
              <div className="info-content">
                <p>{sampleProduct.description}</p>
                <p>Here it is paired with natural wooden bead spacers for a warm, earthy necklace that works with linen, denim and cotton.</p>
              </div>
            </details>
          </div>
        </div>
      </div>

      <style jsx>{`
        .product-page {
          min-height: 100vh;
          background: #fff;
          padding: 40px 20px;
        }

        .product-container {
          max-width: 1200px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 60px;
        }

        .product-images {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .main-image {
          width: 100%;
          aspect-ratio: 1;
          background: #f9f9f9;
          border-radius: 12px;
          overflow: hidden;
        }

        .main-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .thumbnail-list {
          display: flex;
          gap: 10px;
        }

        .thumbnail {
          width: 80px;
          height: 80px;
          border-radius: 8px;
          overflow: hidden;
          cursor: pointer;
          border: 2px solid transparent;
          transition: all 0.2s ease;
        }

        .thumbnail:hover {
          border-color: #667eea;
        }

        .thumbnail.active {
          border-color: #667eea;
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
        }

        .thumbnail img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .product-details {
          display: flex;
          flex-direction: column;
          gap: 25px;
        }

        .product-header {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .breadcrumbs {
          display: flex;
          gap: 10px;
          font-size: 12px;
          color: #666;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .product-header h1 {
          font-size: 32px;
          font-weight: 600;
          color: #1a1a1a;
          line-height: 1.2;
        }

        .sku {
          font-size: 14px;
          color: #999;
        }

        .product-price {
          padding: 15px 0;
          border-top: 1px solid #e0e0e0;
          border-bottom: 1px solid #e0e0e0;
        }

        .price {
          font-size: 28px;
          font-weight: 600;
          color: #1a1a1a;
        }

        .product-description {
          color: #666;
          line-height: 1.6;
        }

        .product-option {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .option-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .product-option label {
          font-size: 15px;
          color: #333;
        }

        .size-guide {
          font-size: 14px;
          color: #667eea;
          text-decoration: underline;
        }

        .color-options {
          display: flex;
          gap: 10px;
        }

        .color-option {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: 2px solid #e0e0e0;
          cursor: pointer;
          transition: all 0.2s ease;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: bold;
        }

        .color-option:hover {
          transform: scale(1.1);
        }

        .color-option.selected {
          border-color: #667eea;
          box-shadow: 0 0 0 2px white, 0 0 0 4px #667eea;
        }

        .size-options {
          display: flex;
          gap: 10px;
        }

        .size-option {
          flex: 1;
          padding: 15px;
          border: 2px solid #e0e0e0;
          background: white;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 5px;
        }

        .size-option:hover {
          border-color: #667eea;
        }

        .size-option.selected {
          border-color: #667eea;
          background: #f9f9ff;
        }

        .size-label {
          font-weight: 600;
          font-size: 16px;
        }

        .size-cm {
          font-size: 12px;
          color: #666;
        }

        .product-actions {
          display: flex;
          gap: 12px;
          margin-top: 10px;
        }

        .add-to-cart-btn {
          flex: 1;
          padding: 18px 32px;
          background: #000;
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .add-to-cart-btn:hover {
          background: #333;
        }

        .wishlist-btn {
          width: 56px;
          height: 56px;
          background: white;
          border: 2px solid #e0e0e0;
          border-radius: 8px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
        }

        .wishlist-btn:hover {
          border-color: #667eea;
          color: #667eea;
        }

        .product-info {
          margin-top: 20px;
        }

        details {
          border-top: 1px solid #e0e0e0;
          padding: 20px 0;
        }

        summary {
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          list-style: none;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        summary::-webkit-details-marker {
          display: none;
        }

        summary::after {
          content: '+';
          font-size: 24px;
        }

        details[open] summary::after {
          content: '−';
        }

        .info-content {
          padding-top: 15px;
          color: #666;
          line-height: 1.6;
        }

        .info-content p {
          margin-bottom: 10px;
        }

        @media (max-width: 968px) {
          .product-container {
            grid-template-columns: 1fr;
            gap: 30px;
          }

          .product-header h1 {
            font-size: 24px;
          }

          .size-options {
            flex-direction: column;
          }

          .size-option {
            flex-direction: row;
            justify-content: space-between;
          }
        }
      `}</style>
    </div>
  );
}
