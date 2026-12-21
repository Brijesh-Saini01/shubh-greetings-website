import React, { useRef, useState } from "react";
import {
  FaArrowDown,
  FaArrowUp,
  FaCamera,
  FaCopy,
  FaTrash,
} from "react-icons/fa";
import {
  getBackgroundById,
  getFilterCssById,
  getFontById,
  getOverlayGradientById,
} from "../data/celebrationsConfig";
import FestivalParticles from "./FestivalParticles";

export default function CelebrationCanvasEditor({
  design,
  interactive = true,
  selectedId = null,
  onSelectElement,
  onUpdateElement,
  onDuplicateElement,
  onDeleteElement,
  onReorderElement,
  onClickEmptyPhotoSlot,
  onDropImageFile,
  previewMode = "desktop",
  zoom = 1,
}) {
  const stageRef = useRef(null);
  const dragRef = useRef(null);
  const [draggingId, setDraggingId] = useState(null);
  const [dropSlotId, setDropSlotId] = useState(null);

  const bg = getBackgroundById(design.backgroundId);
  const bgGradient =
    design.useCustomGradient && design.customColorA && design.customColorB
      ? `linear-gradient(135deg, ${design.customColorA} 0%, ${design.customColorB} 100%)`
      : bg.gradient;
  const bgImageSrc = design.customBgImage || bg.image;
  const bgOpacity = Number.isFinite(design.bgOpacity) ? design.bgOpacity : 0.34;
  const bgFit = design.bgFit === "contain" ? "contain" : "cover";
  const bgZoom = Number.isFinite(design.bgZoom) ? Math.max(1, design.bgZoom) : 1;
  const bgPosX = Number.isFinite(design.bgPosX) ? design.bgPosX : 0;
  const bgPosY = Number.isFinite(design.bgPosY) ? design.bgPosY : 0;
  const bgBlur = Number.isFinite(design.bgBlur) ? Math.max(0, design.bgBlur) : 0;
  const bgBrightness = Number.isFinite(design.bgBrightness)
    ? Math.max(50, Math.min(150, design.bgBrightness))
    : 100;
  const overlayOpacity = Number.isFinite(design.overlayOpacity)
    ? Math.max(0, Math.min(0.9, design.overlayOpacity))
    : 0.4;
  const overlayGradient = getOverlayGradientById(design.overlayStyle || "dark");

  const sortedElements = [...(design.elements || [])].sort(
    (a, b) => (a.zIndex || 1) - (b.zIndex || 1)
  );

  const selectedElement = sortedElements.find((e) => e.id === selectedId) || null;

  const handlePointerDown = (e, el) => {
    if (!interactive) return;
    e.stopPropagation();
    if (onSelectElement) onSelectElement(el.id);
    if (!stageRef.current) return;

    const rect = stageRef.current.getBoundingClientRect();
    dragRef.current = {
      id: el.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: Number(el.x || 50),
      origY: Number(el.y || 50),
      width: rect.width || 1,
      height: rect.height || 1,
      moved: false,
    };
    setDraggingId(el.id);
    if (e.currentTarget.setPointerCapture) {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failure on older browsers
      }
    }
  };

  const handlePointerMove = (e) => {
    if (!interactive || !dragRef.current) return;
    const { id, startX, startY, origX, origY, width, height } = dragRef.current;
    const dx = ((e.clientX - startX) / width) * 100;
    const dy = ((e.clientY - startY) / height) * 100;
    if (Math.abs(dx) > 0.3 || Math.abs(dy) > 0.3) {
      dragRef.current.moved = true;
    }
    const nextX = Math.max(4, Math.min(96, origX + dx));
    const nextY = Math.max(5, Math.min(95, origY + dy));
    if (onUpdateElement) {
      onUpdateElement(id, { x: Math.round(nextX * 10) / 10, y: Math.round(nextY * 10) / 10 }, { recordHistory: false });
    }
  };

  const handlePointerUp = () => {
    if (dragRef.current && dragRef.current.moved && onUpdateElement) {
      // Trigger a single history commit on drag finish
      const target = sortedElements.find((el) => el.id === dragRef.current.id);
      if (target) {
        onUpdateElement(target.id, { x: target.x, y: target.y }, { recordHistory: true });
      }
    }
    dragRef.current = null;
    setDraggingId(null);
  };

  return (
    <div className="sg-studio-canvas-wrap">
      {interactive && selectedElement && (
        <div className="sg-studio-floating-bar" role="toolbar" aria-label="Selected element actions">
          <span className="sg-studio-floating-tag">
            {selectedElement.type === "text"
              ? "Text"
              : selectedElement.type === "photo"
              ? "Photo"
              : "Sticker"}
          </span>
          <button
            type="button"
            className="sg-admin-btn-sm"
            onClick={() => onReorderElement?.(selectedElement.id, "up")}
            title="Bring Forward"
            aria-label="Bring Forward"
          >
            <FaArrowUp size={10} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="sg-admin-btn-sm"
            onClick={() => onReorderElement?.(selectedElement.id, "down")}
            title="Send Backward"
            aria-label="Send Backward"
          >
            <FaArrowDown size={10} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="sg-admin-btn-sm"
            onClick={() => onDuplicateElement?.(selectedElement.id)}
            title="Duplicate Element"
            aria-label="Duplicate Element"
          >
            <FaCopy size={10} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="sg-admin-btn-sm is-danger"
            onClick={() => onDeleteElement?.(selectedElement.id)}
            title="Delete Element"
            aria-label="Delete Element"
          >
            <FaTrash size={10} aria-hidden="true" />
          </button>
        </div>
      )}

      <div
        className={`sg-studio-zoom-viewport ${previewMode === "mobile" ? "is-mobile-preview" : ""}`}
        style={{
          transform: `scale(${zoom})`,
          transformOrigin: "top center",
        }}
      >
        <div
          ref={stageRef}
          className={`sg-studio-stage ${interactive ? "is-interactive" : ""} ${
            previewMode === "mobile" ? "is-mobile-frame" : ""
          }`}
          style={{ background: bgGradient }}
          onClick={() => interactive && onSelectElement?.(null)}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          {bgImageSrc && (
            <img
              src={bgImageSrc}
              alt=""
              aria-hidden="true"
              className="sg-studio-bg-img"
              style={{
                opacity: bgOpacity,
                objectFit: bgFit,
                filter: `blur(${bgBlur}px) brightness(${bgBrightness}%)`,
                transform: `translate(${bgPosX}%, ${bgPosY}%) scale(${bgZoom})`,
              }}
            />
          )}
          {overlayGradient !== "none" && overlayOpacity > 0 && (
            <div
              className="sg-studio-scrim"
              aria-hidden="true"
              style={{ background: overlayGradient, opacity: overlayOpacity }}
            />
          )}
          <div className="sg-studio-inner-border" aria-hidden="true" />

          {/* Shared SVG heart clip definition for live canvas preview */}
          <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
            <defs>
              <clipPath id="sg-canvas-heart-clip" clipPathUnits="objectBoundingBox">
                <path d="M0.5,0.92 C0.47,0.89 0.06,0.62 0.06,0.34 C0.06,0.17 0.19,0.06 0.34,0.06 C0.43,0.06 0.48,0.11 0.5,0.16 C0.52,0.11 0.57,0.06 0.66,0.06 C0.81,0.06 0.94,0.17 0.94,0.34 C0.94,0.62 0.53,0.89 0.5,0.92 Z" />
              </clipPath>
            </defs>
          </svg>

          <FestivalParticles
            effect={design.animation === "hearts" ? "petals" : design.animation === "balloons" ? "confetti" : design.animation || "sparkles"}
            active
          />

          {sortedElements.map((el) => {
            const isSelected = interactive && selectedId === el.id;
            const isDragging = draggingId === el.id;

            if (el.type === "photo") {
              if (!el.src && !interactive) return null;
              const filterCss = getFilterCssById(el.filter);
              const panXVal = el.panUnit === "pct" ? `${el.panX || 0}%` : `${el.panX || 0}px`;
              const panYVal = el.panUnit === "pct" ? `${el.panY || 0}%` : `${el.panY || 0}px`;
              const frameRotate = el.panUnit === "pct" ? 0 : el.rotate || 0;
              const innerRotate = el.panUnit === "pct" ? el.rotate || 0 : 0;
              return (
                <div
                  key={el.id}
                  role={interactive ? "button" : undefined}
                  tabIndex={interactive ? 0 : undefined}
                  aria-label={el.src ? "Photo element" : "Upload photo slot"}
                  className={`sg-studio-el sg-studio-photo-el frame-${el.frame || "rounded"} ${
                    el.shadow ? "has-shadow" : ""
                  } ${isSelected ? "is-selected" : ""} ${isDragging ? "is-dragging" : ""} ${
                    dropSlotId === el.id ? "is-drop-target" : ""
                  }`}
                  style={{
                    left: `${el.x}%`,
                    top: `${el.y}%`,
                    width: `${el.width || 26}%`,
                    height: `${el.height || 30}%`,
                    transform: `translate(-50%, -50%) rotate(${frameRotate}deg)`,
                    zIndex: el.zIndex || 3,
                  }}
                  onPointerDown={(e) => handlePointerDown(e, el)}
                  onDragOver={(e) => {
                    if (!interactive || !onDropImageFile) return;
                    e.preventDefault();
                    setDropSlotId(el.id);
                  }}
                  onDragLeave={() => setDropSlotId((prev) => (prev === el.id ? null : prev))}
                  onDrop={(e) => {
                    if (!interactive || !onDropImageFile) return;
                    e.preventDefault();
                    e.stopPropagation();
                    setDropSlotId(null);
                    const file = e.dataTransfer?.files?.[0];
                    if (file) onDropImageFile(file, el.id);
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectElement?.(el.id);
                    if (!el.src && onClickEmptyPhotoSlot) {
                      onClickEmptyPhotoSlot(el.id);
                    }
                  }}
                >
                  {el.src ? (
                    <div className="sg-studio-photo-clip">
                      <img
                        src={el.src}
                        alt="Uploaded greeting"
                        draggable={false}
                        style={{
                          filter: filterCss,
                          objectFit: el.fitMode === "contain" ? "contain" : "cover",
                          transform: `translate(${panXVal}, ${panYVal}) rotate(${innerRotate}deg) scale(${
                            el.zoom || 1
                          })`,
                        }}
                      />
                    </div>
                  ) : (
                    <div className="sg-studio-photo-placeholder">
                      <FaCamera size={18} aria-hidden="true" />
                      <span>Click or drop photo</span>
                    </div>
                  )}
                </div>
              );
            }

            if (el.type === "sticker") {
              return (
                <div
                  key={el.id}
                  role={interactive ? "button" : undefined}
                  tabIndex={interactive ? 0 : undefined}
                  aria-label={`Sticker ${el.emoji}`}
                  className={`sg-studio-el sg-studio-sticker-el ${
                    isSelected ? "is-selected" : ""
                  } ${isDragging ? "is-dragging" : ""}`}
                  style={{
                    left: `${el.x}%`,
                    top: `${el.y}%`,
                    fontSize: `${Math.round(32 * (el.scale || 1))}px`,
                    transform: `translate(-50%, -50%) rotate(${el.rotate || 0}deg)`,
                    zIndex: el.zIndex || 2,
                  }}
                  onPointerDown={(e) => handlePointerDown(e, el)}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectElement?.(el.id);
                  }}
                >
                  {el.emoji}
                </div>
              );
            }

            // Text element
            const fontMeta = getFontById(el.fontId);
            const effect = el.effect || "shadow";
            const textShadow =
              effect === "glow"
                ? "0 0 12px rgba(253,224,71,0.85), 0 2px 10px rgba(0,0,0,0.5)"
                : effect === "clean"
                ? "none"
                : "0 2px 10px rgba(0,0,0,0.38)";
            return (
              <div
                key={el.id}
                role={interactive ? "button" : undefined}
                tabIndex={interactive ? 0 : undefined}
                aria-label={`Text: ${el.text}`}
                className={`sg-studio-el sg-studio-text-el ${
                  effect === "pill" ? "has-text-pill" : ""
                } ${isSelected ? "is-selected" : ""} ${isDragging ? "is-dragging" : ""}`}
                style={{
                  left: `${el.x}%`,
                  top: `${el.y}%`,
                  width: el.id === "txt-message" ? "82%" : "86%",
                  fontFamily: fontMeta.family,
                  fontSize: `clamp(11px, ${(Number(el.fontSize || 18) / 6.8).toFixed(2)}cqi, ${el.fontSize || 18}px)`,
                  color: el.color || "#ffffff",
                  textAlign: el.align || "center",
                  fontWeight: el.bold ? 700 : 400,
                  fontStyle: el.italic ? "italic" : "normal",
                  textShadow,
                  transform: "translate(-50%, -50%)",
                  zIndex: el.zIndex || 4,
                }}
                onPointerDown={(e) => handlePointerDown(e, el)}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectElement?.(el.id);
                }}
              >
                {el.text}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
