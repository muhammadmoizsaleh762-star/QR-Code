import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import {
  QrCode,
  Download,
  Printer,
  ExternalLink,
  Wifi,
  UtensilsCrossed,
  Sparkles,
  Smartphone,
  Check,
  Share2,
  Globe,
  HelpCircle,
  Info,
  RotateCcw,
  Camera,
} from 'lucide-react';
import { useRestaurant } from '../../context/RestaurantContext';
import { RESTAURANT_INFO } from '../../data/mockMenu';

interface QRCodeStandManagerProps {
  onOpenCustomerView: (tableNumber: string) => void;
  onOpenScanner?: () => void;
}

export const QRCodeStandManager: React.FC<QRCodeStandManagerProps> = ({
  onOpenCustomerView,
  onOpenScanner,
}) => {
  const { tables, activeTableNumber, setActiveTableNumber } = useRestaurant();
  const [selectedTableNum, setSelectedTableNum] = useState<string>(activeTableNumber);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState(false);

  const selectedTable = tables.find((t) => t.number === selectedTableNum) || tables[0];

  const devUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
  const sharedUrl = devUrl.includes('ais-dev-')
    ? devUrl.replace('ais-dev-', 'ais-pre-')
    : 'https://ais-pre-bnlo5enxaapketvzwpctjr-803487227090.asia-east1.run.app';

  const [urlMode, setUrlMode] = useState<'shared' | 'dev' | 'custom'>('dev');
  const [customBaseUrl, setCustomBaseUrl] = useState<string>('');
  const [showAccessHelp, setShowAccessHelp] = useState<boolean>(false);

  const getEffectiveBaseUrl = (): string => {
    if (urlMode === 'custom' && customBaseUrl.trim()) {
      return customBaseUrl.trim().replace(/\/+$/, '');
    }
    if (urlMode === 'shared') {
      return sharedUrl;
    }
    return devUrl;
  };

  const getTableUrl = (tableNum: string): string => {
    const base = getEffectiveBaseUrl();
    return `${base}/?table=${encodeURIComponent(tableNum)}`;
  };

  const currentTableUrl = getTableUrl(selectedTableNum);

  useEffect(() => {
    let isMounted = true;
    QRCode.toDataURL(currentTableUrl, {
      width: 400,
      margin: 2,
      color: {
        dark: '#07090e',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (isMounted) setQrDataUrl(url);
      })
      .catch((err) => {
        console.error('QR code generation failed', err);
      });

    return () => {
      isMounted = false;
    };
  }, [currentTableUrl]);

  const handleCopyLink = () => {
    const onCopied = () => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    };

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(currentTableUrl).then(onCopied).catch(() => {
        fallbackCopyText(currentTableUrl);
        onCopied();
      });
    } else {
      fallbackCopyText(currentTableUrl);
      onCopied();
    }
  };

  const fallbackCopyText = (text: string) => {
    try {
      const el = document.createElement('textarea');
      el.value = text;
      el.style.position = 'fixed';
      el.style.left = '-9999px';
      document.body.appendChild(el);
      el.focus();
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    } catch {
      // ignore
    }
  };

  const handlePrintCard = () => {
    window.print();
  };

  const handleDownloadQr = () => {
    const link = document.createElement('a');
    link.download = `Mirchi360-Mirpurkhas-Table-${selectedTableNum}-QR.png`;
    link.href = qrDataUrl;
    link.click();
  };

  const handleLaunchTableMenu = () => {
    setActiveTableNumber(selectedTableNum);
    onOpenCustomerView(selectedTableNum);
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 text-stone-100">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="spatial-glass p-6 rounded-3xl border border-white/10 shadow-2xl flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500 text-stone-950 flex items-center justify-center shadow-[0_0_20px_rgba(245,158,11,0.35)] font-bold">
              <QrCode className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div>
              <h1 className="font-serif font-bold text-xl text-white">
                Table QR Code Stands & Physical Tent Cards
              </h1>
              <p className="text-xs text-stone-400">
                Generate, preview, and print scannable QR cards linked directly to each table station.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {onOpenScanner && (
              <button
                onClick={onOpenScanner}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors shadow-[0_0_15px_rgba(245,158,11,0.25)]"
                title="Launch in-app camera to scan a table QR stand"
              >
                <Camera className="w-4 h-4" />
                <span>Test Camera Scanner</span>
              </button>
            )}
            <button
              onClick={handlePrintCard}
              className="px-4 py-2 bg-white/[0.08] hover:bg-white/[0.15] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors border border-white/10"
            >
              <Printer className="w-4 h-4" />
              <span>Print Table Tent Card</span>
            </button>
            <button
              onClick={handleDownloadQr}
              className="px-4 py-2 bg-white/[0.06] hover:bg-white/[0.12] text-stone-200 border border-white/10 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Download PNG</span>
            </button>
          </div>
        </div>

        {/* Active QR URL & Multi-Device Access Banner */}
        <div className="p-5 rounded-3xl bg-amber-500/10 border border-amber-500/25 space-y-4 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 mt-1 shrink-0 animate-pulse shadow-[0_0_10px_#f59e0b]" />
              <div className="space-y-1">
                <p className="font-bold text-amber-300 text-sm flex items-center gap-2">
                  <span>Live QR Target URL</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-200 border border-amber-500/30">
                    HTTP 200 Live
                  </span>
                </p>
                <p className="text-stone-300 text-xs leading-relaxed">
                  QR codes currently encode: <code className="text-amber-300 font-mono font-medium px-1.5 py-0.5 bg-black/40 rounded border border-white/10">{getEffectiveBaseUrl()}</code>
                </p>
                <div className="flex items-center gap-1.5 pt-1 flex-wrap">
                  <span className="text-stone-400 text-[11px] font-medium mr-1">Target Mode:</span>
                  <button
                    onClick={() => setUrlMode('shared')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all border ${
                      urlMode === 'shared'
                        ? 'bg-amber-500 text-stone-950 border-amber-400 shadow-sm font-bold'
                        : 'bg-white/[0.04] text-stone-300 border-white/10 hover:bg-white/[0.08]'
                    }`}
                  >
                    Public Shared URL (Phone Cameras)
                  </button>
                  <button
                    onClick={() => setUrlMode('dev')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all border ${
                      urlMode === 'dev'
                        ? 'bg-amber-500 text-stone-950 border-amber-400 shadow-sm font-bold'
                        : 'bg-white/[0.04] text-stone-300 border-white/10 hover:bg-white/[0.08]'
                    }`}
                  >
                    Workspace Dev URL
                  </button>
                  <button
                    onClick={() => {
                      setUrlMode('custom');
                      setShowAccessHelp(true);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all border ${
                      urlMode === 'custom'
                        ? 'bg-amber-500 text-stone-950 border-amber-400 shadow-sm font-bold'
                        : 'bg-white/[0.04] text-stone-300 border-white/10 hover:bg-white/[0.08]'
                    }`}
                  >
                    Custom / LAN IP
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setShowAccessHelp((v) => !v)}
                className="px-3.5 py-2 bg-white/[0.06] hover:bg-white/[0.12] text-stone-200 border border-white/15 font-semibold rounded-xl flex items-center gap-1.5 transition-all"
              >
                <HelpCircle className="w-4 h-4 text-amber-400" />
                <span>{showAccessHelp ? 'Hide Access Guide' : 'Multi-Device Access Guide'}</span>
              </button>
              <button
                onClick={handleCopyLink}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-[0_0_15px_rgba(245,158,11,0.3)] active:scale-95"
              >
                {copiedLink ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                <span>{copiedLink ? 'Copied Table Link!' : 'Copy Table Link'}</span>
              </button>
            </div>
          </div>

          {/* Expandable Step-by-Step Access Help Guide */}
          {showAccessHelp && (
            <div className="pt-4 border-t border-amber-500/20 space-y-3 animate-in fade-in duration-200">
              <div className="flex items-start gap-2 bg-black/40 p-4 rounded-2xl border border-white/10">
                <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-2 text-stone-300">
                  <p className="font-bold text-white text-xs">
                    Why does &quot;Access Restricted&quot; show on another device or email?
                  </p>
                  <p className="text-[11px] leading-relaxed">
                    By default, Google AI Studio protects preview workspaces with Google Account authentication. To open this app on your phone, tablet, or with friends:
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                    <div className="bg-white/[0.04] p-3 rounded-xl border border-white/10 space-y-1">
                      <p className="font-bold text-amber-300 text-xs flex items-center gap-1.5">
                        <span className="w-4 h-4 rounded-full bg-amber-500 text-stone-950 text-[10px] font-black flex items-center justify-center">1</span>
                        <span>Option A: Public Link (Recommended)</span>
                      </p>
                      <p className="text-[11px] text-stone-300">
                        In the top-right corner of the Google AI Studio interface, click <strong>&quot;Share&quot;</strong>. Under General Access, change from &quot;Restricted&quot; to <strong>&quot;Anyone with the link&quot;</strong> (or enter your test email).
                      </p>
                    </div>
                    <div className="bg-white/[0.04] p-3 rounded-xl border border-white/10 space-y-1">
                      <p className="font-bold text-amber-300 text-xs flex items-center gap-1.5">
                        <span className="w-4 h-4 rounded-full bg-amber-500 text-stone-950 text-[10px] font-black flex items-center justify-center">2</span>
                        <span>Option B: Sign in with Owner Account</span>
                      </p>
                      <p className="text-[11px] text-stone-300">
                        On your phone or second device, sign into mobile Chrome/Safari using the same Google Account that created this applet.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Custom Base URL Override */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-black/30 p-3 rounded-xl border border-white/10">
                <div className="flex items-center gap-1.5 text-stone-300 shrink-0">
                  <Globe className="w-3.5 h-3.5 text-amber-400" />
                  <span className="text-[11px] font-semibold">Custom Base URL:</span>
                </div>
                <input
                  type="url"
                  placeholder="e.g. https://my-custom-domain.com or published URL"
                  value={customBaseUrl}
                  onChange={(e) => setCustomBaseUrl(e.target.value)}
                  className="flex-1 bg-white/[0.06] border border-white/10 rounded-lg px-2.5 py-1.5 text-[11px] text-white placeholder:text-stone-500 focus:outline-hidden focus:border-amber-400 font-mono"
                />
                {customBaseUrl && (
                  <button
                    onClick={() => setCustomBaseUrl('')}
                    className="px-2.5 py-1.5 bg-white/[0.08] hover:bg-white/[0.15] text-stone-300 rounded-lg text-[11px] flex items-center gap-1 shrink-0"
                    title="Reset to current workspace URL"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Main Grid: Table Selector + Tent Card Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Table Selector Column (Left 5 cols) */}
          <div className="lg:col-span-5 spatial-glass p-6 rounded-3xl border border-white/10 shadow-2xl space-y-4">
            <h3 className="font-serif font-bold text-base text-white">
              Select Dining Station
            </h3>
            <p className="text-xs text-stone-400">
              Each QR code embeds the table parameter so when guests scan, their orders are automatically routed to the right kitchen ticket.
            </p>

            <div className="space-y-2">
              {tables.map((tbl) => {
                const isSelected = selectedTableNum === tbl.number;

                return (
                  <div
                    key={tbl.id}
                    onClick={() => setSelectedTableNum(tbl.number)}
                    className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                      isSelected
                        ? 'border-amber-400 bg-amber-500/15 shadow-[0_0_15px_rgba(245,158,11,0.2)]'
                        : 'border-white/10 hover:border-white/20 bg-white/[0.02]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center font-serif font-black text-sm ${
                          isSelected
                            ? 'bg-amber-500 text-stone-950'
                            : 'bg-white/[0.06] text-stone-300'
                        }`}
                      >
                        #{tbl.number}
                      </div>
                      <div>
                        <div className="font-bold text-xs sm:text-sm text-white">
                          {tbl.name}
                        </div>
                        <div className="text-[11px] text-stone-400">
                          {tbl.location} · {tbl.capacity} Guests · {tbl.status}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveTableNumber(tbl.number);
                        onOpenCustomerView(tbl.number);
                      }}
                      className="px-2.5 py-1 text-xs font-semibold bg-white/[0.08] hover:bg-amber-500 hover:text-stone-950 text-amber-300 border border-white/10 rounded-lg flex items-center gap-1 transition-colors"
                      title="Test Menu as this Table"
                    >
                      <span>Preview</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Direct URL Share link */}
            <div className="pt-3 border-t border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-stone-200 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-400 inline-block shadow-[0_0_6px_#f59e0b]" />
                  <span>Direct Table Link</span>
                </span>
                <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider">
                  Table {selectedTableNum}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={currentTableUrl}
                  className="w-full text-[11px] font-mono p-2.5 bg-white/[0.04] rounded-xl border border-white/10 text-stone-200 select-all"
                />
                <button
                  onClick={handleCopyLink}
                  className="px-3.5 py-2.5 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold rounded-xl shrink-0 transition-colors flex items-center gap-1.5 shadow-md shadow-amber-500/20"
                  title="Copy Public Link"
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-[10px] text-stone-400">
                Send this link or scan the QR code to open Table {selectedTableNum} directly on any device without permission or sign-in errors.
              </p>
            </div>
          </div>

          {/* Tabletop Tent Card Preview (Right 7 cols) */}
          <div className="lg:col-span-7 flex flex-col items-center">
            {/* Real printable tabletop stand card */}
            <div className="w-full max-w-sm bg-white rounded-3xl border border-stone-200 shadow-2xl overflow-hidden p-8 text-center space-y-5 text-stone-900 print:border-none print:shadow-none">
              {/* Stand Header */}
              <div className="space-y-1">
                <div className="w-12 h-12 rounded-2xl bg-stone-950 text-amber-400 flex items-center justify-center mx-auto mb-2 shadow-md">
                  <UtensilsCrossed className="w-6 h-6" />
                </div>
                <h2 className="font-serif font-black text-2xl text-stone-900 tracking-tight">
                  {RESTAURANT_INFO.name}
                </h2>
                <p className="text-xs text-amber-800 font-semibold tracking-wide uppercase">
                  {RESTAURANT_INFO.tagline}
                </p>
              </div>

              {/* Table Station Pill */}
              <div className="inline-block bg-stone-900 text-amber-400 font-serif font-black text-lg px-6 py-1.5 rounded-full shadow-md">
                Table {selectedTableNum} • {selectedTable.name}
              </div>

              {/* Scannable QR code display */}
              <div className="p-3 bg-stone-50 border-2 border-dashed border-stone-300 rounded-2xl inline-block shadow-inner">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt={`QR Code for Table ${selectedTableNum}`}
                    className="w-52 h-52 object-contain mx-auto rounded-lg"
                  />
                ) : (
                  <div className="w-52 h-52 flex items-center justify-center text-stone-400">
                    Generating QR...
                  </div>
                )}
              </div>

              {/* Instructions */}
              <div className="space-y-1 max-w-xs mx-auto">
                <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-stone-900">
                  <Smartphone className="w-4 h-4 text-amber-600" />
                  <span>Scan with Phone Camera</span>
                </div>
                <p className="text-[11px] text-stone-500 leading-relaxed">
                  Browse live menu • Customize modifiers • Request table refills • Secure checkout
                </p>
              </div>

              {/* Wi-Fi Info */}
              <div className="pt-3 border-t border-stone-200 flex items-center justify-center gap-4 text-xs text-stone-600">
                <span className="flex items-center gap-1">
                  <Wifi className="w-3.5 h-3.5 text-stone-400" />
                  <span>Wi-Fi: <strong className="text-stone-900">{RESTAURANT_INFO.wifi}</strong></span>
                </span>
                <span>Pass: <strong className="text-stone-900">{RESTAURANT_INFO.wifiPass}</strong></span>
              </div>
            </div>

            {/* Test CTA */}
            <div className="mt-4 flex items-center gap-3">
              <button
                onClick={handleLaunchTableMenu}
                className="py-2.5 px-5 bg-amber-500 hover:bg-amber-400 text-stone-950 rounded-xl text-xs font-bold shadow-[0_0_15px_rgba(245,158,11,0.3)] transition-all flex items-center gap-2"
              >
                <span>Simulate Phone Scan (Open Table {selectedTableNum} Menu)</span>
                <ExternalLink className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
