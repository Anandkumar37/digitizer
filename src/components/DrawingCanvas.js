import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Eraser, Pen, Trash2, Minus, Plus } from 'lucide-react';

/**
 * DrawingCanvas Component
 * A touch/stylus-friendly canvas for handwritten prescriptions.
 * Uses native HTML5 Canvas API for maximum compatibility.
 */
const DrawingCanvas = ({ onCapture, hasContent, setHasContent }) => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const isDrawing = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });

  const [tool, setTool] = useState('pen'); // 'pen' | 'eraser'
  const [strokeSize, setStrokeSize] = useState(3);
  const [strokeColor] = useState('#60a5fa'); // blue ink

  // --- Canvas setup / resize ---
  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    // Save current drawing
    const imageData = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);

    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;

    const ctx = canvas.getContext('2d');
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = strokeSize;

    // Restore drawing
    ctx.putImageData(imageData, 0, 0);
  }, [strokeColor, strokeSize]);

  useEffect(() => {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => window.removeEventListener('resize', resizeCanvas);
  }, [resizeCanvas]);

  // Update stroke settings when they change
  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    ctx.strokeStyle = tool === 'eraser' ? '#1e293b' : strokeColor;
    ctx.lineWidth = tool === 'eraser' ? strokeSize * 5 : strokeSize;
  }, [tool, strokeSize, strokeColor]);

  // --- Coordinate helpers ---
  const getPos = (e, canvas) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    if (e.touches) {
      const touch = e.touches[0];
      return {
        x: (touch.clientX - rect.left) * scaleX,
        y: (touch.clientY - rect.top) * scaleY,
      };
    }
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  // --- Drawing event handlers ---
  const startDraw = useCallback((e) => {
    e.preventDefault();
    isDrawing.current = true;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const pos = getPos(e, canvas);
    lastPos.current = pos;

    ctx.strokeStyle = tool === 'eraser' ? '#0f172a' : strokeColor;
    ctx.lineWidth = tool === 'eraser' ? strokeSize * 6 : strokeSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Draw a dot on tap
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, ctx.lineWidth / 2, 0, Math.PI * 2);
    ctx.fillStyle = ctx.strokeStyle;
    ctx.fill();

    setHasContent(true);
  }, [tool, strokeSize, strokeColor, setHasContent]);

  const draw = useCallback((e) => {
    if (!isDrawing.current) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const pos = getPos(e, canvas);

    ctx.strokeStyle = tool === 'eraser' ? '#0f172a' : strokeColor;
    ctx.lineWidth = tool === 'eraser' ? strokeSize * 6 : strokeSize;

    ctx.beginPath();
    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();

    lastPos.current = pos;
  }, [tool, strokeSize, strokeColor]);

  const stopDraw = useCallback(() => {
    isDrawing.current = false;
  }, []);

  // --- Clear canvas ---
  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasContent(false);
  };

  // --- Export canvas as base64 ---
  const captureCanvas = () => {
    const canvas = canvasRef.current;
    // Create a white-background copy for better OCR
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = canvas.width;
    exportCanvas.height = canvas.height;
    const exportCtx = exportCanvas.getContext('2d');
    exportCtx.fillStyle = '#ffffff';
    exportCtx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
    exportCtx.drawImage(canvas, 0, 0);
    return exportCanvas.toDataURL('image/png');
  };

  // Expose captureCanvas to parent via callback on mount
  useEffect(() => {
    onCapture(captureCanvas);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex flex-col gap-3">
      {/* Toolbar */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Pen tool */}
        <button
          onClick={() => setTool('pen')}
          title="Pen"
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
            tool === 'pen'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
              : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
          }`}
        >
          <Pen size={14} /> Pen
        </button>

        {/* Eraser */}
        <button
          onClick={() => setTool('eraser')}
          title="Eraser"
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
            tool === 'eraser'
              ? 'bg-orange-600 text-white shadow-lg shadow-orange-500/30'
              : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
          }`}
        >
          <Eraser size={14} /> Eraser
        </button>

        {/* Stroke size */}
        <div className="flex items-center gap-1.5 bg-slate-700 rounded-lg px-2 py-1.5">
          <button
            onClick={() => setStrokeSize((s) => Math.max(1, s - 1))}
            className="text-slate-300 hover:text-white transition-colors"
          >
            <Minus size={13} />
          </button>
          <span className="text-xs text-slate-300 w-4 text-center">{strokeSize}</span>
          <button
            onClick={() => setStrokeSize((s) => Math.min(12, s + 1))}
            className="text-slate-300 hover:text-white transition-colors"
          >
            <Plus size={13} />
          </button>
        </div>

        {/* Stroke preview dot */}
        <div className="flex items-center justify-center w-8 h-8">
          <div
            className="rounded-full bg-blue-400 transition-all"
            style={{ width: `${Math.min(strokeSize * 3, 24)}px`, height: `${Math.min(strokeSize * 3, 24)}px` }}
          />
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Clear */}
        <button
          onClick={clearCanvas}
          title="Clear canvas"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-red-900/50 text-red-400 hover:bg-red-800/60 hover:text-red-300 transition-all duration-200"
        >
          <Trash2 size={14} /> Clear
        </button>
      </div>

      {/* Canvas wrapper */}
      <div
        ref={containerRef}
        className={`relative rounded-xl overflow-hidden border-2 transition-all duration-300 ${
          tool === 'eraser'
            ? 'border-orange-500/50 shadow-orange-500/10'
            : 'border-blue-500/40 shadow-blue-500/10'
        } shadow-lg`}
        style={{ height: '320px', background: '#0f172a', cursor: tool === 'eraser' ? 'cell' : 'crosshair' }}
      >
        {/* Guide lines */}
        <div className="absolute inset-0 pointer-events-none opacity-10">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="absolute w-full border-b border-blue-400"
              style={{ top: `${(i + 1) * (100 / 7)}%` }}
            />
          ))}
        </div>

        {/* Empty state hint */}
        {!hasContent && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none">
            <Pen size={36} className="text-slate-600 mb-3" />
            <p className="text-slate-500 text-sm font-medium">Write text here for digitization</p>
            <p className="text-slate-600 text-xs mt-1">Use a stylus or mouse</p>
          </div>
        )}

        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full"
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={stopDraw}
          onMouseLeave={stopDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={stopDraw}
          style={{ touchAction: 'none' }}
        />
      </div>

      {/* Tip bar */}
      <p className="text-xs text-slate-500 text-center">
        💡 <span className="text-slate-400">Tip:</span> Use a stylus for best handwriting recognition accuracy
      </p>
    </div>
  );
};

export default DrawingCanvas;
