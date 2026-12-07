'use client';

import { useState } from 'react';
import { Plus, Eye, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

export function ProductImageUploader() {
  const [productSKU, setProductSKU] = useState('');
  const [productCategory, setProductCategory] = useState('necklace');
  const [images3D, setImages3D] = useState([]);
  const [imageAR, setImageAR] = useState(null);
  const [uploadStatus, setUploadStatus] = useState(null);

  const handle3DUpload = (e) => {
    const files = Array.from(e.target.files);
    
    // Sort by filename to maintain angle order
    files.sort((a, b) => a.name.localeCompare(b.name));

    // Preview files
    const previews = files.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      name: file.name
    }));

    setImages3D(previews);
  };

  const handleARUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageAR({
        file,
        preview: URL.createObjectURL(file),
        name: file.name
      });
    }
  };

  const validateAndUpload = async () => {
    if (!productSKU) {
      alert('Please enter a product SKU');
      return;
    }

    setUploadStatus('validating');

    // Validation checks
    const validation = {
      sku: productSKU,
      category: productCategory,
      images3D: {
        count: images3D.length,
        required: 24,
        status: images3D.length >= 24 ? 'pass' : 'fail',
        message: images3D.length >= 24 
          ? `${images3D.length} images uploaded (minimum 24 required)`
          : `Only ${images3D.length} images. Need at least 24 for smooth 3D rotation.`
      },
      imageAR: null
    };

    if (productCategory === 'necklace') {
      validation.imageAR = {
        uploaded: !!imageAR,
        status: imageAR ? 'pass' : 'warn',
        message: imageAR 
          ? 'AR image uploaded'
          : 'AR image not uploaded. AR try-on will not be available.'
      };
    }

    // Check image quality (simplified - in production, use proper validation)
    const qualityChecks = await Promise.all(
      images3D.map(img => checkImageQuality(img.file))
    );

    const allPass = qualityChecks.every(check => check.pass);

    if (!allPass) {
      setUploadStatus({
        success: false,
        message: 'Some images failed quality checks. Please review and re-upload.',
        validation,
        qualityChecks
      });
      return;
    }

    // Simulate upload
    setTimeout(() => {
      setUploadStatus({
        success: true,
        message: 'All images validated and uploaded successfully!',
        validation
      });
    }, 2000);
  };

  return (
    <div className="uploader-container">
      <div className="upload-section">
        <h2>Product Information</h2>
        
        <div className="form-group">
          <label>Product SKU *</label>
          <input
            type="text"
            value={productSKU}
            onChange={(e) => setProductSKU(e.target.value)}
            placeholder="e.g., EOK-NK-M-002"
            className="input-field"
          />
        </div>

        <div className="form-group">
          <label>Product Category *</label>
          <select
            value={productCategory}
            onChange={(e) => setProductCategory(e.target.value)}
            className="input-field"
          >
            <option value="necklace">Necklace (3D + AR)</option>
            <option value="bracelet">Bracelet (3D only)</option>
            <option value="earring">Earring (3D only)</option>
          </select>
        </div>
      </div>

      <div className="upload-section">
        <h2>3D Images (360° View)</h2>
        <div className="info-box">
          <strong>Requirements:</strong>
          <ul>
            <li>Minimum 24 images (recommended: 36 images)</li>
            <li>Images must be in sequential order (angle-000.png to angle-350.png)</li>
            <li>Resolution: 2000x2000px minimum</li>
            <li>Format: PNG or JPG</li>
            <li>White or transparent background</li>
          </ul>
        </div>

        <div className="upload-zone">
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handle3DUpload}
            id="3d-upload"
            className="file-input"
          />
          <label htmlFor="3d-upload" className="upload-label">
            <Plus size={48} />
            <p>Click to upload 3D images</p>
            <span>or drag and drop multiple files</span>
          </label>
        </div>

        {images3D.length > 0 && (
          <div className="preview-grid">
            <h3>Uploaded: {images3D.length} images</h3>
            <div className="preview-list">
              {images3D.map((img, idx) => (
                <div key={idx} className="preview-item">
                  <img src={img.preview} alt={img.name} />
                  <span>{img.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {productCategory === 'necklace' && (
        <div className="upload-section">
          <h2>AR Try-On Image</h2>
          <div className="info-box">
            <strong>Requirements:</strong>
            <ul>
              <li>Transparent background (PNG required)</li>
              <li>Product centered and hanging naturally</li>
              <li>Resolution: 2048x2048px minimum</li>
              <li>Clean edges, no halos</li>
            </ul>
          </div>

          <div className="upload-zone">
            <input
              type="file"
              accept="image/png"
              onChange={handleARUpload}
              id="ar-upload"
              className="file-input"
            />
            <label htmlFor="ar-upload" className="upload-label">
              <Eye size={48} />
              <p>Click to upload AR image</p>
              <span>PNG with transparency required</span>
            </label>
          </div>

          {imageAR && (
            <div className="preview-single">
              <img src={imageAR.preview} alt={imageAR.name} />
              <p>{imageAR.name}</p>
            </div>
          )}
        </div>
      )}

      <div className="upload-section">
        <button
          onClick={validateAndUpload}
          className="submit-btn"
          disabled={!productSKU || images3D.length === 0}
        >
          {uploadStatus === 'validating' ? (
            <>
              <div className="spinner-small" />
              Validating & Uploading...
            </>
          ) : (
            'Validate & Upload'
          )}
        </button>

        {uploadStatus && uploadStatus.success !== undefined && (
          <div className={`result-box ${uploadStatus.success ? 'success' : 'error'}`}>
            <h3>
              {uploadStatus.success ? (
                <><CheckCircle className="inline-block" size={20} /> Success!</>
              ) : (
                <><XCircle className="inline-block" size={20} /> Validation Failed</>
              )}
            </h3>
            <p>{uploadStatus.message}</p>
            
            {uploadStatus.validation && (
              <div className="validation-details">
                <h4>Validation Report:</h4>
                <ul>
                  <li className={uploadStatus.validation.images3D.status}>
                    {uploadStatus.validation.images3D.status === 'pass' ? (
                      <CheckCircle className="inline-block" size={14} />
                    ) : (
                      <XCircle className="inline-block" size={14} />
                    )}{' '}
                    {uploadStatus.validation.images3D.message}
                  </li>
                  {uploadStatus.validation.imageAR && (
                    <li className={uploadStatus.validation.imageAR.status}>
                      {uploadStatus.validation.imageAR.status === 'pass' ? (
                        <CheckCircle className="inline-block" size={14} />
                      ) : uploadStatus.validation.imageAR.status === 'warn' ? (
                        <AlertTriangle className="inline-block" size={14} />
                      ) : (
                        <XCircle className="inline-block" size={14} />
                      )}{' '}
                      {uploadStatus.validation.imageAR.message}
                    </li>
                  )}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      <style jsx>{`
        .uploader-container {
          display: flex;
          flex-direction: column;
          gap: 30px;
        }

        .upload-section {
          background: white;
          padding: 30px;
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .upload-section h2 {
          font-size: 20px;
          margin-bottom: 20px;
          color: #1a1a1a;
        }

        .form-group {
          margin-bottom: 20px;
        }

        .form-group label {
          display: block;
          margin-bottom: 8px;
          font-weight: 600;
          color: #333;
        }

        .input-field {
          width: 100%;
          padding: 12px 16px;
          border: 2px solid #e0e0e0;
          border-radius: 8px;
          font-size: 15px;
          transition: border-color 0.2s ease;
        }

        .input-field:focus {
          outline: none;
          border-color: #667eea;
        }

        .info-box {
          background: #f0f7ff;
          border: 1px solid #b3d9ff;
          border-radius: 8px;
          padding: 15px;
          margin-bottom: 20px;
        }

        .info-box strong {
          color: #0066cc;
          display: block;
          margin-bottom: 10px;
        }

        .info-box ul {
          margin: 0;
          padding-left: 20px;
          color: #333;
        }

        .info-box li {
          margin: 5px 0;
          font-size: 14px;
        }

        .upload-zone {
          position: relative;
          margin-bottom: 20px;
        }

        .file-input {
          display: none;
        }

        .upload-label {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 60px 40px;
          border: 3px dashed #d0d0d0;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.3s ease;
          background: #fafafa;
        }

        .upload-label:hover {
          border-color: #667eea;
          background: #f9f9ff;
        }

        .upload-label svg {
          color: #667eea;
          margin-bottom: 15px;
        }

        .upload-label p {
          font-size: 16px;
          font-weight: 600;
          color: #333;
          margin-bottom: 5px;
        }

        .upload-label span {
          font-size: 14px;
          color: #666;
        }

        .preview-grid h3 {
          font-size: 16px;
          margin-bottom: 15px;
          color: #333;
        }

        .preview-list {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
          gap: 15px;
          max-height: 300px;
          overflow-y: auto;
          padding: 10px;
          background: #f9f9f9;
          border-radius: 8px;
        }

        .preview-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 5px;
        }

        .preview-item img {
          width: 100%;
          aspect-ratio: 1;
          object-fit: cover;
          border-radius: 6px;
          border: 2px solid #e0e0e0;
        }

        .preview-item span {
          font-size: 11px;
          color: #666;
          text-align: center;
          word-break: break-all;
        }

        .preview-single {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          padding: 20px;
          background: #f9f9f9;
          border-radius: 8px;
        }

        .preview-single img {
          max-width: 300px;
          max-height: 300px;
          border-radius: 8px;
          border: 2px solid #e0e0e0;
        }

        .submit-btn {
          width: 100%;
          padding: 16px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border: none;
          color: white;
          border-radius: 10px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
        }

        .submit-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 25px rgba(102, 126, 234, 0.4);
        }

        .submit-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .spinner-small {
          width: 20px;
          height: 20px;
          border: 3px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .result-box {
          margin-top: 20px;
          padding: 20px;
          border-radius: 10px;
          border: 2px solid;
        }

        .result-box.success {
          background: #e8f5e9;
          border-color: #4caf50;
        }

        .result-box.error {
          background: #ffebee;
          border-color: #f44336;
        }

        .result-box h3 {
          font-size: 18px;
          margin-bottom: 10px;
        }

        .result-box.success h3 {
          color: #2e7d32;
        }

        .result-box.error h3 {
          color: #c62828;
        }

        .validation-details {
          margin-top: 15px;
          padding-top: 15px;
          border-top: 1px solid rgba(0, 0, 0, 0.1);
        }

        .validation-details h4 {
          font-size: 14px;
          margin-bottom: 10px;
          color: #333;
        }

        .validation-details ul {
          list-style: none;
          padding: 0;
        }

        .validation-details li {
          padding: 5px 0;
          font-size: 14px;
        }

        .validation-details li.pass {
          color: #2e7d32;
        }

        .validation-details li.fail {
          color: #c62828;
        }

        .validation-details li.warn {
          color: #f57c00;
        }

        @media (max-width: 768px) {
          .upload-section {
            padding: 20px;
          }

          .upload-label {
            padding: 40px 20px;
          }

          .preview-list {
            grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
          }
        }
      `}</style>
    </div>
  );
}

// Helper function to check image quality
async function checkImageQuality(file) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const checks = {
        name: file.name,
        resolution: img.width >= 2000 && img.height >= 2000,
        aspectRatio: Math.abs((img.width / img.height) - 1) < 0.1, // roughly square
        fileSize: file.size < 5 * 1024 * 1024, // under 5MB
        pass: true
      };

      checks.pass = checks.resolution && checks.aspectRatio && checks.fileSize;
      resolve(checks);
    };
    img.onerror = () => resolve({ name: file.name, pass: false });
    img.src = URL.createObjectURL(file);
  });
}
