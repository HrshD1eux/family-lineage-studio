import React from 'react';
import { BRAND_LOGO_H, BRAND_LOGO_PATH, BRAND_LOGO_W } from '../layoutEngine';

interface BrandLogoProps {
  size?: number;
  variant?: 'badge' | 'glyph';
  color?: string;
}

/**
 * Family Lineage Studio logo mark (sourced from root logo.svg vector artwork).
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 28,
  variant = 'badge',
  color = 'currentColor',
}) => {
  if (variant === 'glyph') {
    return (
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${BRAND_LOGO_W} ${BRAND_LOGO_H}`}
        fill="none"
        aria-hidden="true"
      >
        <path d={BRAND_LOGO_PATH} fill={color} fillRule="evenodd" clipRule="evenodd" />
      </svg>
    );
  }

  return (
    <span
      style={{
        width: size,
        height: size,
        borderRadius: 7,
        background: '#f0fdfa',
        border: '1px solid #99f6e4',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 3,
        boxSizing: 'border-box',
        flexShrink: 0,
      }}
    >
      <svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${BRAND_LOGO_W} ${BRAND_LOGO_H}`}
        fill="none"
        aria-hidden="true"
      >
        <path d={BRAND_LOGO_PATH} fill="#054526" fillRule="evenodd" clipRule="evenodd" />
      </svg>
    </span>
  );
};
