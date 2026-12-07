'use client';

import { useState } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Lightbulb } from 'lucide-react';

export function ImageQualityValidator() {
  const [files, setFiles] = useState([]);
  const [validationResults, setValidationResults] = useState([]);
  const [isValidating, setIsValidating] = useState(false);

  const handleFileUpload = (e) => {
    const uploadedFiles = Array.from(e.target.files);
    setFiles(uploadedFiles);
    setValidationResults([]);
  };

  const validateImages = async () => {
    if (files.length === 0) return;

    setIsValidating(true);
    const results = [];

    for (const file of files) {
      const result = await validateSingleImage(file);
      results.push(result);
    }

    setValidationResults(results);
    setIsValidating(false);
  };

  const getOverallScore = () => {
    if (validationResults.length === 0) return null;

    const passedCount = validationResults.filter(r => r.overallPass).length;
    const percentage = (passedCount / validationResults.length) * 100;

    return {
      passed: passedCount,
      total: validationResults.length,
      percentage: Math.round(percentage)
    };
  };

  const score = getOverallScore();

  return (
    <div className="validator-container">
      <div className="validator-section">
        <h2>Image Quality Validator</h2>
        <p className="description">
          Upload images to check if they meet the requirements for 3D simulation and AR try-on
        </p>

        <div className="upload-zone">
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleFileUpload}
            id="validator-upload"
            className="file-input"
          />
          <label htmlFor="validator-upload" className="upload-label">
            <CheckCircle size={48} />
            <p>Upload images to validate</p>
            <span>{files.length > 0 ? `${files.length} files selected` : 'Click or drag files here'}</span>
          </label>
        </div>

        {files.length > 0 && (
          <button
            onClick={validateImages}
            className="validate-btn"
            disabled={isValidating}
          >
            {isValidating ? (
              <>
                <div className="spinner-small" />
                Validating {validationResults.length} / {files.length}...
              </>
            ) : (
              `Validate ${files.length} Images`
            )}
          </button>
        )}
      </div>

      {score && (
        <div className="score-section">
          <div className={`score-card ${score.percentage >= 80 ? 'good' : score.percentage >= 50 ? 'warning' : 'poor'}`}>
            <div className="score-circle">
              <svg viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" className="bg-circle" />
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  className="progress-circle"
                  style={{
                    strokeDasharray: `${score.percentage * 2.83} 283`,
                  }}
                />
              </svg>
              <div className="score-number">{score.percentage}%</div>
            </div>
            <div className="score-info">
              <h3>Quality Score</h3>
              <p>{score.passed} of {score.total} images passed</p>
            </div>
          </div>
        </div>
      )}

      {validationResults.length > 0 && (
        <div className="results-section">
          <h3>Validation Results</h3>
          
          <div className="results-list">
            {validationResults.map((result, idx) => (
              <div key={idx} className={`result-item ${result.overallPass ? 'pass' : 'fail'}`}>
                <div className="result-header">
                  <div className="result-icon">
                    {result.overallPass ? <CheckCircle size={24} /> : <XCircle size={24} />}
                  </div>
                  <div className="result-info">
                    <h4>{result.fileName}</h4>
                    <p className="result-status">
                      {result.overallPass ? 'All checks passed' : 'Failed some checks'}
                    </p>
                  </div>
                  <div className="result-preview">
                    <img src={result.preview} alt={result.fileName} />
                  </div>
                </div>

                <div className="result-checks">
                  <div className={`check-item ${result.checks.resolution.pass ? 'pass' : 'fail'}`}>
                    <span className="check-icon">
                      {result.checks.resolution.pass ? <CheckCircle size={18} /> : <XCircle size={18} />}
                    </span>
                    <div>
                      <strong>Resolution</strong>
                      <p>{result.checks.resolution.message}</p>
                    </div>
                  </div>

                  <div className={`check-item ${result.checks.aspectRatio.pass ? 'pass' : 'fail'}`}>
                    <span className="check-icon">
                      {result.checks.aspectRatio.pass ? <CheckCircle size={18} /> : <XCircle size={18} />}
                    </span>
                    <div>
                      <strong>Aspect Ratio</strong>
                      <p>{result.checks.aspectRatio.message}</p>
                    </div>
                  </div>

                  <div className={`check-item ${result.checks.fileSize.pass ? 'pass' : 'fail'}`}>
                    <span className="check-icon">
                      {result.checks.fileSize.pass ? <CheckCircle size={18} /> : <XCircle size={18} />}
                    </span>
                    <div>
                      <strong>File Size</strong>
                      <p>{result.checks.fileSize.message}</p>
                    </div>
                  </div>

                  <div className={`check-item ${result.checks.format.pass ? 'pass' : 'fail'}`}>
                    <span className="check-icon">
                      {result.checks.format.pass ? <CheckCircle size={18} /> : <XCircle size={18} />}
                    </span>
                    <div>
                      <strong>Format</strong>
                      <p>{result.checks.format.message}</p>
                    </div>
                  </div>

                  {result.checks.transparency && (
                    <div className={`check-item ${result.checks.transparency.pass ? 'pass' : 'warn'}`}>
                      <span className="check-icon">
                        {result.checks.transparency.pass ? <CheckCircle size={18} /> : <AlertTriangle size={18} />}
                      </span>
                      <div>
                        <strong>Transparency (AR)</strong>
                        <p>{result.checks.transparency.message}</p>
                      </div>
                    </div>
                  )}
                </div>

                {!result.overallPass && (
                  <div className="result-suggestions">
                    <strong><Lightbulb className="inline-block" size={18} /> Suggestions:</strong>
                    <ul>
                      {result.suggestions.map((suggestion, i) => (
                        <li key={i}>{suggestion}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <style jsx>{`
        .validator-container {
          display: flex;
          flex-direction: column;
          gap: 30px;
        }

        .validator-section {
          background: white;
          padding: 30px;
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .validator-section h2 {
          font-size: 24px;
          margin-bottom: 10px;
          color: #1a1a1a;
        }

        .description {
          color: #666;
          margin-bottom: 25px;
        }

        .upload-zone {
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

        .validate-btn {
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

        .validate-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 25px rgba(102, 126, 234, 0.4);
        }

        .validate-btn:disabled {
          opacity: 0.7;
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

        .score-section {
          background: white;
          padding: 30px;
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .score-card {
          display: flex;
          align-items: center;
          gap: 30px;
          padding: 20px;
          border-radius: 10px;
        }

        .score-card.good {
          background: linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%);
        }

        .score-card.warning {
          background: linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%);
        }

        .score-card.poor {
          background: linear-gradient(135deg, #ffebee 0%, #ffcdd2 100%);
        }

        .score-circle {
          position: relative;
          width: 120px;
          height: 120px;
        }

        .score-circle svg {
          width: 100%;
          height: 100%;
          transform: rotate(-90deg);
        }

        .bg-circle {
          fill: none;
          stroke: rgba(0, 0, 0, 0.1);
          stroke-width: 8;
        }

        .progress-circle {
          fill: none;
          stroke: #4caf50;
          stroke-width: 8;
          stroke-linecap: round;
          transition: stroke-dasharray 0.5s ease;
        }

        .score-card.warning .progress-circle {
          stroke: #ff9800;
        }

        .score-card.poor .progress-circle {
          stroke: #f44336;
        }

        .score-number {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          font-size: 32px;
          font-weight: bold;
          color: #1a1a1a;
        }

        .score-info h3 {
          font-size: 24px;
          margin-bottom: 5px;
          color: #1a1a1a;
        }

        .score-info p {
          font-size: 16px;
          color: #666;
        }

        .results-section {
          background: white;
          padding: 30px;
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .results-section h3 {
          font-size: 20px;
          margin-bottom: 20px;
          color: #1a1a1a;
        }

        .results-list {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .result-item {
          border: 2px solid;
          border-radius: 10px;
          padding: 20px;
          transition: all 0.3s ease;
        }

        .result-item.pass {
          border-color: #4caf50;
          background: #f1f8f4;
        }

        .result-item.fail {
          border-color: #f44336;
          background: #fff5f5;
        }

        .result-header {
          display: flex;
          align-items: center;
          gap: 15px;
          margin-bottom: 15px;
        }

        .result-icon {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
          font-weight: bold;
          flex-shrink: 0;
        }

        .result-item.pass .result-icon {
          background: #4caf50;
          color: white;
        }

        .result-item.fail .result-icon {
          background: #f44336;
          color: white;
        }

        .result-info {
          flex: 1;
        }

        .result-info h4 {
          font-size: 16px;
          margin-bottom: 3px;
          color: #1a1a1a;
          word-break: break-all;
        }

        .result-status {
          font-size: 14px;
          color: #666;
          margin: 0;
        }

        .result-preview {
          width: 60px;
          height: 60px;
          border-radius: 8px;
          overflow: hidden;
          border: 2px solid #e0e0e0;
          flex-shrink: 0;
        }

        .result-preview img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .result-checks {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-bottom: 15px;
        }

        .check-item {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 10px;
          border-radius: 6px;
          background: white;
        }

        .check-item.pass {
          border-left: 3px solid #4caf50;
        }

        .check-item.fail {
          border-left: 3px solid #f44336;
        }

        .check-item.warn {
          border-left: 3px solid #ff9800;
        }

        .check-icon {
          font-weight: bold;
          font-size: 18px;
        }

        .check-item.pass .check-icon {
          color: #4caf50;
        }

        .check-item.fail .check-icon {
          color: #f44336;
        }

        .check-item.warn .check-icon {
          color: #ff9800;
        }

        .check-item strong {
          display: block;
          margin-bottom: 3px;
          font-size: 14px;
          color: #333;
        }

        .check-item p {
          font-size: 13px;
          color: #666;
          margin: 0;
        }

        .result-suggestions {
          background: #fff9e6;
          border: 1px solid #ffd700;
          border-radius: 6px;
          padding: 15px;
        }

        .result-suggestions strong {
          display: block;
          margin-bottom: 10px;
          color: #cc8800;
        }

        .result-suggestions ul {
          margin: 0;
          padding-left: 20px;
          color: #666;
        }

        .result-suggestions li {
          margin: 5px 0;
          font-size: 13px;
        }

        @media (max-width: 768px) {
          .validator-section,
          .score-section,
          .results-section {
            padding: 20px;
          }

          .score-card {
            flex-direction: column;
            text-align: center;
          }

          .result-header {
            flex-wrap: wrap;
          }

          .result-preview {
            width: 50px;
            height: 50px;
          }
        }
      `}</style>
    </div>
  );
}

// Validation logic
async function validateSingleImage(file) {
  return new Promise((resolve) => {
    const img = new Image();
    
    img.onload = () => {
      const checks = {
        resolution: {
          pass: img.width >= 2000 && img.height >= 2000,
          message: `${img.width}×${img.height}px ${img.width >= 2000 && img.height >= 2000 ? '(Good)' : '(Need 2000×2000 minimum)'}`
        },
        aspectRatio: {
          pass: Math.abs((img.width / img.height) - 1) < 0.15,
          message: `${(img.width / img.height).toFixed(2)}:1 ${Math.abs((img.width / img.height) - 1) < 0.15 ? '(Square - Good)' : '(Should be square)'}`
        },
        fileSize: {
          pass: file.size < 5 * 1024 * 1024 && file.size > 100 * 1024,
          message: `${(file.size / 1024 / 1024).toFixed(2)}MB ${file.size < 5 * 1024 * 1024 && file.size > 100 * 1024 ? '(Good size)' : '(100KB - 5MB recommended)'}`
        },
        format: {
          pass: file.type === 'image/png' || file.type === 'image/jpeg',
          message: `${file.type} ${file.type === 'image/png' || file.type === 'image/jpeg' ? '(Supported)' : '(Use PNG or JPEG)'}`
        }
      };

      // Check for transparency (PNG only)
      if (file.type === 'image/png') {
        checks.transparency = {
          pass: true, // Simplified - in production, check actual alpha channel
          message: 'PNG format supports transparency (Good for AR)'
        };
      }

      const overallPass = Object.values(checks).every(check => check.pass);

      const suggestions = [];
      if (!checks.resolution.pass) {
        suggestions.push('Increase image resolution to at least 2000×2000px');
      }
      if (!checks.aspectRatio.pass) {
        suggestions.push('Crop image to square aspect ratio (1:1)');
      }
      if (!checks.fileSize.pass) {
        if (file.size > 5 * 1024 * 1024) {
          suggestions.push('Compress image to reduce file size below 5MB');
        } else {
          suggestions.push('Image may be too low quality, increase resolution');
        }
      }
      if (!checks.format.pass) {
        suggestions.push('Convert image to PNG or JPEG format');
      }

      resolve({
        fileName: file.name,
        checks,
        overallPass,
        suggestions,
        preview: URL.createObjectURL(file)
      });
    };

    img.onerror = () => {
      resolve({
        fileName: file.name,
        checks: {
          resolution: { pass: false, message: 'Could not read image' },
          aspectRatio: { pass: false, message: 'Could not read image' },
          fileSize: { pass: false, message: 'Could not read image' },
          format: { pass: false, message: 'Invalid image file' }
        },
        overallPass: false,
        suggestions: ['File may be corrupted or not a valid image'],
        preview: null
      });
    };

    img.src = URL.createObjectURL(file);
  });
}
