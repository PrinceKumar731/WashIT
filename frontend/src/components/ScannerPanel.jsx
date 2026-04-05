import { useCallback, useEffect, useRef, useState } from "react";

export const ScannerPanel = ({ onScanSuccess }) => {
  const scannerRef = useRef(null);
  const mountedRef = useRef(false);
  const [error, setError] = useState("");
  const [isStarting, setIsStarting] = useState(true);
  const [isScanning, setIsScanning] = useState(false);

  const stopScanner = useCallback(async () => {
    const scanner = scannerRef.current;

    if (!scanner) {
      return;
    }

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

    if (mountedRef.current) {
      setIsScanning(false);
      setIsStarting(false);
    }
  }, []);

  const startScanner = useCallback(async () => {
    setError("");
    setIsStarting(true);

    const { Html5Qrcode } = await import("html5-qrcode");

    await stopScanner();

    const scanner = new Html5Qrcode("student-qr-reader", {
      verbose: false,
    });
    scannerRef.current = scanner;

    const handleSuccess = async (decodedText) => {
      if (!mountedRef.current) {
        return;
      }

      await stopScanner();
      try {
        await onScanSuccess(decodedText);
      } catch (scanHandlerError) {
        if (mountedRef.current) {
          setError(scanHandlerError.message || "Could not process scanned QR code");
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
      mountedRef.current = false;
      stopScanner();
    };
  }, [startScanner, stopScanner]);

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900/80">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-600 dark:text-sky-300">
            QR Scanner
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-300">
            Use the webcam to scan the student QR code.
          </p>
        </div>
        <button
          type="button"
          onClick={startScanner}
          disabled={isStarting}
          className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          {isStarting ? "Starting..." : isScanning ? "Restart Scanner" : "Try Again"}
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800">
        <div
          id="student-qr-reader"
          className="min-h-[320px] overflow-hidden rounded-2xl bg-white dark:bg-slate-900"
        />
      </div>

      {error ? <p className="mt-4 text-sm text-rose-600 dark:text-rose-300">{error}</p> : null}
      <p className="mt-4 text-sm text-slate-500 dark:text-slate-300">
        Align the student QR code inside the frame to fetch their laundry profile.
      </p>
    </div>
  );
};
