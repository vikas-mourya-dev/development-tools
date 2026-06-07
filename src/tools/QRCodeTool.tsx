import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { Download, RefreshCw } from 'lucide-react';
import { CopyButton } from '../components/CopyButton';
import toast from 'react-hot-toast';

export function QRCodeTool() {
  const [text, setText] = useState('https://example.com');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [size, setSize] = useState(256);
  const [errorLevel, setErrorLevel] = useState<'L' | 'M' | 'Q' | 'H'>('M');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!text.trim()) { setQrDataUrl(''); return; }
    QRCode.toDataURL(text, {
      width: size,
      margin: 2,
      errorCorrectionLevel: errorLevel,
      color: { dark: '#0f172a', light: '#ffffff' },
    }).then(setQrDataUrl).catch(() => setQrDataUrl(''));
  }, [text, size, errorLevel]);

  const download = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = 'qrcode.png';
    a.click();
    toast.success('QR code downloaded!');
  };

  return (
    <div className="tool-page">
      <div className="mb-8">
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-1">QR Code Generator</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm">Generate QR codes from any text or URL</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Controls */}
        <div className="space-y-5">
          <div className="section-card space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Text or URL</label>
              <textarea
                className="textarea-field h-32"
                placeholder="Enter text or URL..."
                value={text}
                onChange={e => setText(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Size: {size}px</label>
              <input
                type="range" min={128} max={512} step={32}
                value={size} onChange={e => setSize(+e.target.value)}
                className="w-full accent-brand-500"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Error Correction</label>
              <div className="grid grid-cols-4 gap-2">
                {(['L', 'M', 'Q', 'H'] as const).map(level => (
                  <button
                    key={level}
                    onClick={() => setErrorLevel(level)}
                    className={`py-2 rounded-xl text-sm font-semibold transition-all ${errorLevel === level ? 'bg-brand-500 text-white' : 'btn-secondary'}`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <CopyButton text={text} label="Text" variant="secondary" className="flex-1 justify-center" />
            <button onClick={download} disabled={!qrDataUrl} className="btn-primary flex items-center gap-2 flex-1 justify-center">
              <Download size={14} /> Download PNG
            </button>
          </div>
        </div>

        {/* Preview */}
        <div className="section-card flex flex-col items-center justify-center min-h-[320px]">
          {qrDataUrl ? (
            <>
              <img src={qrDataUrl} alt="QR Code" className="rounded-2xl shadow-xl max-w-full" style={{ width: Math.min(size, 280) }} />
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-4 text-center max-w-[200px] truncate">{text}</p>
            </>
          ) : (
            <div className="text-center text-slate-300 dark:text-slate-600">
              <div className="text-6xl mb-3">⬛</div>
              <p className="text-sm">Enter text to generate QR</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
