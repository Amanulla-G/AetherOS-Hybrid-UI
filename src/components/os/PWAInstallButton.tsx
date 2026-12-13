import React, { useState } from 'react';
import { Check, Copy, Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'panel';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'compact' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copied, setCopied] = useState(false);

  if (isInstalled) {
    return null;
  }

  const shareUrl = typeof window !== 'undefined' ? window.location.origin : '';

  const handleCopyUrl = () => {
    if (!shareUrl) return;
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const renderModal = () => (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={() => setShowGuide(false)}
    >
      <div
        className="w-full max-w-sm rounded-3xl bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 p-6 shadow-2xl border border-neutral-200 dark:border-neutral-800"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-display font-bold">Install AetherOS on Mobile</h3>
          <button
            type="button"
            onClick={() => setShowGuide(false)}
            className="w-8 h-8 rounded-xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center"
            aria-label="Close install guide"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isIOS ? (
          <div className="text-sm text-neutral-600 dark:text-neutral-300 space-y-2.5">
            <p className="flex items-center gap-2 font-medium text-neutral-900 dark:text-white">
              <Share className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              iPhone / iPad Safari
            </p>
            <p>1. Open this link in Safari on your phone.</p>
            <p>
              2. Tap the <strong>Share</strong> icon in Safari&apos;s toolbar.
            </p>
            <p>
              3. Scroll down and tap <strong>Add to Home Screen</strong>.
            </p>
          </div>
        ) : (
          <div className="text-sm text-neutral-600 dark:text-neutral-300 space-y-3">
            <p>
              Open this app URL directly on your mobile phone browser to install it as a
              standalone full-screen app with offline support:
            </p>
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700">
              <span className="font-mono text-xs truncate flex-1">{shareUrl}</span>
              <button
                type="button"
                onClick={handleCopyUrl}
                className="px-2.5 py-1.5 rounded-lg bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 text-xs font-semibold flex items-center gap-1 shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              On Android Chrome, tap the menu (<strong>⋮</strong>) and choose{' '}
              <strong>Install app</strong>. On iPhone Safari, tap <strong>Share</strong> and{' '}
              <strong>Add to Home Screen</strong>.
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={() => setShowGuide(false)}
          className="mt-5 w-full py-2.5 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 text-xs font-semibold"
        >
          Done
        </button>
      </div>
    </div>
  );

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={
          variant === 'panel'
            ? 'w-full py-3 px-4 rounded-2xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-sm transition-colors'
            : 'px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition-colors whitespace-nowrap shrink-0'
        }
      >
        <Download className="w-3.5 h-3.5" />
        Install Mobile App
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className={
          variant === 'panel'
            ? 'w-full py-3 px-4 rounded-2xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-semibold flex items-center justify-center gap-2 transition-colors'
            : 'px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0'
        }
      >
        <Smartphone className="w-3.5 h-3.5" />
        {isIOS ? 'Install on iPhone' : 'Install to Mobile'}
      </button>
      {showGuide && renderModal()}
    </>
  );
};
