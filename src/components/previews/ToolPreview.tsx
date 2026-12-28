import React from 'react';
import { ToolId } from '../../types';

/*
 * Small CSS/SVG demos. Each one rests on its finished state and replays from the
 * start while the tile is hovered or focused (see styles/previews.css).
 */
const delay = (i: number) => ({ '--d': i } as React.CSSProperties);

// A real, scannable code for "DEVTOOLBOX".
const QR_ROWS = `111111100001001111111 100000101000101000001 101110100001101011101 101110100110101011101
101110101000101011101 100000100100101000001 111111101010101111111 000000000001100000000 101010100101000010010
001110010010001101101 100010101100100011011 000101000010001001000 000111101000101000011 000000001011010001011
111111100001011111101 100000100101110101000 101110101001011111111 101110100110001110010 101110101110100100101
100000100010001001011 111111101110101101101`.split(/\s+/);

// One path per diagonal band, so the code draws in with few DOM nodes.
const QR_BANDS = QR_ROWS.reduce<string[]>((bands, row, y) => {
  row.split('').forEach((cell, x) => {
    const band = Math.floor((x + y) / 5);
    if (cell === '1') bands[band] = `${bands[band] || ''}M${x} ${y}h1v1h-1z`;
  });
  return bands;
}, []);

function QrPreview() {
  return (
    <svg viewBox="-2 -2 25 25" className="pv-qr" shapeRendering="crispEdges">
      <rect x="-2" y="-2" width="25" height="25" rx="1.5" className="pv-qr__plate" />
      {QR_BANDS.map((d, i) => <path key={i} d={d} style={delay(i)} />)}
    </svg>
  );
}

const BARS = [3, 1, 2, 1, 4, 1, 1, 3, 2, 1, 3, 1, 1, 2, 4, 1, 2, 1, 3, 1, 2, 2, 1, 3];

function BarcodePreview() {
  return (
    <div className="pv-barcode">
      {BARS.map((width, i) => <span key={i} style={{ width: width * 2, ...delay(i) }} />)}
    </div>
  );
}

function Base64Preview() {
  return (
    <div className="pv-mono">
      <div className="text-muted">hello dev</div>
      <div className="pv-type">{'aGVsbG8gZGV2'.split('').map((c, i) => <span key={i} style={delay(i)}>{c}</span>)}</div>
    </div>
  );
}

function HttpPreview() {
  return (
    <div className="pv-http pv-mono">
      {['200', '301', '404', '500'].map((code, i) => <span key={code} style={delay(i)}>{code}</span>)}
    </div>
  );
}

function UuidPreview() {
  return (
    <div className="pv-mono pv-uuid">
      {'f47ac10b-58cc-4372'.split('').map((c, i) => (
        <span key={i} style={delay(i % 7)}>
          {c === '-' ? c : <i>{[c, '3', 'b', '9', 'e'].map((x, n) => <b key={n}>{x}</b>)}</i>}
        </span>
      ))}
    </div>
  );
}

function RegexPreview() {
  return (
    <div className="pv-regex pv-mono">
      <div className="pv-regex__pattern">/<em>\w+@\w+\.dev</em>/g</div>
      <p>
        Ping <mark style={delay(0)}>ada@lab.dev</mark> about the build,
        then copy <mark style={delay(1)}>bob@ops.dev</mark> and
        cc <mark style={delay(2)}>sam@web.dev</mark> on the release.
      </p>
    </div>
  );
}

function HashPreview() {
  return (
    <div className="pv-mono">
      <div className="text-muted">sha256(hello)</div>
      <div className="pv-hash">
        {['2cf24dba', '5fb0a30e', '26e83b'].map((part, i) => <span key={part} style={delay(i)}>{part}</span>)}
      </div>
    </div>
  );
}

function PasswordPreview() {
  return (
    <div className="pv-mono pv-password">
      <div className="pv-type">{'kV7#mQ2x!pR9'.split('').map((c, i) => <span key={i} style={delay(i)}>{c}</span>)}</div>
      <div className="pv-password__bars">{[0, 1, 2, 3, 4, 5].map(i => <span key={i} style={delay(i)} />)}</div>
    </div>
  );
}

function DiffPreview() {
  return (
    <div className="pv-mono pv-diff">
      <div>&nbsp; server:</div>
      <div data-type="removed" style={delay(0)}>- &nbsp;port: 3000</div>
      <div data-type="added" style={delay(1)}>+ &nbsp;port: 8080</div>
      <div data-type="added" style={delay(2)}>+ &nbsp;host: 0.0.0.0</div>
    </div>
  );
}

function PercentagePreview() {
  return (
    <div className="pv-mono pv-percent">
      <div><span className="text-muted">15% of 200 =</span> <b>30</b></div>
      <div className="pv-percent__track"><span /></div>
    </div>
  );
}

/** A muted input line above a result whose parts appear one after another. */
function LinesPreview({ input, parts }: { input: string; parts: string[] }) {
  return (
    <div className="pv-mono">
      <div className="text-muted">{input}</div>
      <div className="pv-hash">{parts.map((part, i) => <span key={part} className="mr-2" style={delay(i)}>{part}</span>)}</div>
    </div>
  );
}

const previews: Record<ToolId, () => React.JSX.Element> = {
  qrcode: QrPreview,
  barcode: BarcodePreview,
  base64: Base64Preview,
  'http-status': HttpPreview,
  uuid: UuidPreview,
  regex: RegexPreview,
  hash: HashPreview,
  password: PasswordPreview,
  diff: DiffPreview,
  percentage: PercentagePreview,
  json: () => <LinesPreview input={'{"ok":true,"id":7}'} parts={['{', '"ok": true,', '"id": 7', '}']} />,
  timestamp: () => <LinesPreview input="1767225600" parts={['1 Jan', '2026,', '00:00', 'UTC']} />,
  'text-counter': () => <LinesPreview input="Ship it on Friday" parts={['17 chars', '4 words']} />,
  ascii: () => <LinesPreview input="A" parts={['65', '0x41', '01000001']} />,
};

export function ToolPreview({ id }: { id: ToolId }) {
  const Preview = previews[id];
  return <Preview />;
}
