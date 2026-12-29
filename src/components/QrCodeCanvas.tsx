import React, { useEffect, useRef } from 'react';
import QRCode from 'qrcode';

interface QrCodeCanvasProps {
  value: string;
  size?: number;
  className?: string;
}

export const QrCodeCanvas: React.FC<QrCodeCanvasProps> = ({ value, size = 196, className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    QRCode.toCanvas(
      canvasRef.current,
      value,
      {
        width: size,
        margin: 2,
        errorCorrectionLevel: 'M',
        color: {
          dark: '#0B0D14',
          light: '#FFFFFF',
        },
      },
      () => {
        // Rendered cleanly onto canvas
      }
    );
  }, [value, size]);

  return (
    <div className={`inline-flex items-center justify-center rounded-2xl bg-white p-3 shadow-sm ${className}`}>
      <canvas ref={canvasRef} width={size} height={size} className="block rounded-lg" />
    </div>
  );
};
