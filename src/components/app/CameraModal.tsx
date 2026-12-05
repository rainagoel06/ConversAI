"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, RefreshCw, X } from "lucide-react";
import Button from "@/components/ui/Button";

export default function CameraModal({
  isOpen,
  onClose,
  onCapture,
}: {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (base64Data: string) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      return;
    }

    startCamera();
    return () => {
      stopCamera();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  async function startCamera() {
    setError("");
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err: any) {
      setError(
        err?.message || "Unable to access camera. Please check camera permissions in your browser."
      );
    }
  }

  function stopCamera() {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  }

  function handleCapture() {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const base64Image = canvas.toDataURL("image/png");

    onCapture(base64Image);
    stopCamera();
    onClose();
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3B2232]/80 backdrop-blur-sm p-4 animate-fade-in">
      <div className="relative w-full max-w-lg rounded-3xl border border-[#E8D8DB] bg-[#FAF2F2] p-5 shadow-xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#E8D8DB] pb-3 mb-4">
          <div className="flex items-center gap-2 text-[#33202C]">
            <Camera size={20} className="text-[#834760]" />
            <h3 className="font-display text-base font-semibold">Take Photo</h3>
          </div>
          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="rounded-lg p-1.5 text-[#887581] hover:bg-[#E8D8DB] hover:text-[#33202C]"
          >
            <X size={18} />
          </button>
        </div>

        {/* Video stream container */}
        <div className="relative overflow-hidden rounded-2xl bg-[#3B2232] aspect-video flex items-center justify-center">
          {error ? (
            <div className="p-6 text-center text-sm text-[#F0D7DC]">
              <p>{error}</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4 border-white/20 text-white hover:bg-white/10"
                onClick={startCamera}
              >
                <RefreshCw size={14} /> Retry Camera
              </Button>
            </div>
          ) : (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="h-full w-full object-cover"
            />
          )}
          <canvas ref={canvasRef} className="hidden" />
        </div>

        {/* Action Controls */}
        <div className="mt-5 flex items-center justify-end gap-3">
          <Button
            variant="outline"
            onClick={() => {
              stopCamera();
              onClose();
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleCapture}
            disabled={!stream || !!error}
            className="bg-[#834760] text-white hover:bg-[#6F3A50]"
          >
            <Camera size={16} /> Capture Photo
          </Button>
        </div>
      </div>
    </div>
  );
}
