import React, { useState } from 'react';
import type { FlowerId, GreeneryId, WrapId } from '../../types/bouquet';
import { FlowerSvg } from './FlowerSvg';
import { GreenerySvg } from './GreenerySvg';

interface FlowerPhotoProps {
  flowerId: FlowerId;
  alt?: string;
  className?: string;
  size?: number;
}

export const FlowerPhoto: React.FC<FlowerPhotoProps> = ({
  flowerId,
  alt = '',
  className = '',
  size,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return <FlowerSvg flowerId={flowerId} size={size ?? 88} className={className} />;
  }

  return (
    <img
      src={`/assets/botanical/flower_${flowerId}.png`}
      alt={alt}
      referrerPolicy="no-referrer"
      draggable={false}
      width={size}
      height={size}
      onError={() => setFailed(true)}
      className={`object-contain select-none ${className}`}
    />
  );
};

interface GreeneryPhotoProps {
  greenery: GreeneryId;
  alt?: string;
  className?: string;
}

export const GreeneryPhoto: React.FC<GreeneryPhotoProps> = ({
  greenery,
  alt = '',
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return <GreenerySvg greenery={greenery} className={className} />;
  }

  return (
    <img
      src={`/assets/botanical/greenery_${greenery}.png`}
      alt={alt}
      referrerPolicy="no-referrer"
      draggable={false}
      onError={() => setFailed(true)}
      className={`object-contain select-none ${className}`}
    />
  );
};

interface WrapPhotoProps {
  wrap: WrapId;
  layer: 'back' | 'cone' | 'front';
  alt?: string;
  className?: string;
}

export const WrapPhoto: React.FC<WrapPhotoProps> = ({
  wrap,
  layer,
  alt = '',
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return null;
  }

  return (
    <img
      src={`/assets/botanical/wrap_${layer}_${wrap}.png`}
      alt={alt}
      referrerPolicy="no-referrer"
      draggable={false}
      onError={() => setFailed(true)}
      className={`object-contain select-none ${className}`}
    />
  );
};
