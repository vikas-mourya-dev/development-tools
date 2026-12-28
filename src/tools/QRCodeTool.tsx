import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { Download, QrCode } from 'lucide-react';
import toast from 'react-hot-toast';
import { CopyButton } from '../components/CopyButton';
import { ToolLayout } from '../components/ToolLayout';
import { Button } from '../components/ui/Button';
import { Select, Slider, Textarea } from '../components/ui/Field';
import { OutputPanel, Panel } from '../components/ui/Panel';

type ErrorLevel = 'L' | 'M' | 'Q' | 'H';
const ERROR_LEVELS: { value: ErrorLevel; label: string }[] = [
  { value: 'L', label: 'L: recovers 7% damage' },
  { value: 'M', label: 'M: recovers 15% damage' },
  { value: 'Q', label: 'Q: recovers 25% damage' },
  { value: 'H', label: 'H: recovers 30% damage' },
];

export function QRCodeTool() {
  const [text, setText] = useState('https://example.com');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [error, setError] = useState('');
  const [size, setSize] = useState(256);
  const [errorLevel, setErrorLevel] = useState<ErrorLevel>('M');

  useEffect(() => {
    setError('');
    if (!text.trim()) { setQrDataUrl(''); return; }
    let isCurrent = true;
    QRCode.toDataURL(text, {
      width: size,
      margin: 2,
      errorCorrectionLevel: errorLevel,
      color: { dark: '#0f172a', light: '#ffffff' },
    }).then(url => { if (isCurrent) setQrDataUrl(url); }).catch(() => {
      if (!isCurrent) return;
      setQrDataUrl('');
      setError('This text is too long for a QR code. Shorten it or pick a lower error correction level.');
    });
    return () => { isCurrent = false; };
  }, [text, size, errorLevel]);

  const download = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = 'qrcode.png';
    a.click();
    toast.success('QR code downloaded');
  };

  return (
    <ToolLayout id="qrcode">
      <div className="tool-grid">
        <Panel title="Content" actions={<CopyButton text={text} label="text" />}>
          <Textarea
            label="Text or URL"
            placeholder="https://example.com"
            value={text}
            error={error}
            onChange={e => setText(e.target.value)}
          />
          <Slider label="Size" valueText={`${size}px`} min={128} max={512} step={32} value={size} onChange={e => setSize(+e.target.value)} />
          <Select
            label="Error correction"
            hint="Higher levels still scan when part of the code is covered, but make it denser."
            value={errorLevel}
            onChange={e => setErrorLevel(e.target.value as ErrorLevel)}
          >
            {ERROR_LEVELS.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
          </Select>
        </Panel>

        <OutputPanel
          title="QR code"
          actions={<Button variant="primary" size="sm" onClick={download} disabled={!qrDataUrl}><Download size={16} aria-hidden /> Download PNG</Button>}
          empty={!qrDataUrl && { icon: QrCode, title: error ? 'No code to show' : 'Enter text to make a QR code' }}
        >
          <div className="flex-1 grid place-items-center min-h-[20rem]">
            {qrDataUrl && <img src={qrDataUrl} alt={`QR code for ${text}`} className="rounded-md max-w-full" style={{ width: Math.min(size, 360) }} />}
          </div>
        </OutputPanel>
      </div>
    </ToolLayout>
  );
}
