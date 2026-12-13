import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, Package, QrCode, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import {
  downloadAndroidLauncherKit,
  getRecommendedInstallUrl,
} from '../../utils/androidLauncherBridge';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'panel';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'compact' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [activeTab, setActiveTab] = useState<'mobile' | 'android-zip'>('mobile');
  const [copied, setCopied] = useState(false);
  const [downloadingZip, setDownloadingZip] = useState(false);
  const [zipDone, setZipDone] = useState(false);
  const [targetUrl, setTargetUrl] = useState(() => getRecommendedInstallUrl());
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    if (!showGuide || !targetUrl) return;
    let active = true;
    QRCode.toDataURL(targetUrl, {
      width: 220,
      margin: 1,
      color: { dark: '#0f172a', light: '#ffffff' },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [showGuide, targetUrl]);

  if (isInstalled) {
    return null;
  }

  const handleCopyUrl = () => {
    if (!targetUrl) return;
    navigator.clipboard?.writeText(targetUrl).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadZip = async () => {
    setDownloadingZip(true);
    try {
      await downloadAndroidLauncherKit(targetUrl);
      setZipDone(true);
    } finally {
      setDownloadingZip(false);
    }
  };

  const renderModal = () => (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
      onClick={() => setShowGuide(false)}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 p-6 shadow-2xl border border-neutral-200 dark:border-neutral-800"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-display font-bold">Install AetherOS</h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Choose mobile web install or full Android Launcher project
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowGuide(false)}
            className="w-8 h-8 rounded-xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center"
            aria-label="Close install guide"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-neutral-100 dark:bg-neutral-800 mb-4">
          <button
            type="button"
            onClick={() => setActiveTab('mobile')}
            className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
              activeTab === 'mobile'
                ? 'bg-white dark:bg-neutral-950 text-neutral-950 dark:text-white shadow-sm'
                : 'text-neutral-600 dark:text-neutral-400'
            }`}
          >
            <QrCode className="w-3.5 h-3.5" />
            Mobile App (QR)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('android-zip')}
            className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
              activeTab === 'android-zip'
                ? 'bg-white dark:bg-neutral-950 text-neutral-950 dark:text-white shadow-sm'
                : 'text-neutral-600 dark:text-neutral-400'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            Android APK Kit
          </button>
        </div>

        {activeTab === 'mobile' ? (
          <div className="text-sm text-neutral-600 dark:text-neutral-300 space-y-3">
            {isIOS ? (
              <div className="space-y-2">
                <p className="flex items-center gap-2 font-semibold text-neutral-900 dark:text-white">
                  <Share className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  iPhone / iPad Safari
                </p>
                <p>1. Open AetherOS in Safari on your iPhone.</p>
                <p>
                  2. Tap the <strong>Share</strong> icon in Safari&apos;s toolbar.
                </p>
                <p>
                  3. Tap <strong>Add to Home Screen</strong>.
                </p>
              </div>
            ) : (
              <>
                {qrDataUrl && (
                  <div className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-800/70 border border-neutral-200 dark:border-neutral-700">
                    <img
                      src={qrDataUrl}
                      alt="Scan to open AetherOS on mobile"
                      className="w-40 h-40 rounded-xl bg-white p-2 shadow-sm"
                    />
                    <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                      Scan with your phone camera to open &amp; install
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700">
                  <span className="font-mono text-[11px] truncate flex-1">{targetUrl}</span>
                  <button
                    type="button"
                    onClick={handleCopyUrl}
                    className="px-2.5 py-1.5 rounded-lg bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 text-xs font-semibold flex items-center gap-1 shrink-0"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>

                <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
                  <strong>Android Chrome:</strong> Tap <strong>⋮ → Install app</strong>.{' '}
                  <strong>iPhone Safari:</strong> Tap <strong>Share → Add to Home Screen</strong>.
                </p>
              </>
            )}
          </div>
        ) : (
          <div className="text-sm text-neutral-600 dark:text-neutral-300 space-y-3">
            <p className="text-xs leading-relaxed">
              Download a ready-to-build <strong>Android Studio Gradle project (.zip)</strong> with{' '}
              <code>CATEGORY_HOME</code> and native app launching so you can compile an{' '}
              <code>.apk</code> and set AetherOS as your real Android Default Home Screen.
            </p>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400 mb-1">
                Hosted OS URL inside APK
              </label>
              <input
                type="url"
                value={targetUrl}
                onChange={(e) => {
                  setTargetUrl(e.target.value);
                  setZipDone(false);
                }}
                className="w-full px-3 py-2 rounded-xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 font-mono text-xs text-neutral-900 dark:text-white focus:outline-none"
              />
            </div>

            <ol className="text-xs space-y-1 list-decimal list-inside text-neutral-600 dark:text-neutral-300">
              <li>Download and unzip <strong>AetherOS-Android-Launcher.zip</strong>.</li>
              <li>Open the folder in Android Studio and let Gradle sync.</li>
              <li>Click <strong>Run</strong> (USB Debugging) or <strong>Build APK(s)</strong>.</li>
              <li>Press Home on Android and pick <strong>AetherOS Launcher → Always</strong>.</li>
            </ol>

            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={downloadingZip}
              className="w-full py-3 px-4 rounded-2xl bg-teal-600 hover:bg-teal-500 disabled:opacity-60 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-sm transition-colors"
            >
              {zipDone ? (
                <>
                  <Check className="w-4 h-4" />
                  Downloaded AetherOS-Android-Launcher.zip
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  {downloadingZip ? 'Packaging Project...' : 'Download Android Project (.zip)'}
                </>
              )}
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setShowGuide(false)}
          className="mt-4 w-full py-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-900 dark:text-white text-xs font-semibold transition-colors"
        >
          Close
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
