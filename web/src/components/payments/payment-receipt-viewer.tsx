'use client';

import { useQuery } from '@tanstack/react-query';
import {
  AlertCircle,
  Loader2,
  Maximize2,
  Minimize2,
  RefreshCw,
  RotateCw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { paymentKeys } from '@/hooks/use-payments';
import { normalizeApiError } from '@/lib/api-client';
import { paymentsService } from '@/services/payments.service';

export interface PaymentReceiptViewerProps {
  paymentId: string;
  hasReceipt: boolean;
}

export function PaymentReceiptViewer({
  paymentId,
  hasReceipt,
}: PaymentReceiptViewerProps) {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [fullscreen, setFullscreen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [autoRetried, setAutoRetried] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);

  const dragStartRef = useRef<{ x: number; y: number } | null>(null);

  const receiptQuery = useQuery({
    queryKey: paymentKeys.receiptUrl(paymentId),
    queryFn: () => paymentsService.getReceiptUrl(paymentId),
    enabled: hasReceipt,
    staleTime: 0,
    gcTime: 0,
  });

  const receipt = receiptQuery.data;

  useEffect(() => {
    if (!receipt?.expiresAt) return;
    const msLeft = new Date(receipt.expiresAt).getTime() - Date.now();
    if (msLeft <= 0) {
      if (!autoRetried) {
        const t = setTimeout(() => {
          setAutoRetried(true);
          void receiptQuery.refetch();
        }, 0);
        return () => clearTimeout(t);
      }
      return;
    }
    const timer = setTimeout(() => {
      setAutoRetried(true);
      void receiptQuery.refetch();
    }, msLeft);
    return () => clearTimeout(timer);
  }, [receipt?.expiresAt, autoRetried, receiptQuery]);

  if (!hasReceipt) {
    return (
      <div className="flex h-48 items-center justify-center rounded-md border border-dashed bg-muted/20 text-sm text-muted-foreground">
        No receipt attached
      </div>
    );
  }

  const handleManualRetry = () => {
    setAutoRetried(false);
    setImageError(null);
    void receiptQuery.refetch();
  };

  const handleImageError = () => {
    if (!autoRetried) {
      setAutoRetried(true);
      void receiptQuery.refetch();
      return;
    }
    setImageError(
      'Receipt image failed to load or the signed link expired. Click Retry to request a new link.',
    );
  };

  const resetView = () => {
    setZoom(1);
    setRotation(0);
    setPan({ x: 0, y: 0 });
  };

  const viewerContent = (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border bg-muted/30 px-2.5 py-1.5">
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label="Zoom out"
            onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
          >
            <ZoomOut className="h-4 w-4" />
          </Button>
          <span className="min-w-[48px] text-center text-xs font-medium">
            {Math.round(zoom * 100)}%
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label="Zoom in"
            onClick={() => setZoom((z) => Math.min(4, Number((z + 0.25).toFixed(2))))}
          >
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label="Rotate receipt"
            onClick={() => setRotation((r) => (r + 90) % 360)}
          >
            <RotateCw className="h-4 w-4" />
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={resetView}>
            Reset
          </Button>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={fullscreen ? 'Exit fullscreen' : 'Fullscreen receipt'}
          onClick={() => setFullscreen((f) => !f)}
        >
          {fullscreen ? (
            <Minimize2 className="h-4 w-4" />
          ) : (
            <Maximize2 className="h-4 w-4" />
          )}
        </Button>
      </div>

      <div
        className={`relative flex items-center justify-center overflow-hidden rounded-md border bg-black/5 ${
          fullscreen ? 'h-[78vh]' : 'h-80'
        }`}
        onPointerDown={(e) => {
          if (zoom <= 1) return;
          setIsDragging(true);
          dragStartRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
        }}
        onPointerMove={(e) => {
          if (!dragStartRef.current) return;
          setPan({
            x: e.clientX - dragStartRef.current.x,
            y: e.clientY - dragStartRef.current.y,
          });
        }}
        onPointerUp={() => {
          setIsDragging(false);
          dragStartRef.current = null;
        }}
        onPointerLeave={() => {
          setIsDragging(false);
          dragStartRef.current = null;
        }}
      >
        {receiptQuery.isFetching ? (
          <div className="flex flex-col items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span>Loading receipt...</span>
          </div>
        ) : receiptQuery.isError || imageError ? (
          <div className="flex flex-col items-center gap-2 p-4 text-center">
            <AlertCircle className="h-6 w-6 text-destructive" />
            <p className="text-sm text-destructive">
              {imageError ?? normalizeApiError(receiptQuery.error).messages[0]}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleManualRetry}
            >
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
              Retry
            </Button>
          </div>
        ) : receipt ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={receipt.url}
            alt="Payment receipt"
            referrerPolicy="no-referrer"
            draggable={false}
            onError={handleImageError}
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom}) rotate(${rotation}deg)`,
              transition: isDragging ? 'none' : 'transform 120ms ease',
              cursor: zoom > 1 ? 'grab' : 'default',
            }}
            className="max-h-full max-w-full select-none object-contain"
          />
        ) : null}
      </div>
    </div>
  );

  if (fullscreen) {
    return (
      <div
        className="fixed inset-0 z-50 flex flex-col bg-background p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Receipt fullscreen viewer"
      >
        {viewerContent}
      </div>
    );
  }

  return viewerContent;
}
