import React from 'react';
import { Link, useViewTransitionState } from 'react-router-dom';
import { Tool } from '../types';
import { TileSpan } from '../utils/bento';
import { FavoriteButton } from './FavoriteButton';
import { ToolIcon } from './ToolIcon';
import { ToolPreview } from './previews/ToolPreview';

interface ToolTileProps {
  tool: Tool;
  span: TileSpan;
  /** Position in the first-load reveal, or undefined to skip it. */
  revealIndex?: number;
}

export function ToolTile({ tool, span, revealIndex }: ToolTileProps) {
  const isTransitioning = useViewTransitionState(tool.path);
  const shape = span.rows === 2 ? 'big' : span.cols > 1 ? 'wide' : 'small';

  return (
    <li
      data-flip={tool.id}
      className={`tile ${revealIndex !== undefined ? 'reveal' : ''}`}
      style={{ '--cols': span.cols, '--rows': span.rows, '--tablet-cols': span.tabletCols, '--i': revealIndex } as React.CSSProperties}
    >
      <div className="tile__card" data-shape={shape} data-tablet-wide={span.tabletCols === 2}>
        <ToolIcon tool={tool} size={36} style={{ viewTransitionName: isTransitioning ? 'tool-icon' : undefined }} />
        <FavoriteButton tool={tool} className="tile__favorite" />
        <div className="tile__preview" aria-hidden><ToolPreview id={tool.id} /></div>
        <div className="tile__text">
          <h2 className="tile__title">
            <Link to={tool.path} viewTransition className="tile__link">
              <span style={{ viewTransitionName: isTransitioning ? 'tool-title' : undefined }}>{tool.name}</span>
            </Link>
          </h2>
          <p className="text-sm text-muted">{tool.description}</p>
        </div>
      </div>
    </li>
  );
}
