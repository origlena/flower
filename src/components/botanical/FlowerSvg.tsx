import React from 'react';
import type { FlowerId } from '../../types/bouquet';

interface FlowerSvgProps {
  flowerId: FlowerId;
  className?: string;
  size?: number;
}

function polar(cx: number, cy: number, r: number, deg: number): [number, number] {
  const rad = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

export const FlowerSvg: React.FC<FlowerSvgProps> = ({ flowerId, className = '', size = 96 }) => {
  const idPrefix = `fl-${flowerId}`;

  switch (flowerId) {
    case 'rose': {
      const outer = [0, 60, 120, 180, 240, 300];
      const mid = [25, 85, 145, 205, 265, 325];
      const inner = [10, 82, 154, 226, 298];
      return (
        <svg viewBox="0 0 120 120" width={size} height={size} className={className} aria-hidden="true">
          <defs>
            <radialGradient id={`${idPrefix}-out`} cx="45%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#D64A5A" />
              <stop offset="70%" stopColor="#A62436" />
              <stop offset="100%" stopColor="#771221" />
            </radialGradient>
            <radialGradient id={`${idPrefix}-mid`} cx="50%" cy="40%" r="55%">
              <stop offset="0%" stopColor="#E66473" />
              <stop offset="75%" stopColor="#B82C3E" />
              <stop offset="100%" stopColor="#861827" />
            </radialGradient>
            <radialGradient id={`${idPrefix}-core`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#650E1B" />
              <stop offset="100%" stopColor="#B82B3D" />
            </radialGradient>
          </defs>
          <g>
            {outer.map((angle, i) => (
              <path
                key={`o-${i}`}
                d="M60 60 C38 42, 34 14, 60 12 C86 14, 82 42, 60 60 Z"
                fill={`url(#${idPrefix}-out)`}
                stroke="#6E1220"
                strokeWidth="0.6"
                transform={`rotate(${angle} 60 60)`}
              />
            ))}
            {mid.map((angle, i) => (
              <path
                key={`m-${i}`}
                d="M60 60 C43 46, 40 24, 60 22 C80 24, 77 46, 60 60 Z"
                fill={`url(#${idPrefix}-mid)`}
                stroke="#7E1625"
                strokeWidth="0.6"
                transform={`rotate(${angle} 60 60)`}
              />
            ))}
            {inner.map((angle, i) => (
              <path
                key={`in-${i}`}
                d="M60 60 C48 51, 47 35, 60 34 C73 35, 72 51, 60 60 Z"
                fill={`url(#${idPrefix}-core)`}
                stroke="#E5707E"
                strokeOpacity="0.45"
                strokeWidth="0.7"
                transform={`rotate(${angle} 60 60)`}
              />
            ))}
            <path
              d="M54 58 C56 51, 66 51, 66 59 C66 66, 55 66, 56 59 C57 55, 62 56, 61 60"
              fill="none"
              stroke="#F3A2AB"
              strokeOpacity="0.6"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </g>
        </svg>
      );
    }

    case 'peony': {
      const layer1 = [0, 45, 90, 135, 180, 225, 270, 315];
      const layer2 = [22, 67, 112, 157, 202, 247, 292, 337];
      const layer3 = [10, 70, 130, 190, 250, 310];
      return (
        <svg viewBox="0 0 120 120" width={size} height={size} className={className} aria-hidden="true">
          <defs>
            <radialGradient id={`${idPrefix}-p1`} cx="50%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#FCE1EA" />
              <stop offset="65%" stopColor="#E99BB3" />
              <stop offset="100%" stopColor="#C96F8B" />
            </radialGradient>
            <radialGradient id={`${idPrefix}-p2`} cx="50%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#FFF0F5" />
              <stop offset="70%" stopColor="#F0AFC3" />
              <stop offset="100%" stopColor="#D37B96" />
            </radialGradient>
          </defs>
          {layer1.map((angle, i) => (
            <path
              key={`p1-${i}`}
              d="M60 60 C34 45, 32 14, 52 12 C58 11, 62 15, 68 12 C88 15, 84 46, 60 60 Z"
              fill={`url(#${idPrefix}-p1)`}
              stroke="#C56D88"
              strokeWidth="0.5"
              transform={`rotate(${angle} 60 60)`}
            />
          ))}
          {layer2.map((angle, i) => (
            <path
              key={`p2-${i}`}
              d="M60 60 C40 48, 39 24, 56 22 C60 22, 64 25, 68 23 C81 26, 78 49, 60 60 Z"
              fill={`url(#${idPrefix}-p2)`}
              stroke="#D27F98"
              strokeWidth="0.5"
              transform={`rotate(${angle} 60 60)`}
            />
          ))}
          {layer3.map((angle, i) => (
            <path
              key={`p3-${i}`}
              d="M60 60 C48 52, 47 36, 60 35 C73 36, 72 52, 60 60 Z"
              fill="#F7C9D7"
              stroke="#C96F8B"
              strokeWidth="0.5"
              transform={`rotate(${angle} 60 60)`}
            />
          ))}
          <circle cx="60" cy="60" r="10" fill="#F2C85B" />
          <circle cx="60" cy="60" r="6" fill="#D99B29" opacity="0.55" />
        </svg>
      );
    }

    case 'sunflower': {
      const backPetals = Array.from({ length: 16 }, (_, i) => i * 22.5 + 11.25);
      const frontPetals = Array.from({ length: 16 }, (_, i) => i * 22.5);
      return (
        <svg viewBox="0 0 120 120" width={size} height={size} className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${idPrefix}-pet`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FAD44B" />
              <stop offset="65%" stopColor="#E5A21B" />
              <stop offset="100%" stopColor="#B8700D" />
            </linearGradient>
            <radialGradient id={`${idPrefix}-disk`} cx="45%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#5C381F" />
              <stop offset="70%" stopColor="#3B2110" />
              <stop offset="100%" stopColor="#261409" />
            </radialGradient>
          </defs>
          {backPetals.map((angle, i) => (
            <path
              key={`sb-${i}`}
              d="M60 60 C53 40, 52 16, 60 7 C68 16, 67 40, 60 60 Z"
              fill="#D48B14"
              transform={`rotate(${angle} 60 60)`}
            />
          ))}
          {frontPetals.map((angle, i) => (
            <path
              key={`sf-${i}`}
              d="M60 60 C52 41, 51 19, 60 10 C69 19, 68 41, 60 60 Z"
              fill={`url(#${idPrefix}-pet)`}
              stroke="#B5720F"
              strokeWidth="0.4"
              transform={`rotate(${angle} 60 60)`}
            />
          ))}
          <circle cx="60" cy="60" r="22" fill={`url(#${idPrefix}-disk)`} stroke="#734818" strokeWidth="1.5" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => {
            const [x, y] = polar(60, 60, 13, a);
            return <circle key={`sd-${i}`} cx={x} cy={y} r="1.8" fill="#8C5927" opacity="0.7" />;
          })}
          {[22, 82, 142, 202, 262, 322].map((a, i) => {
            const [x, y] = polar(60, 60, 6.5, a);
            return <circle key={`sd2-${i}`} cx={x} cy={y} r="1.4" fill="#A67032" opacity="0.65" />;
          })}
        </svg>
      );
    }

    case 'tulip': {
      return (
        <svg viewBox="0 0 120 120" width={size} height={size} className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${idPrefix}-back`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#E86E4A" />
              <stop offset="100%" stopColor="#9E2716" />
            </linearGradient>
            <linearGradient id={`${idPrefix}-side`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F2855C" />
              <stop offset="60%" stopColor="#CC3B24" />
              <stop offset="100%" stopColor="#851E10" />
            </linearGradient>
            <linearGradient id={`${idPrefix}-front`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F49A6E" />
              <stop offset="55%" stopColor="#D6462C" />
              <stop offset="100%" stopColor="#8E2212" />
            </linearGradient>
          </defs>
          <path d="M58 106 L58 78 L62 78 L62 106 Z" fill="#4D7046" />
          <path d="M60 88 C36 74, 34 38, 44 20 C52 28, 58 46, 60 88 Z" fill={`url(#${idPrefix}-back)`} />
          <path d="M60 88 C84 74, 86 38, 76 20 C68 28, 62 46, 60 88 Z" fill={`url(#${idPrefix}-back)`} />
          <path d="M60 92 C28 84, 24 44, 38 22 C50 32, 58 52, 60 92 Z" fill={`url(#${idPrefix}-side)`} stroke="#8D2112" strokeWidth="0.6" />
          <path d="M60 92 C92 84, 96 44, 82 22 C70 32, 62 52, 60 92 Z" fill={`url(#${idPrefix}-side)`} stroke="#8D2112" strokeWidth="0.6" />
          <path d="M60 94 C40 86, 40 42, 60 16 C80 42, 80 86, 60 94 Z" fill={`url(#${idPrefix}-front)`} stroke="#9B2616" strokeWidth="0.7" />
          <path d="M60 86 C56 66, 56 44, 60 26" stroke="#FAD0B5" strokeOpacity="0.4" strokeWidth="1.5" fill="none" />
        </svg>
      );
    }

    case 'daisy': {
      const petals = Array.from({ length: 14 }, (_, i) => i * (360 / 14));
      return (
        <svg viewBox="0 0 120 120" width={size} height={size} className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${idPrefix}-dp`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="80%" stopColor="#F2EDE4" />
              <stop offset="100%" stopColor="#DCD3C4" />
            </linearGradient>
            <radialGradient id={`${idPrefix}-dc`} cx="45%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#F7CA44" />
              <stop offset="75%" stopColor="#DC9B1A" />
              <stop offset="100%" stopColor="#AD700D" />
            </radialGradient>
          </defs>
          {petals.map((angle, i) => (
            <path
              key={`ds-${i}`}
              d="M60 60 C54 44, 52 18, 60 12 C68 18, 66 44, 60 60 Z"
              fill={`url(#${idPrefix}-dp)`}
              stroke="#D5CCB9"
              strokeWidth="0.6"
              transform={`rotate(${angle} 60 60)`}
            />
          ))}
          <circle cx="60" cy="60" r="15" fill={`url(#${idPrefix}-dc)`} stroke="#B87A14" strokeWidth="1" />
          <circle cx="56" cy="56" r="4.5" fill="#FDE488" opacity="0.6" />
        </svg>
      );
    }

    case 'ranunculus': {
      const rings = [
        { count: 10, scale: 1.0, color: '#E8B838', stroke: '#C6921D', offset: 0 },
        { count: 9, scale: 0.82, color: '#F2C954', stroke: '#CC9A22', offset: 18 },
        { count: 8, scale: 0.64, color: '#F8DA78', stroke: '#D2A129', offset: 6 },
        { count: 7, scale: 0.46, color: '#FCE59B', stroke: '#D4A124', offset: 24 },
        { count: 5, scale: 0.28, color: '#E8B32A', stroke: '#B68112', offset: 12 },
      ];
      return (
        <svg viewBox="0 0 120 120" width={size} height={size} className={className} aria-hidden="true">
          {rings.map((ring, rIdx) =>
            Array.from({ length: ring.count }, (_, i) => {
              const angle = i * (360 / ring.count) + ring.offset;
              return (
                <path
                  key={`rn-${rIdx}-${i}`}
                  d="M60 60 C38 48, 38 16, 60 13 C82 16, 82 48, 60 60 Z"
                  fill={ring.color}
                  stroke={ring.stroke}
                  strokeWidth="0.7"
                  transform={`translate(60 60) scale(${ring.scale}) rotate(${angle}) translate(-60 -60)`}
                />
              );
            })
          )}
          <circle cx="60" cy="60" r="6" fill="#C48B16" />
          <circle cx="60" cy="60" r="3" fill="#8C620D" />
        </svg>
      );
    }

    case 'dahlia': {
      const outer = Array.from({ length: 16 }, (_, i) => i * 22.5);
      const mid = Array.from({ length: 14 }, (_, i) => i * (360 / 14) + 12);
      const inner = Array.from({ length: 10 }, (_, i) => i * 36 + 5);
      return (
        <svg viewBox="0 0 120 120" width={size} height={size} className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${idPrefix}-d1`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#9E2A3D" />
              <stop offset="100%" stopColor="#560D1A" />
            </linearGradient>
            <linearGradient id={`${idPrefix}-d2`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#BD3B50" />
              <stop offset="100%" stopColor="#6D1423" />
            </linearGradient>
          </defs>
          {outer.map((angle, i) => (
            <path
              key={`dh1-${i}`}
              d="M60 60 C52 44, 51 20, 60 10 C69 20, 68 44, 60 60 Z"
              fill={`url(#${idPrefix}-d1)`}
              stroke="#460914"
              strokeWidth="0.5"
              transform={`rotate(${angle} 60 60)`}
            />
          ))}
          {mid.map((angle, i) => (
            <path
              key={`dh2-${i}`}
              d="M60 60 C53 47, 53 28, 60 20 C67 28, 67 47, 60 60 Z"
              fill={`url(#${idPrefix}-d2)`}
              stroke="#5A0F1D"
              strokeWidth="0.5"
              transform={`rotate(${angle} 60 60)`}
            />
          ))}
          {inner.map((angle, i) => (
            <path
              key={`dh3-${i}`}
              d="M60 60 C55 51, 55 38, 60 32 C65 38, 65 51, 60 60 Z"
              fill="#D45066"
              stroke="#6A1221"
              strokeWidth="0.5"
              transform={`rotate(${angle} 60 60)`}
            />
          ))}
          <circle cx="60" cy="60" r="8" fill="#460A15" />
          <circle cx="60" cy="60" r="4" fill="#D49A3A" opacity="0.7" />
        </svg>
      );
    }

    case 'hibiscus': {
      const petals = [0, 72, 144, 216, 288];
      return (
        <svg viewBox="0 0 120 120" width={size} height={size} className={className} aria-hidden="true">
          <defs>
            <radialGradient id={`${idPrefix}-hb`} cx="50%" cy="80%" r="75%">
              <stop offset="0%" stopColor="#8A1412" />
              <stop offset="35%" stopColor="#D83F30" />
              <stop offset="100%" stopColor="#F2725B" />
            </radialGradient>
          </defs>
          {petals.map((angle, i) => (
            <g key={`hb-${i}`} transform={`rotate(${angle} 60 60)`}>
              <path
                d="M60 60 C34 52, 26 22, 47 13 C55 10, 65 10, 73 13 C94 22, 86 52, 60 60 Z"
                fill={`url(#${idPrefix}-hb)`}
                stroke="#B62D20"
                strokeWidth="0.6"
              />
              <path d="M60 56 L60 22" stroke="#F8A18E" strokeOpacity="0.45" strokeWidth="1" />
              <path d="M60 54 L48 26" stroke="#F8A18E" strokeOpacity="0.3" strokeWidth="0.8" />
              <path d="M60 54 L72 26" stroke="#F8A18E" strokeOpacity="0.3" strokeWidth="0.8" />
            </g>
          ))}
          <path d="M60 60 C63 46, 68 38, 72 32" stroke="#F2D15B" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <circle cx="72" cy="31" r="3" fill="#E84B3C" />
          <circle cx="68" cy="35" r="2" fill="#F9DE6B" />
          <circle cx="74" cy="36" r="2" fill="#F9DE6B" />
          <circle cx="70" cy="40" r="1.8" fill="#F9DE6B" />
        </svg>
      );
    }

    case 'lotus': {
      const outer = [0, 45, 90, 135, 180, 225, 270, 315];
      const inner = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5];
      return (
        <svg viewBox="0 0 120 120" width={size} height={size} className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${idPrefix}-lt`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#D9789B" />
              <stop offset="50%" stopColor="#F3B8CE" />
              <stop offset="100%" stopColor="#FFF4F7" />
            </linearGradient>
          </defs>
          {outer.map((angle, i) => (
            <path
              key={`lt1-${i}`}
              d="M60 60 C46 46, 46 20, 60 10 C74 20, 74 46, 60 60 Z"
              fill={`url(#${idPrefix}-lt)`}
              stroke="#CC6D90"
              strokeWidth="0.6"
              transform={`rotate(${angle} 60 60)`}
            />
          ))}
          {inner.map((angle, i) => (
            <path
              key={`lt2-${i}`}
              d="M60 60 C49 48, 50 28, 60 20 C70 28, 71 48, 60 60 Z"
              fill={`url(#${idPrefix}-lt)`}
              stroke="#D67C9D"
              strokeWidth="0.6"
              transform={`rotate(${angle} 60 60)`}
            />
          ))}
          <circle cx="60" cy="60" r="11" fill="#F0C246" stroke="#C9921D" strokeWidth="1" />
          {[0, 60, 120, 180, 240, 300].map((a, i) => {
            const [x, y] = polar(60, 60, 6, a);
            return <circle key={`lc-${i}`} cx={x} cy={y} r="1.4" fill="#9E6E10" />;
          })}
        </svg>
      );
    }

    case 'orchid': {
      return (
        <svg viewBox="0 0 120 120" width={size} height={size} className={className} aria-hidden="true">
          <defs>
            <radialGradient id={`${idPrefix}-or`} cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#FFF2F7" />
              <stop offset="55%" stopColor="#E6AFCB" />
              <stop offset="100%" stopColor="#BA598B" />
            </radialGradient>
            <linearGradient id={`${idPrefix}-lip`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F5C353" />
              <stop offset="55%" stopColor="#A62B66" />
              <stop offset="100%" stopColor="#69143E" />
            </linearGradient>
          </defs>
          {/* Sepals */}
          <path d="M60 60 C48 44, 48 16, 60 12 C72 16, 72 44, 60 60 Z" fill={`url(#${idPrefix}-or)`} stroke="#A84A79" strokeWidth="0.6" />
          <path d="M60 60 C46 72, 30 88, 38 98 C50 98, 58 80, 60 60 Z" fill={`url(#${idPrefix}-or)`} stroke="#A84A79" strokeWidth="0.6" />
          <path d="M60 60 C74 72, 90 88, 82 98 C70 98, 62 80, 60 60 Z" fill={`url(#${idPrefix}-or)`} stroke="#A84A79" strokeWidth="0.6" />
          {/* Broad lateral petals */}
          <path d="M60 60 C40 36, 12 36, 14 58 C16 76, 42 74, 60 60 Z" fill={`url(#${idPrefix}-or)`} stroke="#A84A79" strokeWidth="0.7" />
          <path d="M60 60 C80 36, 108 36, 106 58 C104 76, 78 74, 60 60 Z" fill={`url(#${idPrefix}-or)`} stroke="#A84A79" strokeWidth="0.7" />
          {/* Labellum / lip */}
          <path d="M60 54 C50 56, 48 76, 60 84 C72 76, 70 56, 60 54 Z" fill={`url(#${idPrefix}-lip)`} />
          <circle cx="60" cy="58" r="4.5" fill="#FBE07A" />
        </svg>
      );
    }

    case 'poppy': {
      const petals = [0, 90, 180, 270];
      return (
        <svg viewBox="0 0 120 120" width={size} height={size} className={className} aria-hidden="true">
          <defs>
            <radialGradient id={`${idPrefix}-pp`} cx="50%" cy="65%" r="65%">
              <stop offset="0%" stopColor="#941812" />
              <stop offset="40%" stopColor="#DF4832" />
              <stop offset="100%" stopColor="#F57A60" />
            </radialGradient>
          </defs>
          {petals.map((angle, i) => (
            <path
              key={`pp-${i}`}
              d="M60 60 C28 52, 24 14, 60 12 C96 14, 92 52, 60 60 Z"
              fill={`url(#${idPrefix}-pp)`}
              stroke="#B82B1E"
              strokeWidth="0.6"
              transform={`rotate(${angle + 45} 60 60)`}
            />
          ))}
          <circle cx="60" cy="60" r="15" fill="#231D1C" />
          <circle cx="60" cy="60" r="8" fill="#465938" />
          {Array.from({ length: 12 }, (_, i) => {
            const [x, y] = polar(60, 60, 12.5, i * 30);
            return <circle key={`ps-${i}`} cx={x} cy={y} r="1.4" fill="#D9B64C" />;
          })}
        </svg>
      );
    }

    case 'anemone': {
      const back = [30, 90, 150, 210, 270, 330];
      const front = [0, 60, 120, 180, 240, 300];
      return (
        <svg viewBox="0 0 120 120" width={size} height={size} className={className} aria-hidden="true">
          <defs>
            <radialGradient id={`${idPrefix}-an`} cx="50%" cy="65%" r="65%">
              <stop offset="0%" stopColor="#DBD7CE" />
              <stop offset="45%" stopColor="#F8F6F0" />
              <stop offset="100%" stopColor="#FFFFFF" />
            </radialGradient>
          </defs>
          {back.map((angle, i) => (
            <path
              key={`an1-${i}`}
              d="M60 60 C38 48, 36 18, 60 14 C84 18, 82 48, 60 60 Z"
              fill="#EAE6DC"
              stroke="#CFC9BC"
              strokeWidth="0.6"
              transform={`rotate(${angle} 60 60)`}
            />
          ))}
          {front.map((angle, i) => (
            <path
              key={`an2-${i}`}
              d="M60 60 C38 48, 37 16, 60 12 C83 16, 82 48, 60 60 Z"
              fill={`url(#${idPrefix}-an)`}
              stroke="#D5D0C3"
              strokeWidth="0.6"
              transform={`rotate(${angle} 60 60)`}
            />
          ))}
          <circle cx="60" cy="60" r="15" fill="#1E2538" />
          <circle cx="60" cy="60" r="9" fill="#141926" />
          {Array.from({ length: 14 }, (_, i) => {
            const [x, y] = polar(60, 60, 13.5, i * (360 / 14));
            return <circle key={`as-${i}`} cx={x} cy={y} r="1.5" fill="#5D6B8E" />;
          })}
          <circle cx="58" cy="58" r="2.2" fill="#3B496B" opacity="0.8" />
        </svg>
      );
    }
  }
};
