import { useCallback, useEffect, useRef, useState } from "react";

export const ScannerPanel = ({ onScanSuccess }) => {
  const scannerRef = useRef(null);
  const readerRef = useRef(null);
  const mountedRef = useRef(false);
  const startRequestRef = useRef(0);
  const [error, setError] = useState("");
  const [isStarting, setIsStarting] = useState(true);
  const [isScanning, setIsScanning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const stopScanner = useCallback(async () => {
    const scanner = scannerRef.current;

    if (scanner) {
      try {
        if (scanner.isScanning) {
          await scanner.stop();
        }
      } catch (_error) {
        // Ignore stop failures during teardown or camera handoff.
      }

      try {
        await scanner.clear();
      } catch (_error) {
        // Ignore clear failures when the container is already detached.
      }

      scannerRef.current = null;
    }

    if (readerRef.current) {
      readerRef.current.innerHTML = "";
    }

    if (mountedRef.current) {
      setIsScanning(false);
      setIsStarting(false);
    }
  }, []);

  const startScanner = useCallback(async () => {
    const requestId = startRequestRef.current + 1;
    startRequestRef.current = requestId;
    setError("");
    setIsStarting(true);
    setIsPaused(false);

    const { Html5Qrcode } = await import("html5-qrcode");

    await stopScanner();

    if (!mountedRef.current || startRequestRef.current !== requestId) {
      return;
    }

    const scanner = new Html5Qrcode("student-qr-reader", {
      verbose: false,
    });
    scannerRef.current = scanner;

    const handleSuccess = async (decodedText) => {
      if (!mountedRef.current) {
        return;
      }

      await stopScanner();

      if (mountedRef.current && startRequestRef.current === requestId) {
        setIsPaused(true);
      }

      try {
        await onScanSuccess(decodedText);
      } catch (scanHandlerError) {
        if (mountedRef.current) {
          setError(scanHandlerError.message || "Could not process scanned QR code");
          setIsPaused(false);
        }
      }
    };

    try {
      await scanner.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 240, height: 240 },
          aspectRatio: 1,
        },
        handleSuccess,
        () => {}
      );

      if (mountedRef.current) {
        if (startRequestRef.current !== requestId) {
          await stopScanner();
          return;
        }
        setIsScanning(true);
        setIsStarting(false);
      }

      return;
    } catch (_primaryError) {
      try {
        const cameras = await Html5Qrcode.getCameras();

        if (!cameras.length) {
          throw new Error("No camera devices were found");
        }

        await scanner.start(
          cameras[0].id,
          {
            fps: 10,
            qrbox: { width: 240, height: 240 },
            aspectRatio: 1,
          },
          handleSuccess,
          () => {}
        );

        if (mountedRef.current) {
          if (startRequestRef.current !== requestId) {
            await stopScanner();
            return;
          }
          setIsScanning(true);
          setIsStarting(false);
        }
      } catch (scanError) {
        if (mountedRef.current) {
          setError(scanError.message || "Unable to access webcam for QR scanning");
          setIsStarting(false);
          setIsScanning(false);
        }
      }
    }
  }, [onScanSuccess, stopScanner]);

  useEffect(() => {
    mountedRef.current = true;
    startScanner();

    return () => {
      startRequestRef.current += 1;
      mountedRef.current = false;
      stopScanner();
    };
  }, [startScanner, stopScanner]);

  return (
    <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center shrink-0">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 text-violet-600 dark:text-violet-400">
              <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2" />
              <rect x="7" y="7" width="10" height="10" rx="1" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900 dark:text-white">QR Scanner</p>
            <p className="text-xs text-gray-500 dark:text-slate-400">
              {isScanning
                ? "Scanning active - align QR to the frame"
                : isPaused
                  ? "Scan complete - press Restart to scan again"
                  : "Position the student QR code in view"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={startScanner}
          disabled={isStarting}
          className="rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isStarting ? "Starting..." : "Restart"}
        </button>
      </div>

      <div className="p-4">
        <div className="rounded-xl border border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-800 p-3">
          <div
            id="student-qr-reader"
            ref={readerRef}
            className="min-h-[320px] overflow-hidden rounded-xl bg-white dark:bg-slate-900"
          />
        </div>
      </div>

      <div className="px-5 pb-4">
        {error ? (
          <div className="flex items-center gap-2 rounded-lg bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-800/40 px-3 py-2.5">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <p className="text-sm text-rose-700 dark:text-rose-300">{error}</p>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <span className={`h-2 w-2 rounded-full ${isScanning ? "bg-emerald-500 animate-pulse" : "bg-gray-300 dark:bg-slate-600"}`} />
            <p className="text-xs text-gray-400 dark:text-slate-500">
              {isScanning
                ? "Camera active"
                : isStarting
                  ? "Initialising camera..."
                  : isPaused
                    ? "Paused after successful scan"
                    : "Camera inactive"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
