'use client';

import { useState } from 'react';
import { Palette, Upload, CheckCircle } from 'lucide-react';
import { ProductImageUploader } from '@/components/admin/ProductImageUploader';
import { ImageQualityValidator } from '@/components/admin/ImageQualityValidator';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('upload');

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h1><Palette className="inline-block" size={32} /> Product Image Manager</h1>
        <p>Upload and validate product images for 3D and AR features</p>
      </div>

      <div className="admin-tabs">
        <button
          className={`tab ${activeTab === 'upload' ? 'active' : ''}`}
          onClick={() => setActiveTab('upload')}
        >
          <Upload size={18} /> Upload Images
        </button>
        <button
          className={`tab ${activeTab === 'validate' ? 'active' : ''}`}
          onClick={() => setActiveTab('validate')}
        >
          <CheckCircle size={18} /> Validate Quality
        </button>
      </div>

      <div className="admin-content">
        {activeTab === 'upload' && <ProductImageUploader />}
        {activeTab === 'validate' && <ImageQualityValidator />}
      </div>

      <style jsx>{`
        .admin-dashboard {
          min-height: 100vh;
          background: #f5f7fa;
          padding: 100px 20px 40px;
        }

        .admin-header {
          max-width: 1200px;
          margin: 0 auto 40px;
        }

        .admin-header h1 {
          font-size: 32px;
          margin-bottom: 10px;
          color: #1a1a1a;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .admin-header p {
          font-size: 16px;
          color: #666;
        }

        .admin-tabs {
          max-width: 1200px;
          margin: 0 auto 30px;
          display: flex;
          gap: 10px;
          border-bottom: 2px solid #e0e0e0;
        }

        .tab {
          padding: 15px 30px;
          background: none;
          border: none;
          border-bottom: 3px solid transparent;
          font-size: 16px;
          font-weight: 600;
          color: #666;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .tab:hover {
          color: #667eea;
        }

        .tab.active {
          color: #667eea;
          border-bottom-color: #667eea;
        }

        .admin-content {
          max-width: 1200px;
          margin: 0 auto;
        }

        @media (max-width: 768px) {
          .admin-dashboard {
            padding: 80px 10px 20px;
          }

          .admin-header h1 {
            font-size: 24px;
          }

          .admin-tabs {
            overflow-x: auto;
          }

          .tab {
            padding: 12px 20px;
            font-size: 14px;
          }
        }
      `}</style>
    </div>
  );
}
