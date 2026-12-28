import React from 'react';
import { createBrowserRouter, LazyRouteFunction, RouteObject, RouterProvider } from 'react-router-dom';
import { ErrorPage } from './components/ErrorPage';
import { RootLayout } from './components/RootLayout';
import { tools } from './data/tools';
import { HomePage } from './tools/HomePage';
import { ToolId } from './types';

// The router waits for the chunk before it navigates, so page transitions
// morph straight into the tool instead of into a spinner.
const loaders: Record<ToolId, LazyRouteFunction<RouteObject>> = {
  qrcode: () => import('./tools/QRCodeTool').then(m => ({ Component: m.QRCodeTool })),
  barcode: () => import('./tools/BarcodeTool').then(m => ({ Component: m.BarcodeTool })),
  base64: () => import('./tools/Base64Tool').then(m => ({ Component: m.Base64Tool })),
  'http-status': () => import('./tools/HttpStatusTool').then(m => ({ Component: m.HttpStatusTool })),
  uuid: () => import('./tools/UUIDTool').then(m => ({ Component: m.UUIDTool })),
  regex: () => import('./tools/RegexTool').then(m => ({ Component: m.RegexTool })),
  hash: () => import('./tools/HashTool').then(m => ({ Component: m.HashTool })),
  password: () => import('./tools/PasswordTool').then(m => ({ Component: m.PasswordTool })),
  diff: () => import('./tools/DiffTool').then(m => ({ Component: m.DiffTool })),
  percentage: () => import('./tools/PercentageTool').then(m => ({ Component: m.PercentageTool })),
  'text-counter': () => import('./tools/TextCounterTool').then(m => ({ Component: m.TextCounterTool })),
  ascii: () => import('./tools/AsciiTool').then(m => ({ Component: m.AsciiTool })),
  json: () => import('./tools/JsonTool').then(m => ({ Component: m.JsonTool })),
  timestamp: () => import('./tools/TimestampTool').then(m => ({ Component: m.TimestampTool })),
};

const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <ErrorPage />,
    HydrateFallback: () => <div className="nav-progress" />,
    children: [
      { path: '/', element: <HomePage /> },
      ...tools.map(({ id, path }) => ({ path, lazy: loaders[id] })),
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
