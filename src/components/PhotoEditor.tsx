import { useRef, useState } from "react";
import Webcam from "react-webcam";

export default function SimpleCameraEditor() {
  const webcamRef = useRef<Webcam>(null);
  const [frame, setFrame] = useState<string | null>("/frame1.png");
  const [frameImg, setFrameImg] = useState<HTMLImageElement | null>(null);
  const [loadingFrame, setLoadingFrame] = useState(false);

  // Load and preload frame
  const loadFrame = (src: string | null) => {
    if (!src) {
      setFrame(null);
      setFrameImg(null);
      return;
    }

    setLoadingFrame(true);
    const f = new Image();
    f.src = src;
    f.crossOrigin = "anonymous";
    f.onload = () => {
      setFrameImg(f);
      setFrame(src);
      setLoadingFrame(false);
    };
    f.onerror = () => {
      setFrame(null);
      setFrameImg(null);
      setLoadingFrame(false);
    };
  };

  // Capture + Download (square 1x1)
  const capture = () => {
    if (!webcamRef.current) return;
    const screenshot = webcamRef.current.getScreenshot();
    if (!screenshot) return;

    const img = new Image();
    img.src = screenshot;
    img.onload = () => {
      // Determine square crop
      const size = Math.min(img.naturalWidth, img.naturalHeight); // square size
      const offsetX = (img.naturalWidth - size) / 2;
      const offsetY = (img.naturalHeight - size) / 2;

      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Best resolution (same as square crop)
      canvas.width = size;
      canvas.height = size;

      // Draw webcam square crop
      ctx.drawImage(
        img,
        offsetX,
        offsetY,
        size,
        size, // crop
        0,
        0,
        size,
        size // canvas
      );

      // Draw frame overlay (fit to square)
      if (frameImg) {
        ctx.drawImage(frameImg, 0, 0, size, size);
      }

      // Download
      const link = document.createElement("a");
      link.download = "photo.png";
      link.href = canvas.toDataURL("image/png");
      link.click();
    };
  };

  return (
    <div className="flex flex-col items-center p-4 gap-4 border">
      {/* Camera preview + frame overlay */}
      <div className="relative w-full aspect-square rounded-lg overflow-hidden shadow">
        <Webcam
          ref={webcamRef}
          screenshotFormat="image/png"
          className="w-full h-full object-cover"
          videoConstraints={{ aspectRatio: 1 }} // force preview square
        />
        {frame && (
          <img
            src={frame}
            alt="frame"
            className="absolute inset-0 w-full h-full object-contain pointer-events-none"
          />
        )}
      </div>

      {/* Frame choices */}
      <div className="flex gap-2">
        <button
          onClick={() => loadFrame("/frame1.png")}
          className="px-3 py-2 border rounded"
        >
          Frame 1
        </button>
        <button
          onClick={() => loadFrame("/frame2.png")}
          className="px-3 py-2 border rounded"
        >
          Frame 2
        </button>
        <button
          onClick={() => loadFrame(null)}
          className="px-3 py-2 border rounded"
        >
          No Frame
        </button>
      </div>

      {/* Capture + Download */}
      <button
        onClick={capture}
        disabled={loadingFrame}
        className={`px-4 py-2 rounded-lg text-white ${
          loadingFrame ? "bg-gray-400" : "bg-green-600"
        }`}
      >
        {loadingFrame ? "Loading Frame..." : "Capture & Download"}
      </button>
    </div>
  );
}
