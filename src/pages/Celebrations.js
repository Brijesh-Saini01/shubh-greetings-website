import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "../styles/celebrations.css";
import { useSearchParams } from "react-router-dom";
import {
  FaAlignCenter,
  FaAlignLeft,
  FaAlignRight,
  FaArrowLeft,
  FaArrowRight,
  FaBirthdayCake,
  FaBold,
  FaCamera,
  FaCheckCircle,
  FaCopy,
  FaCrop,
  FaDesktop,
  FaDownload,
  FaEdit,
  FaExclamationCircle,
  FaEye,
  FaFont,
  FaGift,
  FaHeart,
  FaImage,
  FaItalic,
  FaLayerGroup,
  FaMagic,
  FaMobileAlt,
  FaMusic,
  FaPalette,
  FaPlay,
  FaPlus,
  FaRedo,
  FaSave,
  FaSearch,
  FaSmile,
  FaStop,
  FaTrash,
  FaUndo,
  FaUpload,
} from "react-icons/fa";
import {
  ANIMATION_OPTIONS,
  AUDIO_OPTIONS,
  BACKGROUND_OPTIONS,
  buildInitialElements,
  CELEBRATION_TEMPLATES,
  deleteGreetingRecord,
  duplicateGreetingRecord,
  FONT_OPTIONS,
  generateCelebrationMessage,
  getBackgroundById,
  getGreetingParts,
  getOccasionMeta,
  getRelationshipProfile,
  loadRecentTemplateIds,
  loadSavedGreetings,
  MESSAGE_STYLES,
  OCCASIONS,
  OVERLAY_STYLE_OPTIONS,
  PHOTO_FILTER_OPTIONS,
  PHOTO_FRAME_OPTIONS,
  pushRecentTemplateId,
  QUICK_EMOJIS,
  RELATIONSHIPS,
  saveGreetingRecord,
  STICKER_OPTIONS,
  TEXT_COLOR_OPTIONS,
  TEXT_EFFECT_OPTIONS,
} from "../data/celebrationsConfig";
import { LANGUAGES } from "../data/preferencesConfig";
import { usePreferences } from "../context/PreferencesContext";
import { celebrationAudio } from "../utils/celebrationAudio";
import { compressImageFile, exportStudioCard } from "../utils/celebrationImage";
import {
  trackEvent,
  trackGreetingCreated,
  trackGreetingDownloaded,
} from "../utils/analytics";
import {
  deleteAssetsByPrefix,
  hydrateDesignImagesFromIdb,
  offloadDesignImagesToIdb,
} from "../utils/celebrationStorage";
import {
  decodeCelebrationCodeAsync,
  encodeCelebrationCode,
  encodeCelebrationCodeAsync,
  parseCelebrationSearchParams,
} from "../utils/celebrationLinkCodec";
import CelebrationCanvasEditor from "../components/CelebrationCanvasEditor";
import CelebrationFullScreen from "../components/CelebrationFullScreen";
import PhotoCropModal from "../components/PhotoCropModal";

function createDesignState(template = null, language = "en", occasionOverride = null) {
  const occasion = occasionOverride || template?.occasion || "birthday";
  const relationship = template?.relationship || (occasion === "anniversary" ? "Wife" : "Mother");
  const style = template?.style || "heartfelt";
  const backgroundId =
    template?.backgroundId ||
    (occasion === "anniversary" ? "wedding-flowers" : "birthday-balloons");
  const message = generateCelebrationMessage({
    occasion,
    relationship,
    style,
    language,
  });

  return {
    id: null,
    templateId: template?.id || "custom",
    occasion,
    subcategory: template?.subcategory || (occasion === "anniversary" ? "wedding" : "family"),
    senderName: "",
    recipientName: "",
    relationship,
    language,
    style,
    occasionDate: "",
    customTitle: "",
    message,
    backgroundId,
    useCustomGradient: false,
    customColorA: "#4c1d95",
    customColorB: "#be185d",
    customBgImage: "",
    bgOpacity: 0.34,
    bgFit: "cover",
    bgZoom: 1,
    bgPosX: 0,
    bgPosY: 0,
    bgBlur: 0,
    bgBrightness: 100,
    overlayOpacity: 0.36,
    overlayStyle: occasion === "anniversary" ? "rose" : "dark",
    animation: template?.animation || (occasion === "anniversary" ? "hearts" : "confetti"),
    audio: template?.audio || (occasion === "anniversary" ? "anniversary-music" : "birthday-melody"),
    elements: buildInitialElements({
      occasion,
      template,
      relationship,
      language,
      message,
      textColor: template?.textColor || "#ffffff",
      fontId: template?.fontId || "georgia",
    }),
  };
}

function syncTextElement(elements, id, nextText) {
  return elements.map((el) => (el.id === id ? { ...el, text: nextText } : el));
}

export default function Celebrations() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { language: globalLanguage } = usePreferences();

  const parsedInitial = useMemo(
    () => parseCelebrationSearchParams(searchParams),
    [searchParams]
  );
  const sharedOccasion = parsedInitial.occasion || searchParams.get("occasion");
  const isSharedFull = Boolean(parsedInitial.isSharedGreeting);

  // Main view mode: "studio" | "dashboard" | "saved"
  const [viewMode, setViewMode] = useState(
    parsedInitial.isSharedGreeting || parsedInitial.pendingCompressedCode || sharedOccasion
      ? "studio"
      : "dashboard"
  );
  const [activeTab, setActiveTab] = useState("details");

  const [design, setDesign] = useState(() => {
    if (isSharedFull) {
      return {
        ...createDesignState(null, parsedInitial.language, parsedInitial.occasion),
        senderName: parsedInitial.senderName,
        recipientName: parsedInitial.recipientName,
        relationship: parsedInitial.relationship,
        language: parsedInitial.language,
        style: parsedInitial.style,
        occasionDate: parsedInitial.occasionDate,
        customTitle: parsedInitial.customTitle || "",
        backgroundId: parsedInitial.backgroundId,
        animation: parsedInitial.animation,
        message: parsedInitial.message,
        elements: buildInitialElements({
          occasion: parsedInitial.occasion,
          recipientName: parsedInitial.recipientName,
          senderName: parsedInitial.senderName,
          relationship: parsedInitial.relationship,
          language: parsedInitial.language,
          message: parsedInitial.message,
          customTitle: parsedInitial.customTitle || "",
        }),
      };
    }
    const defaultTpl =
      sharedOccasion === "anniversary"
        ? CELEBRATION_TEMPLATES.find((t) => t.id === "anniv-wedding")
        : CELEBRATION_TEMPLATES.find((t) => t.id === "bday-parents");
    return createDesignState(defaultTpl, globalLanguage || "en");
  });

  // Undo / Redo history
  const [historyPast, setHistoryPast] = useState([]);
  const [historyFuture, setHistoryFuture] = useState([]);
  const [isDirty, setIsDirty] = useState(false);

  const [selectedId, setSelectedId] = useState("txt-title");
  const [zoom, setZoom] = useState(1);
  const [previewMode, setPreviewMode] = useState("desktop");
  const [cropModalState, setCropModalState] = useState({
    open: false,
    elementId: null,
    isNew: false,
    src: "",
  });
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);
  const [isDraggingBg, setIsDraggingBg] = useState(false);
  const [hasManualMsgEdit, setHasManualMsgEdit] = useState(Boolean(isSharedFull));
  const [variantIdx, setVariantIdx] = useState(0);
  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState(null);
  const [previewingAudio, setPreviewingAudio] = useState(false);
  const [fullScreenGreeting, setFullScreenGreeting] = useState(
    isSharedFull ? design : null
  );

  // Template gallery & saved state
  const [tplFilter, setTplFilter] = useState("all");
  const [tplSearch, setTplSearch] = useState("");
  const [recentIds, setRecentIds] = useState(() => loadRecentTemplateIds());
  const [savedList, setSavedList] = useState(() => loadSavedGreetings());
  const [savedSearch, setSavedSearch] = useState("");
  const [savedFilter, setSavedFilter] = useState("all");

  const photoInputRef = useRef(null);
  const targetPhotoSlotRef = useRef(null);
  const customizationTrackedRef = useRef(false);

  // Warn on unsaved changes when leaving page
  useEffect(() => {
    if (!isDirty) return undefined;
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  // Clean up audio preview on unmount
  useEffect(() => () => celebrationAudio.stop(), []);

  // Resolve compressed `?c=d.<...>` links or handle invalid shared links seamlessly
  useEffect(() => {
    let active = true;
    const parsed = parseCelebrationSearchParams(searchParams);
    if (parsed.pendingCompressedCode) {
      decodeCelebrationCodeAsync(parsed.pendingCompressedCode).then((decoded) => {
        if (!active) return;
        if (!decoded) {
          setToast({
            type: "error",
            text: "This greeting link looks incomplete or invalid. You can create a new wish below.",
          });
          setFullScreenGreeting(null);
          return;
        }
        const hydrated = {
          ...createDesignState(null, decoded.language, decoded.occasion),
          senderName: decoded.senderName,
          recipientName: decoded.recipientName,
          relationship: decoded.relationship,
          language: decoded.language,
          style: decoded.style,
          occasionDate: decoded.occasionDate,
          customTitle: decoded.customTitle || "",
          backgroundId: decoded.backgroundId,
          animation: decoded.animation,
          message: decoded.message,
          elements: buildInitialElements({
            occasion: decoded.occasion,
            recipientName: decoded.recipientName,
            senderName: decoded.senderName,
            relationship: decoded.relationship,
            language: decoded.language,
            message: decoded.message,
            customTitle: decoded.customTitle || "",
          }),
        };
        setDesign(hydrated);
        setHasManualMsgEdit(true);
        setViewMode("studio");
        setFullScreenGreeting(hydrated);
      });
    } else if (parsed.invalidLink) {
      setToast({
        type: "error",
        text: "This greeting link looks incomplete or invalid. You can create a new wish below.",
      });
    }
    return () => {
      active = false;
    };
  }, [searchParams]);

  useEffect(() => {
    if (!toast) return undefined;
    const id = window.setTimeout(() => setToast(null), 3400);
    return () => window.clearTimeout(id);
  }, [toast]);

  const showToast = useCallback((text, type = "success") => {
    setToast({ text, type });
  }, []);

  const commitDesign = useCallback((updater, { recordHistory = true } = {}) => {
    setDesign((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      if (recordHistory) {
        setHistoryPast((p) => [...p.slice(-24), prev]);
        setHistoryFuture([]);
      }
      return next;
    });
    setIsDirty(true);
  }, []);

  const handleUndo = () => {
    if (historyPast.length === 0) return;
    const previous = historyPast[historyPast.length - 1];
    setHistoryPast((p) => p.slice(0, -1));
    setHistoryFuture((f) => [design, ...f.slice(0, 24)]);
    setDesign(previous);
    showToast("Undid last change");
  };

  const handleRedo = () => {
    if (historyFuture.length === 0) return;
    const next = historyFuture[0];
    setHistoryFuture((f) => f.slice(1));
    setHistoryPast((p) => [...p.slice(-24), design]);
    setDesign(next);
    showToast("Redid change");
  };

  const updateElement = useCallback(
    (id, patch, opts = { recordHistory: true }) => {
      commitDesign(
        (prev) => ({
          ...prev,
          elements: prev.elements.map((el) =>
            el.id === id ? { ...el, ...patch } : el
          ),
        }),
        opts
      );
    },
    [commitDesign]
  );

  const duplicateElement = (id) => {
    const target = design.elements.find((e) => e.id === id);
    if (!target) return;
    const copyId = `${target.type}-${Date.now()}`;
    const copy = {
      ...target,
      id: copyId,
      x: Math.min(92, (target.x || 50) + 5),
      y: Math.min(92, (target.y || 50) + 5),
      zIndex: (target.zIndex || 2) + 1,
    };
    commitDesign((prev) => ({ ...prev, elements: [...prev.elements, copy] }));
    setSelectedId(copyId);
    showToast("Duplicated element");
  };

  const deleteElement = (id) => {
    commitDesign((prev) => ({
      ...prev,
      elements: prev.elements.filter((e) => e.id !== id),
    }));
    if (selectedId === id) setSelectedId(null);
  };

  const reorderElement = (id, dir) => {
    commitDesign((prev) => ({
      ...prev,
      elements: prev.elements.map((el) => {
        if (el.id !== id) return el;
        const nextZ = Math.max(1, (el.zIndex || 2) + (dir === "up" ? 1 : -1));
        return { ...el, zIndex: nextZ };
      }),
    }));
  };

  const applyTemplate = (tpl) => {
    const parts = getGreetingParts(tpl.occasion, design.language);
    const keepMessage = hasManualMsgEdit ? design.message : generateCelebrationMessage({
      occasion: tpl.occasion,
      relationship: tpl.relationship,
      style: tpl.style,
      language: design.language,
      recipientName: design.recipientName,
    });
    const nextRecent = pushRecentTemplateId(tpl.id);
    setRecentIds(nextRecent);
    trackEvent("template_selected", {
      occasion: tpl.occasion,
      template_category: tpl.subcategory || tpl.style,
      relationship_category: tpl.relationship,
    });
    commitDesign((prev) => ({
      ...prev,
      templateId: tpl.id,
      occasion: tpl.occasion,
      subcategory: tpl.subcategory,
      relationship: tpl.relationship,
      style: tpl.style,
      backgroundId: tpl.backgroundId,
      useCustomGradient: false,
      customBgImage: "",
      animation: tpl.animation,
      audio: tpl.audio,
      message: keepMessage,
      elements: buildInitialElements({
        occasion: tpl.occasion,
        template: tpl,
        recipientName: prev.recipientName,
        senderName: prev.senderName,
        relationship: tpl.relationship,
        language: prev.language,
        message: keepMessage,
        customTitle: prev.customTitle || parts.prefix,
        textColor: tpl.textColor || "#ffffff",
        fontId: tpl.fontId || "georgia",
      }),
    }));
    setViewMode("studio");
    showToast(`Loaded template: ${tpl.title}`);
  };

  const startCustomWish = (occasion = "birthday") => {
    setHasManualMsgEdit(false);
    setDesign(createDesignState(null, globalLanguage || "en", occasion));
    setHistoryPast([]);
    setHistoryFuture([]);
    setErrors({});
    setViewMode("studio");
    setActiveTab("details");
  };

  const handleGenerateMessage = () => {
    const nextIdx = variantIdx + 1;
    setVariantIdx(nextIdx);
    const msg = generateCelebrationMessage({
      occasion: design.occasion,
      relationship: design.relationship,
      style: design.style,
      language: design.language,
      recipientName: design.recipientName,
      variantIndex: nextIdx,
    });
    setHasManualMsgEdit(false);
    commitDesign((prev) => ({
      ...prev,
      message: msg,
      elements: syncTextElement(prev.elements, "txt-message", msg),
    }));
  };

  const handleFieldChange = (field, value) => {
    commitDesign((prev) => {
      const next = { ...prev, [field]: value };
      const parts = getGreetingParts(next.occasion, next.language);

      if (field === "recipientName" || field === "relationship") {
        const recText = next.recipientName
          ? `${next.recipientName}${
              next.relationship && next.relationship !== "Other"
                ? ` · ${next.relationship}`
                : ""
            }`
          : "Your Special Someone";
        next.elements = syncTextElement(next.elements, "txt-recipient", recText);
        if (field === "relationship" && !hasManualMsgEdit) {
          const profile = getRelationshipProfile(value);
          const recStyle =
            next.occasion === "anniversary"
              ? profile.anniversaryStyle
              : profile.birthdayStyle;
          next.style = recStyle;
          const autoMsg = generateCelebrationMessage({
            occasion: next.occasion,
            relationship: value,
            style: recStyle,
            language: next.language,
            recipientName: next.recipientName,
          });
          next.message = autoMsg;
          next.elements = syncTextElement(next.elements, "txt-message", autoMsg);
        }
      }
      if (field === "senderName") {
        next.elements = syncTextElement(
          next.elements,
          "txt-sender",
          next.senderName ? `${parts.from} ${next.senderName}` : `${parts.from} Your Name`
        );
      }
      if (field === "customTitle") {
        next.elements = syncTextElement(
          next.elements,
          "txt-title",
          next.customTitle || parts.prefix
        );
      }
      if (field === "message") {
        setHasManualMsgEdit(true);
        next.elements = syncTextElement(next.elements, "txt-message", value);
      }
      if (field === "occasion" || field === "language") {
        next.elements = syncTextElement(
          next.elements,
          "txt-title",
          next.customTitle || parts.prefix
        );
        next.elements = syncTextElement(
          next.elements,
          "txt-sender",
          next.senderName ? `${parts.from} ${next.senderName}` : `${parts.from} Your Name`
        );
      }
      return next;
    });
    if (errors[field]) {
      setErrors((p) => ({ ...p, [field]: "" }));
    }
    if (field === "relationship") {
      trackEvent("relationship_selected", {
        occasion: design.occasion,
        relationship_category: value,
      });
    } else if (field === "occasion") {
      trackEvent(
        value === "anniversary" ? "anniversary_page_view" : "birthday_page_view",
        { occasion: value }
      );
    } else if (field === "style" || field === "message") {
      if (!customizationTrackedRef.current) {
        customizationTrackedRef.current = true;
        trackEvent("greeting_customized", {
          occasion: design.occasion,
          style: field === "style" ? value : design.style,
        });
      }
    }
  };

  const addTextElement = () => {
    const newId = `text-${Date.now()}`;
    commitDesign((prev) => ({
      ...prev,
      elements: [
        ...prev.elements,
        {
          id: newId,
          type: "text",
          text: "Double your smiles today! ✨",
          x: 50,
          y: 66,
          fontSize: 18,
          fontId: "poppins",
          color: "#fde68a",
          align: "center",
          bold: true,
          italic: false,
          zIndex: 5,
        },
      ],
    }));
    setSelectedId(newId);
    setActiveTab("text");
  };

  const addPhotoElement = () => {
    const newId = `photo-${Date.now()}`;
    commitDesign((prev) => ({
      ...prev,
      elements: [
        ...prev.elements,
        {
          id: newId,
          type: "photo",
          src: "",
          x: 50,
          y: 48,
          width: 26,
          height: 32,
          zoom: 1,
          panX: 0,
          panY: 0,
          rotate: 0,
          frame: "rounded",
          filter: "none",
          shadow: true,
          zIndex: 3,
        },
      ],
    }));
    setSelectedId(newId);
    setActiveTab("photos");
  };

  const addStickerElement = (emoji) => {
    const newId = `sticker-${Date.now()}`;
    commitDesign((prev) => ({
      ...prev,
      elements: [
        ...prev.elements,
        {
          id: newId,
          type: "sticker",
          emoji,
          x: 50,
          y: 28,
          scale: 1,
          rotate: 0,
          zIndex: 6,
        },
      ],
    }));
    setSelectedId(newId);
  };

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(design.message || "");
      showToast("Greeting message copied!");
    } catch {
      showToast("Copy unavailable in this browser.", "error");
    }
  };

  const handleRestoreDefaultMessage = () => {
    const msg = generateCelebrationMessage({
      occasion: design.occasion,
      relationship: design.relationship,
      style: design.style,
      language: design.language,
      recipientName: design.recipientName,
      variantIndex: 0,
    });
    setHasManualMsgEdit(false);
    setVariantIdx(0);
    commitDesign((prev) => ({
      ...prev,
      message: msg,
      elements: syncTextElement(prev.elements, "txt-message", msg),
    }));
    showToast("Default message restored.");
  };

  // CRITICAL: NEVER auto-crop or auto-insert a selected photo into the greeting.
  // First open the dedicated PhotoCropModal; only insert/update when user confirms!
  const handlePhotoUpload = async (file, slotId = null) => {
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 1100, 0.86);
      const targetId =
        slotId ||
        (selectedElement?.type === "photo" ? selectedElement.id : null) ||
        design.elements.find((e) => e.type === "photo")?.id ||
        null;

      trackEvent("photo_uploaded", {
        occasion: design.occasion,
        relationship_category: design.relationship,
      });
      setCropModalState({
        open: true,
        elementId: targetId,
        isNew: !targetId,
        src: dataUrl,
      });
    } catch (err) {
      showToast(err.message || "Could not upload photo.", "error");
    }
  };

  const handleOpenCropForSelected = () => {
    if (selectedElement?.type === "photo" && selectedElement.src) {
      setCropModalState({
        open: true,
        elementId: selectedElement.id,
        isNew: false,
        src: selectedElement.src,
      });
    }
  };

  const handleApplyCrop = (patch) => {
    if (cropModalState.isNew || !cropModalState.elementId) {
      const newId = `photo-${Date.now()}`;
      commitDesign((prev) => {
        const hadPhoto = prev.elements.some((el) => el.type === "photo");
        const baseElements = hadPhoto
          ? prev.elements
          : prev.elements.map((el) => {
              if (el.id === "txt-title" && el.y > 16) return { ...el, y: 14 };
              if (el.id === "txt-recipient" && el.y > 26) return { ...el, y: 24 };
              if (el.id === "txt-message" && el.y < 68) return { ...el, y: 74 };
              if (el.id === "txt-sender" && el.y < 86) return { ...el, y: 89 };
              return el;
            });
        return {
          ...prev,
          elements: [
            ...baseElements,
            {
              id: newId,
              type: "photo",
              x: 50,
              y: 47,
              width: patch.width || 24,
              height: patch.height || 30,
              filter: "none",
              shadow: true,
              zIndex: 3,
              ...patch,
            },
          ],
        };
      });
      setSelectedId(newId);
    } else {
      updateElement(cropModalState.elementId, patch);
      setSelectedId(cropModalState.elementId);
    }
    trackEvent("photo_cropped", {
      occasion: design.occasion,
      relationship_category: design.relationship,
    });
    showToast("Photo added with your exact crop & frame!");
    setCropModalState({ open: false, elementId: null, isNew: false, src: "" });
  };

  const handleCustomBgUpload = async (file) => {
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 1200, 0.8);
      commitDesign((prev) => ({
        ...prev,
        customBgImage: dataUrl,
        bgOpacity: 0.65,
      }));
      trackEvent("background_selected", {
        occasion: design.occasion,
        background_category: "custom_upload",
      });
      showToast("Custom background uploaded!");
    } catch (err) {
      showToast(err.message || "Could not upload background.", "error");
    }
  };

  const toggleAudioPreview = () => {
    if (previewingAudio) {
      celebrationAudio.stop();
      setPreviewingAudio(false);
    } else if (design.audio && design.audio !== "soft-none") {
      celebrationAudio.start(design.audio);
      setPreviewingAudio(true);
    }
  };

  const validate = () => {
    const next = {};
    if (!design.senderName.trim()) {
      next.senderName = "Please enter the sender name.";
    }
    if (!design.recipientName.trim()) {
      next.recipientName = "Please enter the recipient name.";
    }
    if (!design.message.trim()) {
      next.message = "Please enter or generate a greeting message.";
    }
    setErrors(next);
    if (Object.keys(next).length > 0) {
      setActiveTab("details");
      showToast("Please complete the required fields.", "error");
      return false;
    }
    return true;
  };

  const handleUpdateFullScreen = (e) => {
    if (e) e.preventDefault();
    if (!validate()) return;
    celebrationAudio.stop();
    setPreviewingAudio(false);
    const hasPhoto = design.elements.some((el) => el.type === "photo" && el.src);
    trackGreetingCreated({
      occasion: design.occasion,
      relationshipCategory: design.relationship,
      templateCategory: design.subcategory,
      language: design.language,
      style: design.style,
      hasPhoto,
    });
    trackEvent("greeting_previewed", {
      occasion: design.occasion,
      relationship_category: design.relationship,
      preview_mode: "fullscreen",
    });
    const compactCode = encodeCelebrationCode(design);
    if (compactCode) {
      setSearchParams({ c: compactCode }, { replace: false });
      encodeCelebrationCodeAsync(design).then((betterCode) => {
        if (betterCode && betterCode.length < compactCode.length) {
          setSearchParams({ c: betterCode }, { replace: true });
        }
      });
    }
    setFullScreenGreeting({ ...design });
  };

  const handleSave = () => {
    if (!validate()) return;
    const { record, list, quotaExceeded } = saveGreetingRecord(design);
    if (quotaExceeded) {
      // Gracefully offload heavy inline photos/background into IndexedDB
      const tempId =
        design.id || `cel-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      offloadDesignImagesToIdb({ ...design, id: tempId }).then((compact) => {
        const retry = saveGreetingRecord(compact);
        if (retry.quotaExceeded) {
          showToast(
            "Browser storage is full. Try removing older saved wishes or using smaller photos.",
            "error"
          );
          return;
        }
        setSavedList(retry.list);
        setDesign((prev) => ({ ...prev, id: retry.record.id }));
        setIsDirty(false);
        showToast("Saved greeting locally (photos stored in IndexedDB)!");
      });
      return;
    }
    setSavedList(list);
    setDesign((prev) => ({ ...prev, id: record.id }));
    setIsDirty(false);
    showToast(
      design.id
        ? "Updated saved greeting in this browser!"
        : "Saved greeting locally in this browser!"
    );
  };

  const handleOpenSaved = async (item, mode = "edit") => {
    const hydrated = await hydrateDesignImagesFromIdb(item);
    if (mode === "view") {
      setFullScreenGreeting(hydrated);
    } else if (mode === "png") {
      await exportStudioCard({
        design: hydrated,
        format: "png",
        fileName: `shubh-${hydrated.occasion}-${hydrated.recipientName || "wish"}`,
      });
      showToast("Downloaded PNG card!");
    } else {
      setDesign(hydrated);
      setHasManualMsgEdit(true);
      setViewMode("studio");
      showToast(`Editing greeting for ${hydrated.recipientName}`);
    }
  };

  const handleExport = async (format) => {
    const slug = (design.recipientName || design.occasion)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");
    try {
      await exportStudioCard({
        design,
        format,
        fileName: `shubh-${design.occasion}-${slug || "wish"}`,
      });
      trackGreetingDownloaded({
        occasion: design.occasion,
        downloadFormat: format,
        relationshipCategory: design.relationship,
      });
      showToast(`Downloaded ${format.toUpperCase()} card!`);
    } catch {
      showToast("Could not export image.", "error");
    }
  };

  const selectedElement = useMemo(
    () => design.elements.find((e) => e.id === selectedId) || null,
    [design.elements, selectedId]
  );

  const popularBirthdayTemplates = useMemo(
    () => CELEBRATION_TEMPLATES.filter((t) => t.occasion === "birthday").slice(0, 4),
    []
  );

  const romanticAnnivTemplates = useMemo(
    () => CELEBRATION_TEMPLATES.filter((t) => t.occasion === "anniversary").slice(0, 4),
    []
  );

  const parentTemplates = useMemo(
    () =>
      CELEBRATION_TEMPLATES.filter((t) =>
        ["bday-parents", "anniv-parents", "bday-minimal", "anniv-golden"].includes(t.id)
      ),
    []
  );

  const spouseTemplates = useMemo(
    () =>
      CELEBRATION_TEMPLATES.filter((t) =>
        ["bday-spouse", "bday-luxury", "anniv-spouse", "anniv-romantic"].includes(t.id)
      ),
    []
  );

  const bestFriendTemplates = useMemo(
    () =>
      CELEBRATION_TEMPLATES.filter((t) =>
        ["bday-best-friend", "bday-funny", "bday-siblings", "bday-photo"].includes(t.id)
      ),
    []
  );

  const relProfile = useMemo(
    () => getRelationshipProfile(design.relationship),
    [design.relationship]
  );

  const recommendedTemplate = useMemo(() => {
    const targetId =
      design.occasion === "anniversary"
        ? relProfile.anniversaryTpl
        : relProfile.birthdayTpl;
    return CELEBRATION_TEMPLATES.find((t) => t.id === targetId) || null;
  }, [design.occasion, relProfile]);

  const recentTemplates = useMemo(
    () =>
      recentIds
        .map((id) => CELEBRATION_TEMPLATES.find((t) => t.id === id))
        .filter(Boolean),
    [recentIds]
  );

  const filteredTemplates = useMemo(() => {
    const q = tplSearch.trim().toLowerCase();
    return CELEBRATION_TEMPLATES.filter((t) => {
      if (tplFilter !== "all" && t.occasion !== tplFilter) return false;
      if (!q) return true;
      return `${t.title} ${t.occasion} ${t.subcategory} ${t.relationship} ${t.style}`
        .toLowerCase()
        .includes(q);
    });
  }, [tplFilter, tplSearch]);

  const filteredSaved = useMemo(() => {
    const q = savedSearch.trim().toLowerCase();
    return savedList.filter((item) => {
      if (savedFilter !== "all" && item.occasion !== savedFilter) return false;
      if (!q) return true;
      return `${item.recipientName} ${item.senderName} ${item.relationship} ${item.message}`
        .toLowerCase()
        .includes(q);
    });
  }, [savedList, savedSearch, savedFilter]);

  const missingRequiredFields = useMemo(() => {
    const missing = [];
    if (!design.senderName.trim()) missing.push("Sender Name");
    if (!design.recipientName.trim()) missing.push("Recipient Name");
    if (!design.message.trim()) missing.push("Greeting Message");
    return missing;
  }, [design.senderName, design.recipientName, design.message]);

  const canCreateWishing = missingRequiredFields.length === 0;

  const currentFlowStep = useMemo(() => {
    if (viewMode === "dashboard") return 1;
    if (activeTab === "details") return 2;
    if (activeTab === "review") return 4;
    return 3;
  }, [viewMode, activeTab]);

  const hasPhotoUploaded = useMemo(
    () => design.elements.some((el) => el.type === "photo" && el.src),
    [design.elements]
  );

  const occMeta = getOccasionMeta(design.occasion);

  if (fullScreenGreeting) {
    return (
      <CelebrationFullScreen
        greeting={fullScreenGreeting}
        onBack={() => {
          setFullScreenGreeting(null);
          if (searchParams.has("view") || searchParams.has("c")) {
            setSearchParams({}, { replace: true });
          }
        }}
        onCreateAnother={() => {
          setFullScreenGreeting(null);
          startCustomWish(design.occasion);
          setSearchParams({}, { replace: true });
        }}
      />
    );
  }

  return (
    <div>
      {/* Hidden shared file input for clicking empty canvas photo slots */}
      <input
        ref={photoInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        style={{ display: "none" }}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handlePhotoUpload(f, targetPhotoSlotRef.current);
          e.target.value = "";
        }}
      />

      {/* Visual Photo Crop & Position Modal (opens before inserting photo) */}
      <PhotoCropModal
        isOpen={cropModalState.open}
        src={cropModalState.src}
        initialValues={
          cropModalState.isNew
            ? {}
            : design.elements.find((e) => e.id === cropModalState.elementId) || {}
        }
        onCancel={() =>
          setCropModalState({ open: false, elementId: null, isNew: false, src: "" })
        }
        onApply={handleApplyCrop}
      />

      {/* Premium Studio Header */}
      <section className={`page-hero sg-studio-hero ${design.occasion === "anniversary" ? "is-anniversary-mood" : "is-birthday-mood"}`}>
        <span className="hero-deco-dot hero-deco-1" aria-hidden="true" />
        <span className="hero-deco-dot hero-deco-2" aria-hidden="true" />
        <div className="container page-hero-inner">
          <span className="hero-pill-tag">
            <FaPalette aria-hidden="true" />
            <span>Custom Wishes Creator</span>
          </span>
          <h1>Custom Wishes Creator ✨</h1>
          <p>
            Create beautiful personalized greeting cards for 16 occasions — with
            interactive photo cropping, custom frames, stickers, backgrounds, and
            PNG/JPG export saved privately in your browser.
          </p>
          <div className="sg-studio-nav-pills" role="tablist" aria-label="Studio views">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "dashboard"}
              className={`sg-studio-nav-pill ${viewMode === "dashboard" ? "is-active" : ""}`}
              onClick={() => setViewMode("dashboard")}
            >
              Dashboard
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "studio"}
              className={`sg-studio-nav-pill ${viewMode === "studio" ? "is-active" : ""}`}
              onClick={() => setViewMode("studio")}
            >
              Design Studio{isDirty ? " •" : ""}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "saved"}
              className={`sg-studio-nav-pill ${viewMode === "saved" ? "is-active" : ""}`}
              onClick={() => setViewMode("saved")}
            >
              My Saved Wishes ({savedList.length})
            </button>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container sg-cel-container">
          {toast && (
            <div
              className={`alert-inline ${
                toast.type === "error" ? "alert-error" : "alert-success"
              }`}
              role="status"
              aria-live="polite"
            >
              {toast.type === "error" ? (
                <FaExclamationCircle aria-hidden="true" />
              ) : (
                <FaCheckCircle aria-hidden="true" />
              )}
              <span>{toast.text}</span>
            </div>
          )}

          {/* ================= VIEW 1: MODERN DASHBOARD ================= */}
          {viewMode === "dashboard" && (
            <>
              <div className="sg-studio-dash-cards">
                <button
                  type="button"
                  className="sg-dash-feature-card is-birthday"
                  onClick={() => startCustomWish("birthday")}
                >
                  <FaBirthdayCake size={28} aria-hidden="true" />
                  <div>
                    <h3>Birthday Wishes</h3>
                    <p>11 curated templates for family, friends, kids &amp; partners.</p>
                  </div>
                </button>
                <button
                  type="button"
                  className="sg-dash-feature-card is-anniversary"
                  onClick={() => startCustomWish("anniversary")}
                >
                  <FaHeart size={28} aria-hidden="true" />
                  <div>
                    <h3>Anniversary Wishes</h3>
                    <p>10 elegant designs for couples, parents &amp; jubilees.</p>
                  </div>
                </button>
                <button
                  type="button"
                  className="sg-dash-feature-card is-custom"
                  onClick={() => {
                    startCustomWish("birthday");
                    setActiveTab("text");
                  }}
                >
                  <FaPalette size={28} aria-hidden="true" />
                  <div>
                    <h3>Create Custom Wish</h3>
                    <p>Start fresh with custom text layers, photos &amp; backgrounds.</p>
                  </div>
                </button>
                <button
                  type="button"
                  className="sg-dash-feature-card is-saved"
                  onClick={() => setViewMode("saved")}
                >
                  <FaLayerGroup size={28} aria-hidden="true" />
                  <div>
                    <h3>My Saved Wishes ({savedList.length})</h3>
                    <p>Edit, duplicate, download, or share browser-saved cards.</p>
                  </div>
                </button>
              </div>

              {/* All 16 Occasion Categories */}
              <div className="surface-card">
                <div className="sg-cel-section-head">
                  <h2 style={{ margin: 0, fontSize: "1.18rem" }}>
                    Choose an Occasion (16 Categories)
                  </h2>
                </div>
                <div className="sg-occasion-grid">
                  {OCCASIONS.map((occ) => (
                    <button
                      key={occ.id}
                      type="button"
                      className="sg-occasion-pill"
                      onClick={() => {
                        const matchTpl = CELEBRATION_TEMPLATES.find(
                          (tpl) => tpl.occasion === occ.id
                        );
                        if (matchTpl) applyTemplate(matchTpl);
                        else startCustomWish(occ.id);
                      }}
                    >
                      <span aria-hidden="true">{occ.emoji}</span>
                      <span>{occ.shortLabel}</span>
                    </button>
                  ))}
                </div>
              </div>

              {recentTemplates.length > 0 && (
                <div className="surface-card">
                  <h2 style={{ margin: "0 0 0.75rem", fontSize: "1.2rem" }}>
                    Recently Used Designs
                  </h2>
                  <div className="sg-cel-tpl-grid">
                    {recentTemplates.map((tpl) => {
                      const tBg = getBackgroundById(tpl.backgroundId);
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          className="sg-cel-tpl-card"
                          onClick={() => applyTemplate(tpl)}
                        >
                          <div className="sg-cel-tpl-thumb" style={{ background: tBg.gradient }}>
                            {tBg.image && <img src={tBg.image} alt="" loading="lazy" />}
                            <span className="sg-cel-tpl-pill">{tpl.occasion}</span>
                          </div>
                          <div className="sg-cel-tpl-info">
                            <strong>{tpl.title}</strong>
                            <small>{tpl.photoSlots > 0 ? `Supports ${tpl.photoSlots} photo(s)` : tpl.style}</small>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {[
                { title: "Popular Birthday Templates", items: popularBirthdayTemplates, filter: "birthday" },
                { title: "Romantic Anniversary Templates", items: romanticAnnivTemplates, filter: "anniversary" },
                { title: "Wishes for Mother & Father", items: parentTemplates, filter: "all" },
                { title: "Wishes for Husband & Wife", items: spouseTemplates, filter: "all" },
                { title: "Best Friend Birthday Wishes", items: bestFriendTemplates, filter: "birthday" },
              ].map((section) => (
                <div key={section.title} className="surface-card">
                  <div className="sg-cel-section-head">
                    <h2 style={{ margin: 0, fontSize: "1.18rem" }}>{section.title}</h2>
                    <button
                      type="button"
                      className="sg-admin-btn-sm"
                      onClick={() => {
                        setTplFilter(section.filter);
                        setViewMode("studio");
                        setActiveTab("templates");
                      }}
                    >
                      Explore More Designs →
                    </button>
                  </div>
                  <div className="sg-cel-tpl-grid">
                    {section.items.map((tpl) => {
                      const tBg = getBackgroundById(tpl.backgroundId);
                      return (
                        <button
                          key={`${section.title}-${tpl.id}`}
                          type="button"
                          className="sg-cel-tpl-card"
                          onClick={() => applyTemplate(tpl)}
                        >
                          <div className="sg-cel-tpl-thumb" style={{ background: tBg.gradient }}>
                            {tBg.image && <img src={tBg.image} alt="" loading="lazy" />}
                            <span className="sg-cel-tpl-pill">
                              {tpl.occasion === "birthday" ? "🎂" : "💍"} {tpl.photoSlots > 0 ? "Photo" : tpl.style}
                            </span>
                          </div>
                          <div className="sg-cel-tpl-info">
                            <strong>{tpl.title}</strong>
                            <small>{tpl.relationship}</small>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </>
          )}

          {/* ================= VIEW 2: INTERACTIVE DESIGN STUDIO ================= */}
          {viewMode === "studio" && (
            <>
              {/* Clear 5-Step Guided Progress Bar */}
              <nav className="sg-studio-stepper" aria-label="Greeting creation progress">
                {[
                  { num: 1, label: "Choose Occasion", onClick: () => setViewMode("dashboard") },
                  { num: 2, label: "Personalize", onClick: () => setActiveTab("details") },
                  { num: 3, label: "Customize Design", onClick: () => setActiveTab("photos") },
                  { num: 4, label: "Create Wishing", onClick: () => setActiveTab("review") },
                  {
                    num: 5,
                    label: "Preview & Share",
                    onClick: () => handleUpdateFullScreen(),
                    disabled: !canCreateWishing,
                  },
                ].map((step) => {
                  const isActive = currentFlowStep === step.num;
                  const isDone =
                    step.num === 1 ||
                    (step.num === 2 && canCreateWishing) ||
                    (step.num === 3 && currentFlowStep > 3);
                  return (
                    <button
                      key={step.num}
                      type="button"
                      disabled={step.disabled}
                      aria-current={isActive ? "step" : undefined}
                      className={`sg-stepper-pill ${isActive ? "is-active" : ""} ${isDone ? "is-done" : ""}`}
                      onClick={step.onClick}
                    >
                      <span className="sg-stepper-num">{isDone && !isActive ? "✓" : step.num}</span>
                      <span>{step.label}</span>
                    </button>
                  );
                })}
                <span className="sg-stepper-progress-text" aria-live="polite">
                  Step {currentFlowStep} of 5
                </span>
              </nav>

              {/* Top Studio Action Toolbar */}
              <div className="surface-card sg-studio-toolbar">
                <div className="sg-studio-toolbar-group">
                  <button
                    type="button"
                    className="sg-admin-btn-sm"
                    disabled={historyPast.length === 0}
                    onClick={handleUndo}
                    aria-label="Undo"
                  >
                    <FaUndo size={11} aria-hidden="true" />
                    <span>Undo</span>
                  </button>
                  <button
                    type="button"
                    className="sg-admin-btn-sm"
                    disabled={historyFuture.length === 0}
                    onClick={handleRedo}
                    aria-label="Redo"
                  >
                    <FaRedo size={11} aria-hidden="true" />
                    <span>Redo</span>
                  </button>
                  <button
                    type="button"
                    className="sg-admin-btn-sm"
                    onClick={() => startCustomWish(design.occasion)}
                  >
                    Reset Design
                  </button>
                  <select
                    aria-label="Canvas zoom"
                    className="sg-extra-filter-input"
                    style={{ minWidth: 82, padding: "0.3rem 0.5rem" }}
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                  >
                    <option value={0.75}>75%</option>
                    <option value={1}>100%</option>
                    <option value={1.15}>115%</option>
                    <option value={1.3}>130%</option>
                  </select>
                </div>

                <div className="sg-studio-toolbar-group">
                  <button
                    type="button"
                    className="sg-admin-btn-sm"
                    onClick={() => handleExport("png")}
                  >
                    <FaDownload size={11} aria-hidden="true" />
                    <span>PNG</span>
                  </button>
                  <button
                    type="button"
                    className="sg-admin-btn-sm"
                    onClick={() => handleExport("jpg")}
                  >
                    <FaDownload size={11} aria-hidden="true" />
                    <span>JPG</span>
                  </button>
                  <button type="button" className="btn btn-outline" onClick={handleSave}>
                    <FaSave size={13} aria-hidden="true" />
                    <span>{design.id ? "Update Saved" : "Save Greeting"}</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleUpdateFullScreen}
                    disabled={!canCreateWishing}
                    title={
                      canCreateWishing
                        ? "Create and preview your personalized greeting"
                        : `Complete required fields: ${missingRequiredFields.join(", ")}`
                    }
                  >
                    <FaGift size={13} aria-hidden="true" />
                    <span>Create Wishing</span>
                  </button>
                </div>
              </div>

              <div className="sg-studio-workspace">
                {/* Left: Live Drag-and-Drop WYSIWYG Canvas */}
                <div className="sg-studio-canvas-column">
                  <div className="sg-preview-mode-bar" role="group" aria-label="Preview viewport">
                    <button
                      type="button"
                      className={`sg-preview-mode-btn ${previewMode === "desktop" ? "is-active" : ""}`}
                      aria-pressed={previewMode === "desktop"}
                      onClick={() => {
                        setPreviewMode("desktop");
                        trackEvent("greeting_previewed", {
                          occasion: design.occasion,
                          relationship_category: design.relationship,
                          preview_mode: "desktop",
                        });
                      }}
                    >
                      <FaDesktop size={12} aria-hidden="true" />
                      <span>Desktop Preview</span>
                    </button>
                    <button
                      type="button"
                      className={`sg-preview-mode-btn ${previewMode === "mobile" ? "is-active" : ""}`}
                      aria-pressed={previewMode === "mobile"}
                      onClick={() => {
                        setPreviewMode("mobile");
                        trackEvent("greeting_previewed", {
                          occasion: design.occasion,
                          relationship_category: design.relationship,
                          preview_mode: "mobile",
                        });
                      }}
                    >
                      <FaMobileAlt size={12} aria-hidden="true" />
                      <span>Mobile Preview</span>
                    </button>
                  </div>
                  <CelebrationCanvasEditor
                    design={design}
                    interactive
                    selectedId={selectedId}
                    onSelectElement={setSelectedId}
                    onUpdateElement={updateElement}
                    onDuplicateElement={duplicateElement}
                    onDeleteElement={deleteElement}
                    onReorderElement={reorderElement}
                    previewMode={previewMode}
                    zoom={zoom}
                    onDropImageFile={handlePhotoUpload}
                    onClickEmptyPhotoSlot={(slotId) => {
                      targetPhotoSlotRef.current = slotId;
                      photoInputRef.current?.click();
                    }}
                  />
                  <p className="sg-studio-hint">
                    Tip: Drag text, photos, or stickers directly on the card — or drop an image file onto a photo slot.
                  </p>
                </div>

                {/* Right: Compact Tabbed Inspector */}
                <div className="surface-card sg-studio-inspector">
                  <div className="sg-studio-tabs" role="tablist" aria-label="Editor tools">
                    {[
                      { id: "details", label: "Details", icon: FaMagic },
                      { id: "templates", label: "Templates", icon: FaLayerGroup },
                      { id: "text", label: "Text", icon: FaFont },
                      { id: "photos", label: "Photos", icon: FaCamera },
                      { id: "background", label: "Bg", icon: FaImage },
                      { id: "stickers", label: "Stickers", icon: FaSmile },
                      { id: "media", label: "Audio", icon: FaMusic },
                      { id: "review", label: "Finish", icon: FaGift },
                    ].map(({ id, label, icon: Icon }) => (
                      <button
                        key={id}
                        type="button"
                        role="tab"
                        aria-selected={activeTab === id}
                        className={`sg-studio-tab ${activeTab === id ? "is-active" : ""}`}
                        onClick={() => setActiveTab(id)}
                      >
                        <Icon size={12} aria-hidden="true" />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>

                  {/* TAB: DETAILS */}
                  {activeTab === "details" && (
                    <div className="form-grid" style={{ marginTop: "0.9rem" }}>
                      <div className="form-row-2">
                        <div className="form-group">
                          <label htmlFor="cel-sender" className="form-label">Sender Name *</label>
                          <input
                            id="cel-sender"
                            className={`form-control ${errors.senderName ? "has-error" : ""}`}
                            value={design.senderName}
                            placeholder="Your name"
                            onChange={(e) => handleFieldChange("senderName", e.target.value)}
                          />
                          {errors.senderName && <p className="form-error">{errors.senderName}</p>}
                        </div>
                        <div className="form-group">
                          <label htmlFor="cel-recipient" className="form-label">Recipient Name *</label>
                          <input
                            id="cel-recipient"
                            className={`form-control ${errors.recipientName ? "has-error" : ""}`}
                            value={design.recipientName}
                            placeholder="Recipient name"
                            onChange={(e) => handleFieldChange("recipientName", e.target.value)}
                          />
                          {errors.recipientName && <p className="form-error">{errors.recipientName}</p>}
                        </div>
                      </div>

                      <div className="form-group">
                        <label htmlFor="cel-title" className="form-label">Custom Card Title</label>
                        <input
                          id="cel-title"
                          className="form-control"
                          placeholder={getGreetingParts(design.occasion, design.language).prefix}
                          value={design.customTitle}
                          onChange={(e) => handleFieldChange("customTitle", e.target.value)}
                        />
                      </div>

                      <div className="form-row-2">
                        <div className="form-group">
                          <label htmlFor="cel-occasion" className="form-label">Occasion</label>
                          <select
                            id="cel-occasion"
                            className="form-control"
                            value={design.occasion}
                            onChange={(e) => handleFieldChange("occasion", e.target.value)}
                          >
                            {OCCASIONS.map((o) => (
                              <option key={o.id} value={o.id}>{o.emoji} {o.label}</option>
                            ))}
                          </select>
                        </div>
                        <div className="form-group">
                          <label htmlFor="cel-rel" className="form-label">Relationship</label>
                          <select
                            id="cel-rel"
                            className="form-control"
                            value={design.relationship}
                            onChange={(e) => handleFieldChange("relationship", e.target.value)}
                          >
                            {RELATIONSHIPS.map((r) => (
                              <option key={r} value={r}>{r}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="form-row-2">
                        <div className="form-group">
                          <label htmlFor="cel-lang" className="form-label">Language</label>
                          <select
                            id="cel-lang"
                            className="form-control"
                            value={design.language}
                            onChange={(e) => handleFieldChange("language", e.target.value)}
                          >
                            {LANGUAGES.map((l) => (
                              <option key={l.code} value={l.code}>{l.flag} {l.nativeName}</option>
                            ))}
                          </select>
                        </div>
                        <div className="form-group">
                          <label htmlFor="cel-style" className="form-label">Message Style</label>
                          <select
                            id="cel-style"
                            className="form-control"
                            value={design.style}
                            onChange={(e) => handleFieldChange("style", e.target.value)}
                          >
                            {MESSAGE_STYLES.map((st) => (
                              <option key={st.id} value={st.id}>{st.emoji} {st.label}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="form-row-2">
                        <div className="form-group">
                          <label htmlFor="cel-subcat" className="form-label">Category</label>
                          <select
                            id="cel-subcat"
                            className="form-control"
                            value={design.subcategory}
                            onChange={(e) => handleFieldChange("subcategory", e.target.value)}
                          >
                            {occMeta.subcategories.map((sc) => (
                              <option key={sc.id} value={sc.id}>{sc.label}</option>
                            ))}
                          </select>
                        </div>
                        <div className="form-group">
                          <label htmlFor="cel-date" className="form-label">Occasion Date</label>
                          <input
                            id="cel-date"
                            type="date"
                            className="form-control"
                            value={design.occasionDate}
                            onChange={(e) => handleFieldChange("occasionDate", e.target.value)}
                          />
                        </div>
                      </div>

                      {recommendedTemplate && (
                        <div className="sg-rel-recommend-card">
                          <div>
                            <strong>
                              {relProfile.emoji} Tailored for {design.relationship}
                            </strong>
                            <small>{relProfile.tone}</small>
                          </div>
                          <button
                            type="button"
                            className="sg-admin-btn-sm"
                            onClick={() => applyTemplate(recommendedTemplate)}
                          >
                            Apply “{recommendedTemplate.title}”
                          </button>
                        </div>
                      )}

                      <div className="form-group">
                        <div className="sg-cel-section-head">
                          <label htmlFor="cel-message" className="form-label" style={{ margin: 0 }}>
                            Greeting Message *
                          </label>
                          <div style={{ display: "inline-flex", gap: "0.3rem", flexWrap: "wrap" }}>
                            <button
                              type="button"
                              className="preset-chip"
                              onClick={handleGenerateMessage}
                              style={{ display: "inline-flex", gap: "0.3rem", alignItems: "center" }}
                            >
                              <FaMagic size={10} aria-hidden="true" />
                              <span>Generate Message</span>
                            </button>
                            <button
                              type="button"
                              className="preset-chip"
                              onClick={handleRestoreDefaultMessage}
                            >
                              Restore Default
                            </button>
                            <button
                              type="button"
                              className="preset-chip"
                              onClick={handleCopyMessage}
                            >
                              Copy Message
                            </button>
                          </div>
                        </div>
                        <textarea
                          id="cel-message"
                          rows={4}
                          className={`form-control ${errors.message ? "has-error" : ""}`}
                          value={design.message}
                          onChange={(e) => handleFieldChange("message", e.target.value)}
                        />
                        {errors.message && <p className="form-error">{errors.message}</p>}
                      </div>
                    </div>
                  )}

                  {/* TAB: TEMPLATES */}
                  {activeTab === "templates" && (
                    <div style={{ marginTop: "0.9rem" }}>
                      <div style={{ display: "flex", gap: "0.45rem", marginBottom: "0.65rem", flexWrap: "wrap" }}>
                        <input
                          type="search"
                          className="form-control"
                          style={{ flex: "1 1 140px" }}
                          placeholder="Search 21 templates..."
                          value={tplSearch}
                          onChange={(e) => setTplSearch(e.target.value)}
                        />
                        <select
                          className="form-control"
                          style={{ width: "auto" }}
                          value={tplFilter}
                          onChange={(e) => setTplFilter(e.target.value)}
                        >
                          <option value="all">All ({CELEBRATION_TEMPLATES.length})</option>
                          {OCCASIONS.map((o) => (
                            <option key={o.id} value={o.id}>
                              {o.emoji} {o.shortLabel}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="sg-studio-mini-tpl-list">
                        {filteredTemplates.map((tpl) => {
                          const tBg = getBackgroundById(tpl.backgroundId);
                          return (
                            <button
                              key={tpl.id}
                              type="button"
                              className={`sg-studio-mini-tpl ${design.templateId === tpl.id ? "is-active" : ""}`}
                              onClick={() => applyTemplate(tpl)}
                            >
                              <span
                                className="sg-studio-mini-tpl-swatch"
                                style={{ background: tBg.gradient }}
                              />
                              <span>
                                <strong>{tpl.title}</strong>
                                <small>{tpl.photoSlots > 0 ? `${tpl.photoSlots} photo slot(s) · ` : ""}{tpl.style}</small>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* TAB: TEXT */}
                  {activeTab === "text" && (
                    <div className="form-grid" style={{ marginTop: "0.9rem" }}>
                      <button type="button" className="btn btn-outline btn-block" onClick={addTextElement}>
                        <FaPlus size={12} aria-hidden="true" />
                        <span>Add New Text Element</span>
                      </button>

                      {selectedElement?.type === "text" ? (
                        <>
                          <div className="form-group">
                            <label className="form-label">Selected Text Content</label>
                            <textarea
                              rows={3}
                              className="form-control"
                              value={selectedElement.text}
                              onChange={(e) =>
                                updateElement(selectedElement.id, { text: e.target.value })
                              }
                            />
                            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.25rem", marginTop: "0.35rem" }}>
                              {QUICK_EMOJIS.map((em) => (
                                <button
                                  key={em}
                                  type="button"
                                  className="sg-admin-btn-sm"
                                  onClick={() =>
                                    updateElement(selectedElement.id, {
                                      text: `${selectedElement.text}${em}`,
                                    })
                                  }
                                >
                                  {em}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="form-row-2">
                            <div className="form-group">
                              <label className="form-label">Font</label>
                              <select
                                className="form-control"
                                value={selectedElement.fontId}
                                onChange={(e) =>
                                  updateElement(selectedElement.id, { fontId: e.target.value })
                                }
                              >
                                {FONT_OPTIONS.map((f) => (
                                  <option key={f.id} value={f.id}>{f.label}</option>
                                ))}
                              </select>
                            </div>
                            <div className="form-group">
                              <label className="form-label">Size ({selectedElement.fontSize}px)</label>
                              <input
                                type="range"
                                min={12}
                                max={58}
                                value={selectedElement.fontSize || 18}
                                onChange={(e) =>
                                  updateElement(selectedElement.id, {
                                    fontSize: Number(e.target.value),
                                  })
                                }
                              />
                            </div>
                          </div>

                          <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
                            {["left", "center", "right"].map((align) => (
                              <button
                                key={align}
                                type="button"
                                className={`sg-admin-btn-sm ${selectedElement.align === align ? "is-selected" : ""}`}
                                onClick={() => updateElement(selectedElement.id, { align })}
                                aria-label={`Align ${align}`}
                              >
                                {align === "left" ? <FaAlignLeft /> : align === "right" ? <FaAlignRight /> : <FaAlignCenter />}
                              </button>
                            ))}
                            <button
                              type="button"
                              className="sg-admin-btn-sm"
                              onClick={() => updateElement(selectedElement.id, { bold: !selectedElement.bold })}
                              aria-label="Toggle bold"
                            >
                              <FaBold />
                            </button>
                            <button
                              type="button"
                              className="sg-admin-btn-sm"
                              onClick={() => updateElement(selectedElement.id, { italic: !selectedElement.italic })}
                              aria-label="Toggle italic"
                            >
                              <FaItalic />
                            </button>
                          </div>

                          <div className="form-group">
                            <span className="form-label">Text Effect</span>
                            <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
                              {TEXT_EFFECT_OPTIONS.map((fx) => (
                                <button
                                  key={fx.id}
                                  type="button"
                                  className={`sg-crop-chip ${(selectedElement.effect || "shadow") === fx.id ? "is-active" : ""}`}
                                  onClick={() => updateElement(selectedElement.id, { effect: fx.id })}
                                >
                                  {fx.label}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="form-group">
                            <span className="form-label">Text Color</span>
                            <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", alignItems: "center" }}>
                              {TEXT_COLOR_OPTIONS.map((c) => (
                                <button
                                  key={c.id}
                                  type="button"
                                  className={`sg-cel-color-dot ${selectedElement.color === c.value ? "is-selected" : ""}`}
                                  style={{ backgroundColor: c.value }}
                                  onClick={() => updateElement(selectedElement.id, { color: c.value })}
                                  aria-label={c.label}
                                />
                              ))}
                              <input
                                type="color"
                                aria-label="Custom text color"
                                value={selectedElement.color || "#ffffff"}
                                onChange={(e) => updateElement(selectedElement.id, { color: e.target.value })}
                              />
                            </div>
                          </div>

                          <div className="form-row-2">
                            <div className="form-group">
                              <label className="form-label">Position X ({Math.round(selectedElement.x)}%)</label>
                              <input
                                type="range"
                                min={8}
                                max={92}
                                value={selectedElement.x}
                                onChange={(e) => updateElement(selectedElement.id, { x: Number(e.target.value) })}
                              />
                            </div>
                            <div className="form-group">
                              <label className="form-label">Position Y ({Math.round(selectedElement.y)}%)</label>
                              <input
                                type="range"
                                min={8}
                                max={92}
                                value={selectedElement.y}
                                onChange={(e) => updateElement(selectedElement.id, { y: Number(e.target.value) })}
                              />
                            </div>
                          </div>
                        </>
                      ) : (
                        <p style={{ color: "var(--text-muted)", fontSize: "0.86rem" }}>
                          Click any text element on the card to edit its font, size, color, or position.
                        </p>
                      )}
                    </div>
                  )}

                  {/* TAB: PHOTOS */}
                  {activeTab === "photos" && (
                    <div className="form-grid" style={{ marginTop: "0.9rem" }}>
                      <div
                        className={`sg-dropzone ${isDraggingPhoto ? "is-dragging" : ""}`}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsDraggingPhoto(true);
                        }}
                        onDragLeave={() => setIsDraggingPhoto(false)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setIsDraggingPhoto(false);
                          const f = e.dataTransfer?.files?.[0];
                          if (f) handlePhotoUpload(f);
                        }}
                      >
                        <FaUpload size={18} aria-hidden="true" />
                        <strong>Drag &amp; drop a photo here</strong>
                        <small>JPG, JPEG, PNG, WebP (max 8 MB) — opens smart crop editor automatically.</small>
                      </div>

                      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                        <label className="btn btn-primary" style={{ cursor: "pointer", flex: "1 1 130px" }}>
                          <FaUpload size={12} aria-hidden="true" />
                          <span>{selectedElement?.type === "photo" && selectedElement.src ? "Replace Photo" : "Upload Photo"}</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/jpg,image/png,image/webp"
                            style={{ display: "none" }}
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handlePhotoUpload(f);
                              e.target.value = "";
                            }}
                          />
                        </label>
                        <button type="button" className="btn btn-outline" onClick={addPhotoElement}>
                          <FaPlus size={12} aria-hidden="true" />
                          <span>Add Slot</span>
                        </button>
                      </div>

                      {selectedElement?.type === "photo" ? (
                        <>
                          {selectedElement.src && (
                            <button
                              type="button"
                              className="btn btn-outline"
                              onClick={handleOpenCropForSelected}
                              style={{ width: "100%" }}
                            >
                              <FaCrop size={12} aria-hidden="true" />
                              <span>Adjust &amp; Crop Photo (Interactive)</span>
                            </button>
                          )}
                          <div className="form-row-2">
                            <div className="form-group">
                              <label className="form-label">Frame</label>
                              <select
                                className="form-control"
                                value={selectedElement.frame || "rounded"}
                                onChange={(e) => updateElement(selectedElement.id, { frame: e.target.value })}
                              >
                                {PHOTO_FRAME_OPTIONS.map((fr) => (
                                  <option key={fr.id} value={fr.id}>{fr.label}</option>
                                ))}
                              </select>
                            </div>
                            <div className="form-group">
                              <label className="form-label">Filter</label>
                              <select
                                className="form-control"
                                value={selectedElement.filter || "none"}
                                onChange={(e) => updateElement(selectedElement.id, { filter: e.target.value })}
                              >
                                {PHOTO_FILTER_OPTIONS.map((fl) => (
                                  <option key={fl.id} value={fl.id}>{fl.label}</option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div className="form-row-2">
                            <div className="form-group">
                              <label className="form-label">Crop Zoom ({(selectedElement.zoom || 1).toFixed(2)}x)</label>
                              <input
                                type="range"
                                min={1}
                                max={2.5}
                                step={0.05}
                                value={selectedElement.zoom || 1}
                                onChange={(e) => updateElement(selectedElement.id, { zoom: Number(e.target.value) })}
                              />
                            </div>
                            <div className="form-group">
                              <label className="form-label">Rotate ({selectedElement.rotate || 0}°)</label>
                              <input
                                type="range"
                                min={-180}
                                max={180}
                                value={selectedElement.rotate || 0}
                                onChange={(e) => updateElement(selectedElement.id, { rotate: Number(e.target.value) })}
                              />
                            </div>
                          </div>

                          <div className="form-row-2">
                            <div className="form-group">
                              <label className="form-label">Pan X ({selectedElement.panX || 0}px)</label>
                              <input
                                type="range"
                                min={-80}
                                max={80}
                                value={selectedElement.panX || 0}
                                onChange={(e) => updateElement(selectedElement.id, { panX: Number(e.target.value) })}
                              />
                            </div>
                            <div className="form-group">
                              <label className="form-label">Pan Y ({selectedElement.panY || 0}px)</label>
                              <input
                                type="range"
                                min={-80}
                                max={80}
                                value={selectedElement.panY || 0}
                                onChange={(e) => updateElement(selectedElement.id, { panY: Number(e.target.value) })}
                              />
                            </div>
                          </div>

                          <div className="form-row-2">
                            <div className="form-group">
                              <label className="form-label">Width ({selectedElement.width}%)</label>
                              <input
                                type="range"
                                min={14}
                                max={56}
                                value={selectedElement.width || 26}
                                onChange={(e) => updateElement(selectedElement.id, { width: Number(e.target.value) })}
                              />
                            </div>
                            <div className="form-group">
                              <label className="form-label">Height ({selectedElement.height}%)</label>
                              <input
                                type="range"
                                min={16}
                                max={60}
                                value={selectedElement.height || 30}
                                onChange={(e) => updateElement(selectedElement.id, { height: Number(e.target.value) })}
                              />
                            </div>
                          </div>

                          <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", flexWrap: "wrap" }}>
                            <label style={{ display: "inline-flex", gap: "0.35rem", fontSize: "0.86rem" }}>
                              <input
                                type="checkbox"
                                checked={Boolean(selectedElement.shadow)}
                                onChange={(e) => updateElement(selectedElement.id, { shadow: e.target.checked })}
                              />
                              Shadow
                            </label>
                            {selectedElement.src && (
                              <button
                                type="button"
                                className="sg-admin-btn-sm is-danger"
                                onClick={() => updateElement(selectedElement.id, { src: "" })}
                              >
                                Remove Photo
                              </button>
                            )}
                          </div>
                        </>
                      ) : (
                        <p style={{ color: "var(--text-muted)", fontSize: "0.86rem" }}>
                          Upload a photo or click a photo slot on the card to crop, rotate, frame, and apply filters.
                        </p>
                      )}
                    </div>
                  )}

                  {/* TAB: BACKGROUND */}
                  {activeTab === "background" && (
                    <div className="form-grid" style={{ marginTop: "0.9rem" }}>
                      <div className="sg-cel-bg-grid" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
                        {BACKGROUND_OPTIONS.map((b) => (
                          <button
                            key={b.id}
                            type="button"
                            className={`sg-cel-bg-swatch ${!design.useCustomGradient && design.backgroundId === b.id ? "is-selected" : ""}`}
                            style={{ background: b.gradient, height: 48, color: b.isLight ? "#0f172a" : "#fff", fontSize: "0.66rem", fontWeight: 700, padding: "0.25rem" }}
                            onClick={() => {
                              commitDesign((prev) => ({
                                ...prev,
                                backgroundId: b.id,
                                useCustomGradient: false,
                                customBgImage: "",
                              }));
                              trackEvent("background_selected", {
                                occasion: design.occasion,
                                background_category: b.category,
                              });
                            }}
                          >
                            {b.category}
                          </button>
                        ))}
                      </div>

                      <div className="form-row-2">
                        <div className="form-group">
                          <label className="form-label">Custom Gradient Start</label>
                          <input
                            type="color"
                            value={design.customColorA}
                            onChange={(e) =>
                              commitDesign((prev) => ({
                                ...prev,
                                useCustomGradient: true,
                                customColorA: e.target.value,
                              }))
                            }
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Custom Gradient End</label>
                          <input
                            type="color"
                            value={design.customColorB}
                            onChange={(e) =>
                              commitDesign((prev) => ({
                                ...prev,
                                useCustomGradient: true,
                                customColorB: e.target.value,
                              }))
                            }
                          />
                        </div>
                      </div>

                      <div
                        className={`sg-dropzone ${isDraggingBg ? "is-dragging" : ""}`}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsDraggingBg(true);
                        }}
                        onDragLeave={() => setIsDraggingBg(false)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setIsDraggingBg(false);
                          const f = e.dataTransfer?.files?.[0];
                          if (f) handleCustomBgUpload(f);
                        }}
                      >
                        <FaImage size={16} aria-hidden="true" />
                        <strong>Drop custom background photo</strong>
                        <small>Or use the upload button below</small>
                      </div>

                      <div className="form-row-2">
                        <div className="form-group">
                          <label className="form-label">Background Fit</label>
                          <select
                            className="form-control"
                            value={design.bgFit || "cover"}
                            onChange={(e) => commitDesign((prev) => ({ ...prev, bgFit: e.target.value }))}
                          >
                            <option value="cover">Fill (Cover)</option>
                            <option value="contain">Fit (Show Full)</option>
                          </select>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Text Overlay Style</label>
                          <select
                            className="form-control"
                            value={design.overlayStyle || "dark"}
                            onChange={(e) => commitDesign((prev) => ({ ...prev, overlayStyle: e.target.value }))}
                          >
                            {OVERLAY_STYLE_OPTIONS.map((ov) => (
                              <option key={ov.id} value={ov.id}>{ov.label}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="form-row-2">
                        <div className="form-group">
                          <label className="form-label">
                            Image Opacity ({Math.round(design.bgOpacity * 100)}%)
                          </label>
                          <input
                            type="range"
                            min={0}
                            max={1}
                            step={0.05}
                            value={design.bgOpacity}
                            onChange={(e) =>
                              commitDesign((prev) => ({ ...prev, bgOpacity: Number(e.target.value) }))
                            }
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">
                            Overlay Opacity ({Math.round((design.overlayOpacity ?? 0.36) * 100)}%)
                          </label>
                          <input
                            type="range"
                            min={0}
                            max={0.85}
                            step={0.05}
                            value={design.overlayOpacity ?? 0.36}
                            onChange={(e) =>
                              commitDesign((prev) => ({ ...prev, overlayOpacity: Number(e.target.value) }))
                            }
                          />
                        </div>
                      </div>

                      <div className="form-row-2">
                        <div className="form-group">
                          <label className="form-label">
                            Bg Blur ({design.bgBlur || 0}px)
                          </label>
                          <input
                            type="range"
                            min={0}
                            max={16}
                            step={1}
                            value={design.bgBlur || 0}
                            onChange={(e) =>
                              commitDesign((prev) => ({ ...prev, bgBlur: Number(e.target.value) }))
                            }
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">
                            Brightness ({design.bgBrightness ?? 100}%)
                          </label>
                          <input
                            type="range"
                            min={50}
                            max={150}
                            step={5}
                            value={design.bgBrightness ?? 100}
                            onChange={(e) =>
                              commitDesign((prev) => ({ ...prev, bgBrightness: Number(e.target.value) }))
                            }
                          />
                        </div>
                      </div>

                      <div className="form-row-2">
                        <div className="form-group">
                          <label className="form-label">
                            Bg Zoom ({(design.bgZoom || 1).toFixed(2)}x)
                          </label>
                          <input
                            type="range"
                            min={1}
                            max={2.4}
                            step={0.05}
                            value={design.bgZoom || 1}
                            onChange={(e) =>
                              commitDesign((prev) => ({ ...prev, bgZoom: Number(e.target.value) }))
                            }
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">
                            Bg Pos Y ({design.bgPosY || 0}%)
                          </label>
                          <input
                            type="range"
                            min={-40}
                            max={40}
                            step={1}
                            value={design.bgPosY || 0}
                            onChange={(e) =>
                              commitDesign((prev) => ({ ...prev, bgPosY: Number(e.target.value) }))
                            }
                          />
                        </div>
                      </div>

                      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                        <label className="btn btn-outline" style={{ cursor: "pointer" }}>
                          <FaUpload size={12} aria-hidden="true" />
                          <span>{design.customBgImage ? "Replace Background" : "Upload Background"}</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/jpg,image/png,image/webp"
                            style={{ display: "none" }}
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handleCustomBgUpload(f);
                              e.target.value = "";
                            }}
                          />
                        </label>
                        <button
                          type="button"
                          className="sg-admin-btn-sm"
                          onClick={() =>
                            commitDesign((prev) => ({
                              ...prev,
                              customBgImage: "",
                              useCustomGradient: false,
                              bgOpacity: 0.34,
                              bgFit: "cover",
                              bgZoom: 1,
                              bgPosX: 0,
                              bgPosY: 0,
                              bgBlur: 0,
                              bgBrightness: 100,
                              overlayOpacity: 0.36,
                              overlayStyle: prev.occasion === "anniversary" ? "rose" : "dark",
                            }))
                          }
                        >
                          Reset Background
                        </button>
                      </div>
                    </div>
                  )}

                  {/* TAB: STICKERS */}
                  {activeTab === "stickers" && (
                    <div className="form-grid" style={{ marginTop: "0.9rem" }}>
                      <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--text-secondary)" }}>
                        Click any decoration to add it onto the card:
                      </p>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                        {STICKER_OPTIONS.map((st) => (
                          <button
                            key={st.id}
                            type="button"
                            className="chip"
                            onClick={() => addStickerElement(st.icon)}
                          >
                            {st.icon} {st.label}
                          </button>
                        ))}
                      </div>
                      {selectedElement?.type === "sticker" && (
                        <div className="form-row-2">
                          <div className="form-group">
                            <label className="form-label">Scale ({(selectedElement.scale || 1).toFixed(1)}x)</label>
                            <input
                              type="range"
                              min={0.5}
                              max={2.4}
                              step={0.1}
                              value={selectedElement.scale || 1}
                              onChange={(e) =>
                                updateElement(selectedElement.id, { scale: Number(e.target.value) })
                              }
                            />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Rotate ({selectedElement.rotate || 0}°)</label>
                            <input
                              type="range"
                              min={-180}
                              max={180}
                              value={selectedElement.rotate || 0}
                              onChange={(e) =>
                                updateElement(selectedElement.id, { rotate: Number(e.target.value) })
                              }
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB: AUDIO & MOTION */}
                  {activeTab === "media" && (
                    <div className="form-grid" style={{ marginTop: "0.9rem" }}>
                      <div className="form-group">
                        <span className="form-label">Animation Effect</span>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                          {ANIMATION_OPTIONS.map((a) => (
                            <button
                              key={a.id}
                              type="button"
                              className={`chip ${design.animation === a.id ? "active" : ""}`}
                              onClick={() =>
                                commitDesign((prev) => ({ ...prev, animation: a.id }))
                              }
                            >
                              {a.emoji} {a.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="form-group">
                        <label htmlFor="cel-audio" className="form-label">Background Music</label>
                        <select
                          id="cel-audio"
                          className="form-control"
                          value={design.audio}
                          onChange={(e) => {
                            celebrationAudio.stop();
                            setPreviewingAudio(false);
                            commitDesign((prev) => ({ ...prev, audio: e.target.value }));
                          }}
                        >
                          {AUDIO_OPTIONS.map((au) => (
                            <option key={au.id} value={au.id}>
                              {au.label} — {au.desc}
                            </option>
                          ))}
                        </select>
                      </div>

                      {design.audio !== "soft-none" && (
                        <button
                          type="button"
                          className="btn btn-outline btn-block"
                          onClick={toggleAudioPreview}
                        >
                          {previewingAudio ? <FaStop size={12} /> : <FaPlay size={12} />}
                          <span>{previewingAudio ? "Stop Audio Preview" : "Preview Selected Music"}</span>
                        </button>
                      )}
                    </div>
                  )}

                  {/* TAB: STEP 4 — REVIEW & CREATE WISHING */}
                  {activeTab === "review" && (
                    <div className="sg-review-panel" style={{ marginTop: "0.9rem" }}>
                      <h3 className="sg-review-title">
                        <FaGift aria-hidden="true" /> Review &amp; Create Wishing
                      </h3>
                      <p className="sg-review-subtitle">
                        Confirm your greeting details below, then click <strong>Create Wishing</strong> to preview, download, and share.
                      </p>

                      <dl className="sg-review-list">
                        <div>
                          <dt>Occasion</dt>
                          <dd>{occMeta.emoji} {occMeta.label}</dd>
                        </div>
                        <div>
                          <dt>Recipient</dt>
                          <dd>{design.recipientName.trim() || <span className="sg-review-missing">Missing (required)</span>}</dd>
                        </div>
                        <div>
                          <dt>Sender</dt>
                          <dd>{design.senderName.trim() || <span className="sg-review-missing">Missing (required)</span>}</dd>
                        </div>
                        <div>
                          <dt>Relationship</dt>
                          <dd>{design.relationship}</dd>
                        </div>
                        <div>
                          <dt>Language</dt>
                          <dd>
                            {LANGUAGES.find((l) => l.code === design.language)?.nativeName || design.language}
                          </dd>
                        </div>
                        <div>
                          <dt>Photo</dt>
                          <dd>{hasPhotoUploaded ? "Custom photo attached" : "No photo (optional)"}</dd>
                        </div>
                        <div>
                          <dt>Message</dt>
                          <dd className="sg-review-message">
                            {design.message.trim() || <span className="sg-review-missing">Missing (required)</span>}
                          </dd>
                        </div>
                      </dl>

                      {!canCreateWishing && (
                        <div className="alert-inline alert-error" role="alert">
                          <FaExclamationCircle aria-hidden="true" />
                          <span>
                            Please complete: <strong>{missingRequiredFields.join(", ")}</strong>
                          </span>
                        </div>
                      )}

                      <div className="sg-review-actions">
                        <button
                          type="button"
                          className="btn btn-primary btn-block"
                          onClick={handleUpdateFullScreen}
                          disabled={!canCreateWishing}
                        >
                          <FaGift aria-hidden="true" />
                          <span>Create Wishing</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline btn-block"
                          onClick={handleSave}
                          disabled={!canCreateWishing}
                        >
                          <FaSave aria-hidden="true" />
                          <span>{design.id ? "Update Saved" : "Save Greeting"}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Bottom Step Navigation (Back / Continue) */}
                  <div className="sg-step-footer-nav">
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => {
                        if (activeTab === "details") {
                          setViewMode("dashboard");
                        } else if (activeTab === "review") {
                          setActiveTab("photos");
                        } else {
                          setActiveTab("details");
                        }
                      }}
                    >
                      <FaArrowLeft size={12} aria-hidden="true" />
                      <span>
                        {activeTab === "details"
                          ? "Back to Occasions"
                          : activeTab === "review"
                          ? "Back to Design"
                          : "Back to Details"}
                      </span>
                    </button>

                    {activeTab === "details" && (
                      <button
                        type="button"
                        className="btn btn-primary"
                        disabled={!canCreateWishing}
                        onClick={() => setActiveTab("templates")}
                        title={
                          canCreateWishing
                            ? "Continue to Customize Design"
                            : `Complete required fields: ${missingRequiredFields.join(", ")}`
                        }
                      >
                        <span>Continue to Design</span>
                        <FaArrowRight size={12} aria-hidden="true" />
                      </button>
                    )}

                    {activeTab !== "details" && activeTab !== "review" && (
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => setActiveTab("review")}
                      >
                        <span>Review &amp; Finish</span>
                        <FaArrowRight size={12} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ================= VIEW 3: MY SAVED WISHES ================= */}
          {viewMode === "saved" && (
            <div className="surface-card">
              <div className="sg-cel-section-head">
                <div>
                  <h2 style={{ margin: 0, fontSize: "1.25rem" }}>
                    My Saved Wishes ({savedList.length})
                  </h2>
                  <p style={{ margin: "0.2rem 0 0", fontSize: "0.84rem", color: "var(--text-secondary)" }}>
                    Stored locally in this browser &amp; device (localStorage). Clearing browser data removes saved cards.
                  </p>
                </div>
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                  <div style={{ position: "relative" }}>
                    <FaSearch
                      aria-hidden="true"
                      style={{
                        position: "absolute",
                        left: "0.7rem",
                        top: "50%",
                        transform: "translateY(-50%)",
                        color: "var(--text-muted)",
                        fontSize: "0.78rem",
                      }}
                    />
                    <input
                      type="search"
                      className="form-control"
                      style={{ paddingLeft: "2rem", minWidth: 180 }}
                      placeholder="Search saved wishes..."
                      value={savedSearch}
                      onChange={(e) => setSavedSearch(e.target.value)}
                    />
                  </div>
                  <select
                    className="form-control"
                    style={{ width: "auto" }}
                    value={savedFilter}
                    onChange={(e) => setSavedFilter(e.target.value)}
                  >
                    <option value="all">All Occasions</option>
                    {OCCASIONS.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.emoji} {o.shortLabel}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {filteredSaved.length === 0 ? (
                <div style={{ textAlign: "center", padding: "2rem 1rem", color: "var(--text-muted)" }}>
                  {savedList.length === 0
                    ? "No saved greetings yet. Open the Design Studio and click Save Greeting!"
                    : "No saved greetings match your filter."}
                </div>
              ) : (
                <div className="sg-cel-saved-grid">
                  {filteredSaved.map((item) => {
                    const sBg = getBackgroundById(item.backgroundId);
                    return (
                      <article key={item.id} className="sg-cel-saved-card">
                        <div className="sg-cel-saved-head" style={{ background: sBg.gradient }}>
                          <span>{item.occasion === "birthday" ? "🎂 Birthday" : "💍 Anniversary"}</span>
                          {item.occasionDate && <small>{item.occasionDate}</small>}
                        </div>
                        <div className="sg-cel-saved-body">
                          <h3 style={{ margin: "0 0 0.2rem", fontSize: "1rem" }}>
                            {item.recipientName}
                            {item.relationship ? ` (${item.relationship})` : ""}
                          </h3>
                          <p className="sg-cel-saved-msg">{item.message}</p>
                          <small style={{ color: "var(--text-muted)" }}>From: {item.senderName}</small>
                          <div className="sg-cel-saved-actions">
                            <button
                              type="button"
                              className="sg-admin-btn-sm"
                              onClick={() => handleOpenSaved(item, "view")}
                            >
                              <FaEye aria-hidden="true" />
                              <span>View</span>
                            </button>
                            <button
                              type="button"
                              className="sg-admin-btn-sm"
                              onClick={() => handleOpenSaved(item, "edit")}
                            >
                              <FaEdit aria-hidden="true" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              className="sg-admin-btn-sm"
                              onClick={() => {
                                const next = duplicateGreetingRecord(item.id);
                                setSavedList(next);
                                showToast("Duplicated saved greeting!");
                              }}
                            >
                              <FaCopy aria-hidden="true" />
                              <span>Copy</span>
                            </button>
                            <button
                              type="button"
                              className="sg-admin-btn-sm"
                              onClick={() => handleOpenSaved(item, "png")}
                            >
                              <FaDownload aria-hidden="true" />
                              <span>PNG</span>
                            </button>
                            <button
                              type="button"
                              className="sg-admin-btn-sm is-danger"
                              onClick={() => {
                                if (!window.confirm(`Delete saved greeting for "${item.recipientName}"?`)) return;
                                deleteAssetsByPrefix(`${item.id}-`);
                                setSavedList(deleteGreetingRecord(item.id));
                                showToast("Saved greeting deleted.");
                              }}
                            >
                              <FaTrash aria-hidden="true" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
