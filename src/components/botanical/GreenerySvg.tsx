import React from 'react';
import type { GreeneryId } from '../../types/bouquet';

interface GreenerySvgProps {
  greenery: GreeneryId;
  className?: string;
}

export const GreenerySvg: React.FC<GreenerySvgProps> = ({ greenery, className = '' }) => {
  switch (greenery) {
    case 'classic':
      return (
        <svg viewBox="0 0 400 320" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="gr-classic-leaf" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#587A4F" />
              <stop offset="100%" stopColor="#2B4628" />
            </linearGradient>
          </defs>
          {/* Broad garden leaves fanning behind the bouquet */}
          {[
            { d: 'M195 270 C140 220, 75 180, 48 135 C95 130, 148 165, 195 270 Z', fill: '#314D2D' },
            { d: 'M205 270 C260 220, 325 180, 352 135 C305 130, 252 165, 205 270 Z', fill: '#2D482A' },
            { d: 'M185 265 C115 240, 58 228, 30 205 C78 188, 135 205, 185 265 Z', fill: '#3E5E39' },
            { d: 'M215 265 C285 240, 342 228, 370 205 C322 188, 265 205, 215 265 Z', fill: '#3B5936' },
            { d: 'M195 255 C165 185, 132 105, 128 58 C164 85, 190 155, 195 255 Z', fill: 'url(#gr-classic-leaf)' },
            { d: 'M205 255 C235 185, 268 105, 272 58 C236 85, 210 155, 205 255 Z', fill: 'url(#gr-classic-leaf)' },
            { d: 'M200 250 C192 175, 194 95, 202 42 C218 96, 214 176, 200 250 Z', fill: '#476A41' },
            { d: 'M190 255 C135 205, 92 130, 86 85 C128 105, 168 165, 190 255 Z', fill: '#4F7148' },
            { d: 'M210 255 C265 205, 308 130, 314 85 C272 105, 232 165, 210 255 Z', fill: '#476740' },
          ].map((leaf, i) => (
            <path key={i} d={leaf.d} fill={leaf.fill} />
          ))}
          {/* Baby's breath delicate white blossoms on left */}
          <path d="M168 230 C138 170, 118 122, 102 88" stroke="#53734B" strokeWidth="2" fill="none" />
          <path d="M136 164 C118 144, 104 128, 86 118" stroke="#53734B" strokeWidth="1.5" fill="none" />
          {[
            [102, 88], [94, 98], [112, 95], [104, 108], [86, 118], [95, 126], [122, 112], [114, 124], [132, 104],
          ].map(([cx, cy], i) => (
            <g key={`bb-${i}`}>
              <circle cx={cx} cy={cy} r="5.2" fill="#FCFBF7" stroke="#DFD9CB" strokeWidth="0.6" />
              <circle cx={cx} cy={cy} r="1.4" fill="#E3C464" />
            </g>
          ))}
          {/* Red winter berries on upper right */}
          <path d="M236 225 C255 170, 272 128, 286 92" stroke="#4D6944" strokeWidth="2" fill="none" />
          {[
            [286, 92], [295, 102], [276, 105], [288, 114], [270, 118], [298, 116], [280, 126],
          ].map(([cx, cy], i) => (
            <g key={`ber-${i}`}>
              <circle cx={cx} cy={cy} r="6" fill="#B8322E" />
              <circle cx={cx - 1.8} cy={cy - 1.8} r="1.8" fill="#E67A6E" opacity="0.7" />
            </g>
          ))}
        </svg>
      );

    case 'eucalyptus':
      return (
        <svg viewBox="0 0 400 320" className={className} aria-hidden="true">
          {[
            { sx: 196, sy: 270, ex: 84, ey: 96, rot: -34 },
            { sx: 198, sy: 268, ex: 138, ey: 56, rot: -16 },
            { sx: 202, sy: 268, ex: 262, ey: 56, rot: 16 },
            { sx: 204, sy: 270, ex: 316, ey: 96, rot: 34 },
            { sx: 192, sy: 270, ex: 48, ey: 174, rot: -58 },
            { sx: 208, sy: 270, ex: 352, ey: 174, rot: 58 },
            { sx: 200, sy: 262, ex: 200, ey: 44, rot: 0 },
          ].map((branch, idx) => (
            <g key={idx}>
              <line
                x1={branch.sx}
                y1={branch.sy}
                x2={branch.ex}
                y2={branch.ey}
                stroke="#4F6B60"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              {[0.25, 0.42, 0.58, 0.74, 0.88, 0.99].map((t, j) => {
                const lx = branch.sx + (branch.ex - branch.sx) * t;
                const ly = branch.sy + (branch.ey - branch.sy) * t;
                const r = 13 - t * 4.5;
                const color = j % 2 === 0 ? '#698C7E' : '#85A79A';
                return (
                  <g key={j}>
                    <ellipse
                      cx={lx - 10}
                      cy={ly - 3}
                      rx={r}
                      ry={r * 0.78}
                      fill={color}
                      stroke="#4D6C60"
                      strokeWidth="0.6"
                      transform={`rotate(${branch.rot - 25} ${lx - 10} ${ly - 3})`}
                    />
                    <ellipse
                      cx={lx + 10}
                      cy={ly - 3}
                      rx={r}
                      ry={r * 0.78}
                      fill={j % 2 === 0 ? '#789A8C' : '#5E7E72'}
                      stroke="#4D6C60"
                      strokeWidth="0.6"
                      transform={`rotate(${branch.rot + 25} ${lx + 10} ${ly - 3})`}
                    />
                  </g>
                );
              })}
            </g>
          ))}
        </svg>
      );

    case 'fern':
      return (
        <svg viewBox="0 0 400 320" className={className} aria-hidden="true">
          {[-62, -40, -20, 0, 20, 40, 62].map((angle, idx) => (
            <g key={idx} transform={`rotate(${angle} 200 278)`}>
              <path d="M200 278 Q198 165 200 46" stroke="#3E6138" strokeWidth="2.4" fill="none" />
              {Array.from({ length: 13 }, (_, j) => {
                const y = 232 - j * 14.5;
                const w = Math.max(8, 34 - j * 2.1);
                const fill = j % 2 === 0 ? '#4B7443' : '#5E8A54';
                return (
                  <g key={j}>
                    <path d={`M200 ${y} Q${200 - w * 0.6} ${y - 6} ${200 - w} ${y - 3} Q${200 - w * 0.5} ${y + 3} 200 ${y + 2} Z`} fill={fill} />
                    <path d={`M200 ${y} Q${200 + w * 0.6} ${y - 6} ${200 + w} ${y - 3} Q${200 + w * 0.5} ${y + 3} 200 ${y + 2} Z`} fill={fill} />
                  </g>
                );
              })}
            </g>
          ))}
        </svg>
      );

    case 'olive':
      return (
        <svg viewBox="0 0 400 320" className={className} aria-hidden="true">
          {[-54, -34, -14, 8, 28, 48].map((angle, idx) => (
            <g key={idx} transform={`rotate(${angle} 200 274)`}>
              <path d="M200 274 C196 200, 204 128, 200 54" stroke="#5F694B" strokeWidth="2.2" fill="none" />
              {Array.from({ length: 8 }, (_, j) => {
                const y = 224 - j * 21;
                return (
                  <g key={j}>
                    <ellipse
                      cx={184}
                      cy={y - 6}
                      rx={18}
                      ry={5.5}
                      fill={j % 2 === 0 ? '#6E7F5A' : '#8A9A74'}
                      transform={`rotate(-32 184 ${y - 6})`}
                    />
                    <ellipse
                      cx={216}
                      cy={y - 12}
                      rx={18}
                      ry={5.5}
                      fill={j % 2 === 0 ? '#7D8E68' : '#63734F'}
                      transform={`rotate(32 216 ${y - 12})`}
                    />
                    {j === 3 || j === 5 ? (
                      <ellipse cx={206} cy={y - 4} rx="4" ry="5.5" fill="#465237" />
                    ) : null}
                  </g>
                );
              })}
            </g>
          ))}
        </svg>
      );
  }
};
