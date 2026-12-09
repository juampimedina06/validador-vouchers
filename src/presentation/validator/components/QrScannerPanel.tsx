import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { Camera, CameraOff, RefreshCw, ScanLine } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

interface QrScannerPanelProps {
  paused: boolean;
  onScan: (decodedText: string) => void;
}

interface NativeBarcodeResult {
  rawValue?: string;
}

interface NativeBarcodeDetector {
  detect(source: HTMLVideoElement): Promise<NativeBarcodeResult[]>;
}

interface NativeBarcodeDetectorConstructor {
  new (options?: { formats?: string[] }): NativeBarcodeDetector;
  getSupportedFormats?: () => Promise<string[]>;
}

const SCANNER_ELEMENT_ID = 'qr-scanner-region';

async function createNativeQrDetector(): Promise<NativeBarcodeDetector | null> {
  if (typeof window === 'undefined' || !('BarcodeDetector' in window)) {
    return null;
  }

  const DetectorCtor = (
    window as unknown as { BarcodeDetector?: NativeBarcodeDetectorConstructor }
  ).BarcodeDetector;
  if (!DetectorCtor) return null;

  try {
    if (typeof DetectorCtor.getSupportedFormats === 'function') {
      const formats = await DetectorCtor.getSupportedFormats();
      if (!formats.includes('qr_code')) return null;
    }
    return new DetectorCtor({ formats: ['qr_code'] });
  } catch {
    return null;
  }
}

export function QrScannerPanel({ paused, onScan }: QrScannerPanelProps) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const nativeVideoRef = useRef<HTMLVideoElement | null>(null);
  const nativeStreamRef = useRef<MediaStream | null>(null);
  const scanTimerRef = useRef<number | null>(null);
  const runIdRef = useRef(0);
  const pausedRef = useRef(paused);
  const onScanRef = useRef(onScan);
  const lastScanRef = useRef<{ text: string; at: number }>({ text: '', at: 0 });

  const [usingNativeVideo, setUsingNativeVideo] = useState(false);
  const [cameraState, setCameraState] = useState<'starting' | 'active' | 'stopped' | 'error'>(
    'starting',
  );
  const [cameraError, setCameraError] = useState<string | null>(null);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  const emitScan = useCallback((decodedText: string) => {
    if (pausedRef.current) return;

    const now = Date.now();
    const cleaned = decodedText.trim();
    if (!cleaned) return;

    // Evita lecturas duplicadas del mismo frame en menos de 2 segundos.
    if (lastScanRef.current.text === cleaned && now - lastScanRef.current.at < 2000) {
      return;
    }

    lastScanRef.current = { text: cleaned, at: now };
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(50);
    }
    onScanRef.current(cleaned);
  }, []);

  const stopCamera = useCallback(async () => {
    runIdRef.current += 1;

    if (scanTimerRef.current !== null) {
      window.clearTimeout(scanTimerRef.current);
      scanTimerRef.current = null;
    }

    if (nativeStreamRef.current) {
      for (const track of nativeStreamRef.current.getTracks()) {
        track.stop();
      }
      nativeStreamRef.current = null;
    }

    if (nativeVideoRef.current) {
      nativeVideoRef.current.srcObject = null;
    }

    const instance = scannerRef.current;
    if (instance) {
      try {
        if (instance.isScanning) {
          await instance.stop();
        }
        instance.clear();
      } catch {
        // Ignora errores de limpieza si el DOM ya cambio.
      } finally {
        scannerRef.current = null;
      }
    }
  }, []);

  const startNativeScanner = useCallback(
    async (detector: NativeBarcodeDetector, currentRunId: number) => {
      if (!navigator.mediaDevices?.getUserMedia) {
        return false;
      }

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: 'environment' },
        });
      }

      if (runIdRef.current !== currentRunId) {
        for (const track of stream.getTracks()) track.stop();
        return true;
      }

      nativeStreamRef.current = stream;

      const [videoTrack] = stream.getVideoTracks();
      if (videoTrack && typeof videoTrack.applyConstraints === 'function') {
        try {
          await videoTrack.applyConstraints({
            advanced: [{ focusMode: 'continuous' } as MediaTrackConstraintSet],
          });
        } catch {
          // Ignora silenciosamente si la camara no expone focusMode.
        }
      }

      setUsingNativeVideo(true);

      const videoEl = nativeVideoRef.current;
      if (!videoEl) {
        return false;
      }

      videoEl.srcObject = stream;
      await videoEl.play();

      if (runIdRef.current !== currentRunId) {
        return true;
      }

      setCameraState('active');

      const scanLoop = async () => {
        if (runIdRef.current !== currentRunId) return;

        if (!pausedRef.current && videoEl.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
          try {
            const barcodes = await detector.detect(videoEl);
            const firstValue = barcodes.find((item) => item.rawValue?.trim())?.rawValue;
            if (firstValue) {
              emitScan(firstValue);
            }
          } catch {
            // Ignora fallos puntuales de un frame mientras la camara ajusta foco.
          }
        }

        if (runIdRef.current === currentRunId) {
          scanTimerRef.current = window.setTimeout(() => {
            void scanLoop();
          }, 80);
        }
      };

      void scanLoop();
      return true;
    },
    [emitScan],
  );

  const startCamera = useCallback(async () => {
    await stopCamera();
    const currentRunId = runIdRef.current;

    setCameraState('starting');
    setCameraError(null);

    try {
      const nativeDetector = await createNativeQrDetector();
      if (nativeDetector) {
        const startedNative = await startNativeScanner(nativeDetector, currentRunId);
        if (startedNative) return;
      }

      if (runIdRef.current !== currentRunId) return;

      setUsingNativeVideo(false);

      const html5QrCode = new Html5Qrcode(SCANNER_ELEMENT_ID, {
        verbose: false,
        formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
        useBarCodeDetectorIfSupported: false,
      });
      scannerRef.current = html5QrCode;

      await html5QrCode.start(
        { facingMode: 'environment' },
        {
          fps: 15,
          disableFlip: true,
        },
        (decodedText) => emitScan(decodedText),
        () => {
          // Errores frame-a-frame cuando no hay QR visible: se ignoran.
        },
      );

      if (runIdRef.current !== currentRunId) {
        await stopCamera();
        return;
      }

      try {
        await html5QrCode.applyVideoConstraints({
          advanced: [{ focusMode: 'continuous' } as MediaTrackConstraintSet],
        });
      } catch {
        // Ignora silenciosamente si el navegador no soporta focusMode.
      }

      setCameraState('active');
    } catch (err) {
      if (runIdRef.current !== currentRunId) return;
      const message =
        err instanceof Error && err.message.toLowerCase().includes('permission')
          ? 'Permiso de camara denegado. Habilitalo en el navegador o ingresa el codigo manualmente.'
          : 'No se pudo iniciar la camara (requiere HTTPS o permisos activos). Podes ingresar el codigo manualmente abajo.';
      setCameraError(message);
      setCameraState('error');
    }
  }, [emitScan, startNativeScanner, stopCamera]);

  useEffect(() => {
    void startCamera();
    return () => {
      void stopCamera();
    };
  }, [startCamera, stopCamera]);

  const handleToggleCamera = async () => {
    if (cameraState === 'active') {
      await stopCamera();
      setCameraState('stopped');
      return;
    }
    await startCamera();
  };

  return (
    <section className="tb-mineral-surface tb-mineral-surface-gold rounded-2xl p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ScanLine className="h-4 w-4 text-champagne-gold" />
          <h2 className="font-display text-sm font-bold text-platinum">Escanear codigo QR</h2>
        </div>

        <button
          type="button"
          onClick={() => void handleToggleCamera()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal bg-mineral-field px-2.5 py-1.5 text-xs font-medium text-ash transition-colors hover:border-champagne-gold/40 hover:text-platinum"
        >
          {cameraState === 'active' ? (
            <>
              <CameraOff className="h-3.5 w-3.5" />
              <span>Pausar</span>
            </>
          ) : (
            <>
              <Camera className="h-3.5 w-3.5" />
              <span>Activar</span>
            </>
          )}
        </button>
      </div>

      <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-charcoal bg-obsidian">
        <video
          ref={nativeVideoRef}
          playsInline
          muted
          autoPlay
          className={
            usingNativeVideo
              ? 'h-full w-full object-cover'
              : 'pointer-events-none absolute inset-0 h-full w-full object-cover opacity-0'
          }
        />

        <div
          id={SCANNER_ELEMENT_ID}
          className={usingNativeVideo ? 'hidden' : 'h-full w-full'}
        />

        {cameraState === 'active' && !paused && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="relative h-56 w-56">
              <span className="absolute left-0 top-0 h-7 w-7 rounded-tl-xl border-l-4 border-t-4 border-champagne-gold" />
              <span className="absolute right-0 top-0 h-7 w-7 rounded-tr-xl border-r-4 border-t-4 border-champagne-gold" />
              <span className="absolute bottom-0 left-0 h-7 w-7 rounded-bl-xl border-b-4 border-l-4 border-champagne-gold" />
              <span className="absolute bottom-0 right-0 h-7 w-7 rounded-br-xl border-b-4 border-r-4 border-champagne-gold" />
            </div>
          </div>
        )}

        {cameraState === 'starting' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-obsidian/90 p-6 text-center">
            <RefreshCw className="h-6 w-6 animate-spin text-champagne-gold" />
            <p className="text-xs font-medium text-ash">Iniciando camara...</p>
          </div>
        )}

        {cameraState === 'stopped' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-obsidian/95 p-6 text-center">
            <CameraOff className="h-8 w-8 text-ash-muted" />
            <p className="text-xs text-ash">Camara pausada</p>
            <button
              type="button"
              onClick={() => void startCamera()}
              className="tb-btn-electrum rounded-xl px-4 py-2 text-xs font-bold"
            >
              Reanudar escaner
            </button>
          </div>
        )}

        {cameraState === 'error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-obsidian/95 p-6 text-center">
            <CameraOff className="h-8 w-8 text-champagne-gold/80" />
            <p className="text-xs leading-relaxed text-ash">{cameraError}</p>
            <button
              type="button"
              onClick={() => void startCamera()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-champagne-gold/40 bg-mineral-field px-3.5 py-2 text-xs font-semibold text-gold-light transition-colors hover:border-champagne-gold"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Reintentar camara</span>
            </button>
          </div>
        )}
      </div>

      <p className="mt-2.5 text-center text-[11px] text-ash">
        Apunta al QR del pasajero o conductor para previsualizar el beneficio antes de canjearlo.
      </p>
    </section>
  );
}
