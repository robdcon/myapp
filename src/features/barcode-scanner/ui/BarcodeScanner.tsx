'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import Quagga, { QuaggaJSResultObject } from '@ericblade/quagga2';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Close from '@mui/icons-material/Close';
import DocumentScanner from '@mui/icons-material/DocumentScanner';

export interface BarcodeScannerProps {
  onScan: (barcode: string) => void;
  onClose: () => void;
  isProcessing?: boolean;
}

interface DecodedCode {
  error?: number;
}

export function BarcodeScanner({
  onScan,
  onClose,
  isProcessing = false,
}: BarcodeScannerProps) {
  const scannerRef = useRef<HTMLDivElement>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const lastScannedRef = useRef<string | null>(null);
  const scanTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleDetected = useCallback(
    (result: QuaggaJSResultObject) => {
      const code = result.codeResult?.code;
      if (!code || isProcessing) return;

      // Debounce: ignore same code scanned within 2 seconds
      if (lastScannedRef.current === code) return;

      // Validate code quality - require high confidence
      const decodedCodes = result.codeResult?.decodedCodes as DecodedCode[] | undefined;
      const errors =
        decodedCodes
          ?.filter((d: DecodedCode) => d.error !== undefined)
          ?.map((d: DecodedCode) => d.error as number) ?? [];

      if (errors.length > 0) {
        const avgError =
          errors.reduce((a: number, b: number) => a + b, 0) / errors.length;
        if (avgError > 0.1) return; // Skip low confidence scans
      }

      lastScannedRef.current = code;

      // Reset last scanned after 2 seconds to allow re-scanning same item
      if (scanTimeoutRef.current) {
        clearTimeout(scanTimeoutRef.current);
      }
      scanTimeoutRef.current = setTimeout(() => {
        lastScannedRef.current = null;
      }, 2000);

      onScan(code);
    },
    [onScan, isProcessing]
  );

  useEffect(() => {
    if (!scannerRef.current) return;

    const initScanner = async () => {
      try {
        setIsInitializing(true);
        setError(null);

        await Quagga.init(
          {
            inputStream: {
              type: 'LiveStream',
              target: scannerRef.current!,
              constraints: {
                facingMode: 'environment', // Use rear camera
                width: { min: 640, ideal: 1280, max: 1920 },
                height: { min: 480, ideal: 720, max: 1080 },
              },
            },
            locator: {
              patchSize: 'medium',
              halfSample: true,
            },
            numOfWorkers: navigator.hardwareConcurrency || 4,
            decoder: {
              readers: [
                'ean_reader', // EAN-13
                'ean_8_reader', // EAN-8
                'upc_reader', // UPC-A
                'upc_e_reader', // UPC-E
                'code_128_reader', // Code 128 (common in retail)
              ],
            },
            locate: true,
            frequency: 10, // Process 10 frames per second
          },
          (err) => {
            if (err) {
              console.error('Quagga init error:', err);
              setError(getCameraErrorMessage(err));
              setIsInitializing(false);
              return;
            }
            Quagga.start();
            setIsInitializing(false);
          }
        );

        Quagga.onDetected(handleDetected);
      } catch (err) {
        console.error('Scanner initialization error:', err);
        setError('Failed to initialize camera');
        setIsInitializing(false);
      }
    };

    initScanner();

    return () => {
      Quagga.offDetected(handleDetected);
      Quagga.stop();
      if (scanTimeoutRef.current) {
        clearTimeout(scanTimeoutRef.current);
      }
    };
  }, [handleDetected]);

  return (
    <Box sx={{ position: 'fixed', inset: 0, bgcolor: 'black', zIndex: 1000 }}>
      {/* Close button */}
      <IconButton
        aria-label="Close scanner"
        sx={{
          position: 'absolute',
          top: 2,
          right: 2,
          zIndex: 1001,
          bgcolor: 'rgba(0,0,0,0.6)',
          color: 'white',
          borderRadius: '50%',
        }}
        onClick={onClose}
        disabled={isProcessing}
      >
        <Close />
      </IconButton>

      {/* Scanner viewport */}
      <Box
        ref={scannerRef}
        sx={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          overflow: 'hidden',
          '& video': {
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          },
          '& canvas': {
            display: 'none', // Hide Quagga's canvas overlay
          },
        }}
      />

      {/* Viewfinder overlay */}
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 280,
          height: 150,
          border: '2px solid',
          borderColor: isProcessing ? 'warning.main' : 'common.white',
          borderRadius: 2,
          pointerEvents: 'none',
          transition: 'border-color 0.2s',
        }}
      >
        {/* Corner accents */}
        <Box
          sx={{
            position: 'absolute',
            top: -2,
            left: -2,
            width: 20,
            height: 20,
            borderTop: '4px solid',
            borderLeft: '4px solid',
            borderColor: 'primary.main',
            borderTopLeftRadius: 2,
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            top: -2,
            right: -2,
            width: 20,
            height: 20,
            borderTop: '4px solid',
            borderRight: '4px solid',
            borderColor: 'primary.main',
            borderTopRightRadius: 2,
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            bottom: -2,
            left: -2,
            width: 20,
            height: 20,
            borderBottom: '4px solid',
            borderLeft: '4px solid',
            borderColor: 'primary.main',
            borderBottomLeftRadius: 2,
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            bottom: -2,
            right: -2,
            width: 20,
            height: 20,
            borderBottom: '4px solid',
            borderRight: '4px solid',
            borderColor: 'primary.main',
            borderBottomRightRadius: 2,
          }}
        />
      </Box>

      {/* Status overlay */}
      <Stack
        sx={{
          position: 'absolute',
          bottom: 4,
          left: '50%',
          transform: 'translateX(-50%)',
          alignItems: 'center',
          gap: 1,
          color: 'white',
          textAlign: 'center',
        }}
      >
        {isInitializing && (
          <>
            <CircularProgress size={40} sx={{ color: 'white' }} />
            <Typography variant="body2">Starting camera...</Typography>
          </>
        )}
        {!isInitializing && !error && !isProcessing && (
          <>
            <DocumentScanner />
            <Typography variant="body2">Point camera at barcode</Typography>
          </>
        )}
        {isProcessing && (
          <>
            <CircularProgress size={40} color="warning" />
            <Typography variant="body2">Looking up product...</Typography>
          </>
        )}
        {error && (
          <Typography variant="body2" color="error.light">
            {error}
          </Typography>
        )}
      </Stack>
    </Box>
  );
}

function getCameraErrorMessage(err: unknown): string {
  if (err instanceof Error) {
    if (err.name === 'NotAllowedError') {
      return 'Camera permission denied. Please allow camera access.';
    }
    if (err.name === 'NotFoundError') {
      return 'No camera found on this device.';
    }
    if (err.name === 'NotReadableError') {
      return 'Camera is in use by another app.';
    }
    return err.message;
  }
  return 'Failed to access camera';
}
