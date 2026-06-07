import React, { useState, useEffect, useRef } from 'react';
import JsBarcode from 'jsbarcode';
import { Download } from 'lucide-react';
import { CopyButton } from '../components/CopyButton';
import toast from 'react-hot-toast';

export function BarcodeTool() {
  const [text, setText] = useState('1234567890');
  const [error, setError] = useState('');
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!text.trim() || !svgRef.current) return;
    try {
      JsBarcode(svgRef.current, text, {
        format: 'CODE128',
        width: 2,
        height: 80,
        displayValue: true,
        fontOptions: 'bold',
        fontSize: 14,
        margin: 16,
        background: 'transparent',
        lineColor: document.documentElement.classList.contains('dark') ? '#f1f5f9' : '#0f172a',
      });
      setError('');
    } catch (e: any) {
      setError(e.message || 'Invalid barcode input');
    }
  }, [text]);

  const download = () => {
    if (!svgRef.current) return;
    const svg = svgRef.current;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const canvas = document.createElement('canvas');
    canvas.width = svg.width.baseVal.value || 400;
    canvas.height = svg.height.baseVal.value || 150;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 0, 0);
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = 'barcode.png';
      a.click();
      toast.success('Barcode downloaded!');
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(source);
  };

  return (
    <div className="tool-page">
      <div className="mb-8">
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-1">Barcode Generator</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm">Generate CODE128 barcodes from any text</p>
      </div>

      <div className="space-y-5">
        <div className="section-card">
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Barcode Content</label>
          <input
            type="text"
            className="input-field"
            placeholder="Enter text or numbers..."
            value={text}
            onChange={e => setText(e.target.value)}
          />
          {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
        </div>

        <div className="section-card flex flex-col items-center justify-center min-h-[200px]">
          {!error && text ? (
            <svg ref={svgRef} className="max-w-full" />
          ) : error ? (
            <div className="text-center text-red-400">
              <p className="text-3xl mb-2">⚠️</p>
              <p className="text-sm">{error}</p>
            </div>
          ) : (
            <div className="text-center text-slate-300 dark:text-slate-600">
              <p className="text-sm">Enter text above to generate barcode</p>
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <CopyButton text={text} label="Text" variant="secondary" className="flex-1 justify-center" />
          <button onClick={download} disabled={!!error || !text} className="btn-primary flex items-center gap-2 flex-1 justify-center">
            <Download size={14} /> Download PNG
          </button>
        </div>
      </div>
    </div>
  );
}
