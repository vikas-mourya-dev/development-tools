import React, { useState, useEffect, useRef } from 'react';
import JsBarcode from 'jsbarcode';
import { Barcode, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { CopyButton } from '../components/CopyButton';
import { ToolLayout } from '../components/ToolLayout';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Field';
import { OutputPanel, Panel } from '../components/ui/Panel';

export function BarcodeTool() {
  const [text, setText] = useState('1234567890');
  const [error, setError] = useState('');
  const svgRef = useRef<SVGSVGElement>(null);
  const isEmpty = !text.trim();

  useEffect(() => {
    if (isEmpty || !svgRef.current) { setError(''); return; }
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
        // Dark bars in both themes: scanners and the white PNG need them.
        lineColor: '#0f172a',
      });
      setError('');
    } catch (e: any) {
      setError(e.message || 'CODE128 only supports standard keyboard characters. Remove accents, emoji or other symbols.');
    }
  }, [text, isEmpty]);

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
      toast.success('Barcode downloaded');
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(source);
  };

  return (
    <ToolLayout id="barcode">
      <div className="tool-grid">
        <Panel title="Content" actions={<CopyButton text={text} label="text" />}>
          <Input
            label="Text or numbers"
            placeholder="1234567890"
            value={text}
            error={error}
            hint="Letters, numbers and standard keyboard symbols"
            onChange={e => setText(e.target.value)}
          />
        </Panel>

        <OutputPanel
          title="Barcode"
          actions={<Button variant="primary" size="sm" onClick={download} disabled={!!error || isEmpty}><Download size={16} aria-hidden /> Download PNG</Button>}
          empty={(isEmpty || !!error) && { icon: Barcode, title: error ? 'No barcode to show' : 'Enter text to make a barcode' }}
        >
          <div className="flex-1 grid place-items-center min-h-[12rem]">
            <div className="max-w-full overflow-x-auto rounded-md bg-white">
              <svg ref={svgRef} role="img" aria-label={`Barcode for ${text}`} />
            </div>
          </div>
        </OutputPanel>
      </div>
    </ToolLayout>
  );
}
