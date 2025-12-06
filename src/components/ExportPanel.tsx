import React, { useState } from 'react';
import { CharacterProfile } from '../types';
import { generatePlainTextExport, copyToClipboard, generateFilename } from '../utils/exportUtils';
import ParchmentExport from './ParchmentExport';

interface ExportPanelProps {
  profile: CharacterProfile;
}

export const ExportPanel: React.FC<ExportPanelProps> = ({ profile }) => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'text' | 'image'>('text');

  const handleCopyText = async () => {
    const text = generatePlainTextExport(profile);
    const success = await copyToClipboard(text);

    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadText = () => {
    const text = generatePlainTextExport(profile);
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = generateFilename(profile, 'txt');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const plainText = generatePlainTextExport(profile);

  return (
    <div className="export-panel">
      <h3>Export</h3>

      <div className="export-tabs">
        <button
          className={`tab-button ${activeTab === 'text' ? 'active' : ''}`}
          onClick={() => setActiveTab('text')}
        >
          Plain Text
        </button>
        <button
          className={`tab-button ${activeTab === 'image' ? 'active' : ''}`}
          onClick={() => setActiveTab('image')}
        >
          Parchment Image
        </button>
      </div>

      {activeTab === 'text' ? (
        <div className="export-text-section">
          <div className="export-actions">
            <button onClick={handleCopyText} className="btn-primary">
              {copied ? 'Copied!' : 'Copy to Clipboard'}
            </button>
            <button onClick={handleDownloadText} className="btn-secondary">
              Download .txt
            </button>
          </div>

          <div className="text-preview">
            <pre>{plainText}</pre>
          </div>
        </div>
      ) : (
        <ParchmentExport profile={profile} />
      )}
    </div>
  );
};

export default ExportPanel;
