import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  FaCheck,
  FaMinus,
  FaPlus,
  FaRedo,
  FaTimes,
  FaUndo,
} from "react-icons/fa";
import {
  getFilterCssById,
  PHOTO_CROP_RATIOS,
  PHOTO_FRAME_OPTIONS,
} from "../data/celebrationsConfig";

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export default function PhotoCropModal({
  isOpen,
  src,
  initialValues = {},
  onCancel,
  onApply,
}) {
  const [ratioId, setRatioId] = useState(initialValues.cropRatio || "square");
  const [frame, setFrame] = useState(initialValues.frame || "rounded");
  const [fitMode, setFitMode] = useState(
    initialValues.fitMode === "contain" ? "contain" : "cover"
  );
  const [zoom, setZoom] = useState(Math.max(1, Number(initialValues.zoom || 1)));
  const [rotate, setRotate] = useState(Number(initialValues.rotate || 0));
  const [panXPct, setPanXPct] = useState(
    initialValues.panUnit === "pct" ? Number(initialValues.panX || 0) : 0
  );
  const [panYPct, setPanYPct] = useState(
    initialValues.panUnit === "pct" ? Number(initialValues.panY || 0) : 0
  );
  const [naturalSize, setNaturalSize] = useState({ w: 1, h: 1 });

  const cropBoxRef = useRef(null);
  const dragRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    setRatioId(initialValues.cropRatio || "square");
    setFrame(initialValues.frame || "rounded");
    setFitMode(initialValues.fitMode === "contain" ? "contain" : "cover");
    setZoom(Math.max(1, Number(initialValues.zoom || 1)));
    setRotate(Number(initialValues.rotate || 0));
    setPanXPct(
      initialValues.panUnit === "pct" ? Number(initialValues.panX || 0) : 0
    );
    setPanYPct(
      initialValues.panUnit === "pct" ? Number(initialValues.panY || 0) : 0
    );
  }, [isOpen, src, initialValues]);

  // Measure original image aspect ratio so full uncropped ghost preview matches cleanly
  useEffect(() => {
    if (!src) return;
    const img = new Image();
    img.onload = () => {
      if (img.naturalWidth && img.naturalHeight) {
        setNaturalSize({ w: img.naturalWidth, h: img.naturalHeight });
      }
    };
    img.src = src;
  }, [src]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") onCancel?.();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onCancel]);

  const activeRatio = useMemo(
    () => PHOTO_CROP_RATIOS.find((r) => r.id === ratioId) || PHOTO_CROP_RATIOS[1],
    [ratioId]
  );

  // Compute safe max pan percentage based on zoom + natural aspect difference so users
  // can easily move faces near the top/bottom/sides into the frame without blank gaps.
  const maxPan = useMemo(() => {
    const imgAspect = naturalSize.w / Math.max(1, naturalSize.h);
    const boxAspect = activeRatio.ratio;
    const overflowX = Math.max(0, (imgAspect / boxAspect) * zoom - 1) * 50;
    const overflowY = Math.max(0, (boxAspect / imgAspect) * zoom - 1) * 50;
    return {
      x: Math.max(12, Math.round(overflowX + 12)),
      y: Math.max(12, Math.round(overflowY + 12)),
    };
  }, [naturalSize, activeRatio.ratio, zoom]);

  const handlePointerDown = (e) => {
    if (!cropBoxRef.current) return;
    e.preventDefault();
    const rect = cropBoxRef.current.getBoundingClientRect();
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: panXPct,
      origY: panYPct,
      w: rect.width || 1,
      h: rect.height || 1,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current) return;
    const { startX, startY, origX, origY, w, h } = dragRef.current;
    const dxPct = ((e.clientX - startX) / w) * 100;
    const dyPct = ((e.clientY - startY) / h) * 100;
    setPanXPct(Math.round(clamp(origX + dxPct, -maxPan.x, maxPan.x) * 10) / 10);
    setPanYPct(Math.round(clamp(origY + dyPct, -maxPan.y, maxPan.y) * 10) / 10);
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const handleReset = () => {
    setFitMode("cover");
    setZoom(1);
    setRotate(0);
    setPanXPct(0);
    setPanYPct(0);
  };

  const handleApply = () => {
    // Fit the cropped photo cleanly inside the center window between title/recipient and message
    const baseWidth = ratioId === "landscape" ? 28 : ratioId === "portrait" ? 19 : 21;
    const ratioHeight = Math.round((baseWidth * (16 / 10)) / activeRatio.ratio);
    const clampedHeight = clamp(ratioHeight, 20, 33);
    onApply?.({
      src,
      cropRatio: ratioId,
      frame,
      fitMode,
      zoom,
      rotate,
      panX: panXPct,
      panY: panYPct,
      panUnit: "pct",
      width: baseWidth,
      height: clampedHeight,
    });
  };

  if (!isOpen || !src || typeof document === "undefined") return null;

  const filterCss = getFilterCssById(initialValues.filter);
  const transformCss = `translate(${panXPct}%, ${panYPct}%) rotate(${rotate}deg) scale(${zoom})`;
  const previewFrameClass = `frame-${frame}`;

  // Show full photo behind dimmed crop overlay for crystal-clear crop awareness
  const modal = (
    <div
      className="sg-crop-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Crop and position photo"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel?.();
      }}
    >
      <div className="sg-crop-modal">
        <div className="sg-crop-head">
          <div>
            <h3>Adjust &amp; Crop Photo</h3>
            <p>Drag inside the frame to keep faces and key moments visible.</p>
          </div>
          <button
            type="button"
            className="sg-crop-close"
            onClick={onCancel}
            aria-label="Close photo editor"
          >
            <FaTimes aria-hidden="true" />
          </button>
        </div>

        <div className="sg-crop-body">
          {/* Interactive Crop Stage */}
          <div className="sg-crop-stage-col">
            <div className="sg-crop-workspace">
              <div
                ref={cropBoxRef}
                className={`sg-crop-frame-box ${previewFrameClass}`}
                style={{ aspectRatio: `${activeRatio.ratio}` }}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                role="application"
                aria-label="Drag to reposition photo inside crop boundary"
              >
                {/* Dimmed full-image context behind crop boundary */}
                <img
                  src={src}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  className="sg-crop-ghost-img"
                  style={{ objectFit: fitMode, transform: transformCss }}
                />
                {/* Crisp visible crop window */}
                <div className="sg-crop-clip-window">
                  <img
                    src={src}
                    alt="Crop preview"
                    draggable={false}
                    style={{
                      filter: filterCss,
                      objectFit: fitMode,
                      transform: transformCss,
                    }}
                  />
                </div>
                <div className="sg-crop-grid-overlay" aria-hidden="true" />
              </div>
            </div>
            <p className="sg-crop-hint">
              Tip: Drag photo to align faces. Dimmed outer area will be cropped out.
            </p>
          </div>

          {/* Controls + Live Frame Preview */}
          <div className="sg-crop-controls-col">
            <div className="sg-crop-live-card">
              <span className="sg-crop-live-label">Final Card Frame Preview</span>
              <div
                className={`sg-studio-photo-el is-static ${previewFrameClass} has-shadow`}
                style={{
                  position: "relative",
                  left: "auto",
                  top: "auto",
                  transform: "none",
                  width: ratioId === "landscape" ? "160px" : ratioId === "portrait" ? "102px" : "124px",
                  aspectRatio: `${activeRatio.ratio}`,
                  margin: "0 auto",
                }}
              >
                <div className="sg-studio-photo-clip">
                  <img
                    src={src}
                    alt="Final greeting frame preview"
                    draggable={false}
                    style={{
                      filter: filterCss,
                      objectFit: fitMode,
                      transform: transformCss,
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Crop Ratio</label>
              <div className="sg-crop-chip-row">
                {PHOTO_CROP_RATIOS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    className={`sg-crop-chip ${ratioId === r.id ? "is-active" : ""}`}
                    onClick={() => setRatioId(r.id)}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Frame Shape</label>
              <div className="sg-crop-chip-row">
                {PHOTO_FRAME_OPTIONS.map((fr) => (
                  <button
                    key={fr.id}
                    type="button"
                    className={`sg-crop-chip ${frame === fr.id ? "is-active" : ""}`}
                    onClick={() => setFrame(fr.id)}
                  >
                    {fr.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">
                Zoom ({zoom.toFixed(2)}x)
              </label>
              <div className="sg-crop-slider-row">
                <button
                  type="button"
                  className="sg-admin-btn-sm"
                  aria-label="Zoom out"
                  onClick={() => setZoom((z) => Math.max(1, Number((z - 0.1).toFixed(2))))}
                >
                  <FaMinus size={10} aria-hidden="true" />
                </button>
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.05}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                />
                <button
                  type="button"
                  className="sg-admin-btn-sm"
                  aria-label="Zoom in"
                  onClick={() => setZoom((z) => Math.min(3, Number((z + 0.1).toFixed(2))))}
                >
                  <FaPlus size={10} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Rotate ({rotate}°)</label>
              <div className="sg-crop-slider-row">
                <button
                  type="button"
                  className="sg-admin-btn-sm"
                  aria-label="Rotate left 90 degrees"
                  onClick={() => setRotate((r) => ((r - 90 + 540) % 360) - 180)}
                >
                  <FaUndo size={10} aria-hidden="true" />
                </button>
                <input
                  type="range"
                  min={-180}
                  max={180}
                  step={1}
                  value={rotate}
                  onChange={(e) => setRotate(Number(e.target.value))}
                />
                <button
                  type="button"
                  className="sg-admin-btn-sm"
                  aria-label="Rotate right 90 degrees"
                  onClick={() => setRotate((r) => ((r + 90 + 540) % 360) - 180)}
                >
                  <FaRedo size={10} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="form-row-2">
              <div className="form-group">
                <label className="form-label">Position X ({Math.round(panXPct)}%)</label>
                <input
                  type="range"
                  min={-maxPan.x}
                  max={maxPan.x}
                  step={1}
                  value={panXPct}
                  onChange={(e) => setPanXPct(Number(e.target.value))}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Position Y ({Math.round(panYPct)}%)</label>
                <input
                  type="range"
                  min={-maxPan.y}
                  max={maxPan.y}
                  step={1}
                  value={panYPct}
                  onChange={(e) => setPanYPct(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="form-row-2">
              <button
                type="button"
                className={`btn ${fitMode === "contain" ? "btn-primary" : "btn-outline"}`}
                onClick={() => {
                  setFitMode((m) => (m === "contain" ? "cover" : "contain"));
                  setPanXPct(0);
                  setPanYPct(0);
                }}
              >
                {fitMode === "contain" ? "Fit Full Photo ✓" : "Fit Full Photo"}
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={handleReset}
              >
                Reset Position
              </button>
            </div>
          </div>
        </div>

        <div className="sg-crop-foot">
          <button type="button" className="btn btn-outline" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary" onClick={handleApply}>
            <FaCheck size={12} aria-hidden="true" />
            <span>Confirm &amp; Apply Photo</span>
          </button>
        </div>
      </div>
      {/* Shared SVG heart clipPath (works identically in crop modal & preview) */}
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <defs>
          <clipPath id="sg-heart-clip" clipPathUnits="objectBoundingBox">
            <path d="M0.5,0.92 C0.47,0.89 0.06,0.62 0.06,0.34 C0.06,0.17 0.19,0.06 0.34,0.06 C0.43,0.06 0.48,0.11 0.5,0.16 C0.52,0.11 0.57,0.06 0.66,0.06 C0.81,0.06 0.94,0.17 0.94,0.34 C0.94,0.62 0.53,0.89 0.5,0.92 Z" />
          </clipPath>
        </defs>
      </svg>
    </div>
  );

  return createPortal(modal, document.body);
}
