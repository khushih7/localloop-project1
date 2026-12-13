import { useEffect, useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { useToast } from '../../context/ToastContext';
import Icon from '../ui/Icon';

export default function QRCard({ business, variant = 'panel' }) {
  const toast = useToast();
  const canvasRef = useRef(null);
  const storefrontUrl = `${window.location.origin}/business/${business.slug}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(storefrontUrl);
      toast.success('Storefront link copied to clipboard.');
    } catch {
      toast.error('Could not copy automatically. Please copy the link manually.');
    }
  };

  const downloadQR = () => {
    const canvas = canvasRef.current?.querySelector('canvas');
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `${business.slug}-localloop-qr.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    toast.success('QR code downloaded.');
  };

  const content = (
    <>
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-sm font-bold text-navy-900">
          <Icon name="qr" size={17} className="text-leaf-600" />
          QR storefront
        </h3>
        <span className="badge bg-leaf-50 text-leaf-700">Scan &amp; shop</span>
      </div>
      <p className="mt-1.5 text-xs leading-relaxed text-navy-500">
        Print this code for your counter. Customers scan it to open your storefront instantly.
      </p>
      <div className="mt-4 flex justify-center rounded-2xl border border-navy-100 bg-white p-4" ref={canvasRef}>
        <QRCodeCanvas
          value={storefrontUrl}
          size={variant === 'inline' ? 140 : 168}
          level="M"
          includeMargin={false}
          bgColor="#ffffff"
          fgColor="#0d1b32"
        />
      </div>
      <p className="mt-3 truncate rounded-lg bg-navy-50 px-3 py-2 text-[11px] font-medium text-navy-500">
        {storefrontUrl}
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" onClick={copyLink} className="btn-outline btn-sm">
          <Icon name="copy" size={14} />
          Copy link
        </button>
        <button type="button" onClick={downloadQR} className="btn-outline btn-sm">
          <Icon name="download" size={14} />
          Download
        </button>
      </div>
    </>
  );

  if (variant === 'inline') return <div>{content}</div>;

  return <div className="card p-5">{content}</div>;
}
