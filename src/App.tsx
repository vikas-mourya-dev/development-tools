import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Navbar } from './components/Navbar';
import { HomePage } from './tools/HomePage';

const QRCodeTool = lazy(() => import('./tools/QRCodeTool').then(m => ({ default: m.QRCodeTool })));
const BarcodeTool = lazy(() => import('./tools/BarcodeTool').then(m => ({ default: m.BarcodeTool })));
const Base64Tool = lazy(() => import('./tools/Base64Tool').then(m => ({ default: m.Base64Tool })));
const HttpStatusTool = lazy(() => import('./tools/HttpStatusTool').then(m => ({ default: m.HttpStatusTool })));
const UUIDTool = lazy(() => import('./tools/UUIDTool').then(m => ({ default: m.UUIDTool })));
const RegexTool = lazy(() => import('./tools/RegexTool').then(m => ({ default: m.RegexTool })));
const HashTool = lazy(() => import('./tools/HashTool').then(m => ({ default: m.HashTool })));
const PasswordTool = lazy(() => import('./tools/PasswordTool').then(m => ({ default: m.PasswordTool })));
const DiffTool = lazy(() => import('./tools/DiffTool').then(m => ({ default: m.DiffTool })));

function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen">
        <Navbar />
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/qrcode" element={<QRCodeTool />} />
            <Route path="/barcode" element={<BarcodeTool />} />
            <Route path="/base64" element={<Base64Tool />} />
            <Route path="/http-status" element={<HttpStatusTool />} />
            <Route path="/uuid" element={<UUIDTool />} />
            <Route path="/regex" element={<RegexTool />} />
            <Route path="/hash" element={<HashTool />} />
            <Route path="/password" element={<PasswordTool />} />
            <Route path="/diff" element={<DiffTool />} />
          </Routes>
        </Suspense>
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: 'var(--surface)',
              color: 'var(--text)',
              border: '1px solid var(--border)',
              borderRadius: '12px',
              fontSize: '14px',
            },
            success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
          }}
        />
      </div>
    </BrowserRouter>
  );
}
