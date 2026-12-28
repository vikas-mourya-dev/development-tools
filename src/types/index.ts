import type { LucideIcon } from 'lucide-react';

export type ToolId =
  | 'qrcode' | 'barcode' | 'base64' | 'http-status' | 'uuid'
  | 'regex' | 'hash' | 'password' | 'diff' | 'percentage'
  | 'text-counter' | 'ascii' | 'json' | 'timestamp';

export interface Tool {
  id: ToolId;
  name: string;
  shortName: string;
  description: string;
  /** Extra search terms that do not appear in the name or description. */
  keywords: string;
  icon: LucideIcon;
  category: string;
  path: string;
  /** Larger tile on the home page when nothing is filtered. */
  size?: 'big' | 'wide' | 'full';
}
