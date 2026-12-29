import React, { useEffect, useRef, useState, useCallback } from 'react';
import jsQR from 'jsqr';
import {
  Camera,
  X,
  FlipHorizontal,
  Upload,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  Smartphone,
  MapPin,
  RefreshCw,
} from 'lucide-react';
import { useRestaurant } from '../../context/RestaurantContext';

interface QRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTableScanned?: (tableNumber: string) => void;
}

export const QRScannerModal: React.FC<QRScannerModalProps> = ({
  isOpen,
  onClose,
  onTableScanned,
}) => {
  const { tables, setActiveTableNumber } = useRestaurant();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animFrameRef = useRef<number | null>(null);

  const [hasCamera, setHasCamera] = useState<boolean>(true);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scannedResult, setScannedResult] = useState<{
    tableNumber: string;
    rawText: string;
  } | null>(null);

  // Play audio scan beep
  const playScanBeep = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.15);
    } catch {
      // AudioContext blocked
    }
  };

  const parseTableFromUrl = (rawText: string): string | null => {
    try {
      // 1. If it's a full URL
      if (rawText.startsWith('http://') || rawText.startsWith('https://')) {
        const url = new URL(rawText);
        const tableParam = url.searchParams.get('table');
        if (tableParam) return tableParam;
      }
      // 2. Query param format (e.g. "?table=3" or "table=3")
      if (rawText.includes('table=')) {
        const match = rawText.match(/table=([^&]+)/i);
        if (match && match[1]) return decodeURIComponent(match[1]);
      }
      // 3. Direct number format ("Table 4" or "4")
      const numMatch = rawText.match(/^(?:table\s*)?([0-9]+|bar\s*[0-9]+)$/i);
      if (numMatch && numMatch[1]) {
        return numMatch[1].trim();
      }
    } catch {
      // fallback
    }
    return null;
  };

  const handleDetectedCode = useCallback(
    (codeData: string) => {
      const detectedTable = parseTableFromUrl(codeData);
      playScanBeep();

      if (detectedTable) {
        setScannedResult({ tableNumber: detectedTable, rawText: codeData });
        setActiveTableNumber(detectedTable);
        if (onTableScanned) onTableScanned(detectedTable);
        setTimeout(() => {
          onClose();
        }, 1200);
      } else {
        setScannedResult({ tableNumber: 'Unknown', rawText: codeData });
      }
    },
    [setActiveTableNumber, onTableScanned, onClose]
  );

  // Scan video frame with jsQR
  const scanFrame = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    if (video.readyState === video.HAVE_ENOUGH_DATA && ctx) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: 'attemptBoth',
      });

      if (code && code.data) {
        handleDetectedCode(code.data);
        return; // stop scanning after detect
      }
    }

    animFrameRef.current = requestAnimationFrame(scanFrame);
  }, [handleDetectedCode]);

  // Start Camera
  useEffect(() => {
    if (!isOpen) {
      // cleanup stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
      setScannedResult(null);
      setCameraError(null);
      setIsScanning(false);
      return;
    }

    setScannedResult(null);
    setCameraError(null);

    let isMounted = true;

    async function initCamera() {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error('Camera API is not supported on this browser or connection.');
        }

        let stream: MediaStream | null = null;
        let lastErr: unknown = null;

        // Tier 1: Try with ideal facingMode and HD resolution
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: { ideal: facingMode },
              width: { ideal: 1280 },
              height: { ideal: 720 },
            },
            audio: false,
          });
        } catch (e1) {
          lastErr = e1;
          // Tier 2: Try with basic facingMode
          try {
            stream = await navigator.mediaDevices.getUserMedia({
              video: { facingMode },
              audio: false,
            });
          } catch (e2) {
            lastErr = e2;
            // Tier 3: Any available video camera (webcam, laptop camera, etc.)
            try {
              stream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: false,
              });
            } catch (e3) {
              lastErr = e3;
            }
          }
        }

        if (!stream) {
          throw lastErr || new Error('No compatible camera found.');
        }

        if (!isMounted) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.setAttribute('playsinline', 'true');
          videoRef.current.muted = true;
          try {
            await videoRef.current.play();
          } catch {
            // Autoplay policy might require silent playback
          }
          setIsScanning(true);
          animFrameRef.current = requestAnimationFrame(scanFrame);
        }
      } catch (err: unknown) {
        console.warn('Camera error:', err);
        if (isMounted) {
          setHasCamera(false);
          const msg =
            err instanceof Error ? err.message : 'Unable to access camera permissions.';
          setCameraError(msg);
        }
      }
    }

    initCamera();

    return () => {
      isMounted = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
    };
  }, [isOpen, facingMode, scanFrame]);

  // File Upload Decoder Fallback
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imgData.data, imgData.width, imgData.height);
        if (code && code.data) {
          handleDetectedCode(code.data);
        } else {
          setCameraError('No QR code detected in this photo. Please try another image.');
        }
      }
    };
    img.src = URL.createObjectURL(file);
  };

  const handleManualStationSelect = (tableNum: string) => {
    playScanBeep();
    setActiveTableNumber(tableNum);
    setScannedResult({ tableNumber: tableNum, rawText: `manual:table=${tableNum}` });
    if (onTableScanned) onTableScanned(tableNum);
    setTimeout(() => {
      onClose();
    }, 800);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-xl animate-in fade-in duration-200">
      <div className="relative w-full max-w-md spatial-glass rounded-3xl border border-white/15 p-6 shadow-2xl overflow-hidden space-y-4">
        {/* Ambient Top Glow */}
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-amber-500 via-amber-300 to-amber-500 shadow-[0_0_20px_#f59e0b]" />

        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-400 flex items-center justify-center shadow-[0_0_12px_rgba(245,158,11,0.25)]">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-base text-white tracking-tight">
                Scan Table QR Code
              </h3>
              <p className="text-[11px] text-stone-400">
                Point your camera at a table tent card or upload a QR image
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-stone-300 hover:text-white flex items-center justify-center transition-colors"
            aria-label="Close scanner"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Camera Viewport Frame */}
        <div className="relative w-full aspect-square bg-stone-900 rounded-2xl overflow-hidden border border-white/10 flex items-center justify-center shadow-inner">
          {/* Live Video */}
          <video
            ref={videoRef}
            className="w-full h-full object-cover"
            playsInline
            muted
          />
          <canvas ref={canvasRef} className="hidden" />

          {/* Scanned Success Overlay */}
          {scannedResult ? (
            <div className="absolute inset-0 bg-emerald-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center space-y-3 animate-in zoom-in-95 duration-150">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-400/40 flex items-center justify-center shadow-[0_0_30px_#10b981]">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <div>
                <p className="text-xs uppercase font-bold text-emerald-300 tracking-wider">
                  QR Code Verified
                </p>
                <h4 className="font-serif font-black text-2xl text-white mt-0.5">
                  Connected to Table {scannedResult.tableNumber}
                </h4>
                <p className="text-[11px] text-stone-300 mt-1">
                  Loading menu & table station...
                </p>
              </div>
            </div>
          ) : cameraError ? (
            /* Error / Permission Fallback View */
            <div className="absolute inset-0 bg-stone-900/95 p-6 flex flex-col items-center justify-center text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center justify-center">
                <AlertCircle className="w-6 h-6" />
              </div>
              <p className="text-xs font-bold text-amber-300">
                Camera Access Unavailable
              </p>
              <p className="text-[11px] text-stone-400 max-w-xs leading-relaxed">
                {cameraError}
              </p>
              <label className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold rounded-xl cursor-pointer flex items-center gap-1.5 transition-colors shadow-md shadow-amber-500/20">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload QR Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          ) : (
            /* Active Scanner Reticle & Laser Sweep Animation */
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              {/* Corner framing brackets */}
              <div className="w-48 h-48 border-2 border-amber-400/80 rounded-2xl relative shadow-[0_0_25px_rgba(245,158,11,0.3)]">
                <div className="absolute -top-1 -left-1 w-5 h-5 border-t-4 border-l-4 border-amber-400" />
                <div className="absolute -top-1 -right-1 w-5 h-5 border-t-4 border-r-4 border-amber-400" />
                <div className="absolute -bottom-1 -left-1 w-5 h-5 border-b-4 border-l-4 border-amber-400" />
                <div className="absolute -bottom-1 -right-1 w-5 h-5 border-b-4 border-r-4 border-amber-400" />

                {/* Laser scan line */}
                <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-amber-400 to-transparent shadow-[0_0_12px_#f59e0b] animate-bounce" />
              </div>

              <div className="absolute bottom-3 text-center">
                <span className="px-3 py-1 rounded-full text-[10px] font-semibold bg-stone-950/70 text-stone-300 backdrop-blur-md border border-white/10">
                  Align QR Code within frame
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Camera Controls & Photo Upload Option */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <label className="flex-1 py-2 px-3 bg-white/[0.05] hover:bg-white/[0.1] text-stone-200 border border-white/10 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors">
            <Upload className="w-3.5 h-3.5 text-amber-400" />
            <span>Upload QR Image</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          <button
            onClick={() =>
              setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'))
            }
            className="py-2 px-3 bg-white/[0.05] hover:bg-white/[0.1] text-stone-200 border border-white/10 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
            title="Flip Camera"
          >
            <FlipHorizontal className="w-3.5 h-3.5 text-amber-400" />
            <span>Flip</span>
          </button>
        </div>

        {/* Quick Station Switcher (Direct testing helper) */}
        <div className="pt-3 border-t border-white/10 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-stone-300 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-amber-400" />
              <span>Direct Station Quick-Select:</span>
            </span>
            <span className="text-[10px] text-stone-500">1-click test</span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {tables.map((t) => (
              <button
                key={t.id}
                onClick={() => handleManualStationSelect(t.number)}
                className="px-2.5 py-1 text-xs font-bold bg-white/[0.04] hover:bg-amber-500 hover:text-stone-950 text-stone-300 rounded-lg border border-white/10 transition-colors shrink-0"
              >
                #{t.number}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
