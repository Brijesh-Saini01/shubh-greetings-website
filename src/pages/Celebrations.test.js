import React from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";

jest.mock(
  "react-router-dom",
  () => {
    const ReactLib = require("react");
    return {
      useSearchParams: () => [new URLSearchParams(), jest.fn()],
      useNavigate: () => jest.fn(),
      Link: ({ to, children, ...rest }) =>
        ReactLib.createElement("a", { href: typeof to === "string" ? to : "/", ...rest }, children),
    };
  },
  { virtual: true }
);

import {
  BACKGROUND_OPTIONS,
  CELEBRATION_STORAGE_KEY,
  CELEBRATION_TEMPLATES,
  generateCelebrationMessage,
  MESSAGE_STYLES,
  OCCASIONS,
  PHOTO_FRAME_OPTIONS,
  RELATIONSHIPS,
} from "../data/celebrationsConfig";
import { validateUploadedImageFile, verifyImageMagicBytes } from "../utils/celebrationImage";
import { PreferencesProvider } from "../context/PreferencesContext";
import PhotoCropModal from "../components/PhotoCropModal";
import Celebrations from "./Celebrations";

beforeEach(() => {
  window.localStorage.clear();
  jest.spyOn(window, "confirm").mockReturnValue(true);
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

test("exposes all 16 occasion categories, 35 templates, 16 backgrounds, 9 frame shapes, and 16 relationships", () => {
  expect(OCCASIONS.map((o) => o.id)).toEqual([
    "birthday",
    "anniversary",
    "wedding",
    "engagement",
    "love",
    "friendship",
    "congratulations",
    "thank-you",
    "good-luck",
    "farewell",
    "retirement",
    "new-baby",
    "get-well",
    "apology",
    "appreciation",
    "custom",
  ]);
  expect(CELEBRATION_TEMPLATES.filter((t) => t.occasion === "birthday")).toHaveLength(11);
  expect(CELEBRATION_TEMPLATES.filter((t) => t.occasion === "anniversary")).toHaveLength(10);
  expect(CELEBRATION_TEMPLATES).toHaveLength(35);
  expect(BACKGROUND_OPTIONS).toHaveLength(16);
  expect(MESSAGE_STYLES).toHaveLength(9);
  expect(RELATIONSHIPS).toHaveLength(16);
  expect(RELATIONSHIPS).toContain("Grandparents");
  expect(PHOTO_FRAME_OPTIONS.map((f) => f.id)).toEqual(
    expect.arrayContaining(["none", "square", "rounded", "circle", "oval", "heart", "polaroid", "gold", "glow"])
  );
});

test("validates uploaded photo formats and max size (8 MB)", () => {
  expect(validateUploadedImageFile({ type: "image/jpeg", size: 500000 }).valid).toBe(true);
  expect(validateUploadedImageFile({ type: "image/png", size: 500000 }).valid).toBe(true);
  expect(validateUploadedImageFile({ type: "image/webp", size: 500000 }).valid).toBe(true);
  expect(validateUploadedImageFile({ type: "application/pdf", size: 1000 }).valid).toBe(false);
  expect(validateUploadedImageFile({ type: "image/jpeg", size: 9 * 1024 * 1024 }).valid).toBe(false);
  // Spoofed MIME with .svg / .html extension MUST be rejected
  expect(validateUploadedImageFile({ name: "evil.svg", type: "image/png", size: 1000 }).valid).toBe(false);
  expect(validateUploadedImageFile({ name: "payload.html", type: "image/jpeg", size: 1000 }).valid).toBe(false);
  expect(validateUploadedImageFile({ name: "portrait.jpg", type: "image/jpeg", size: 1000 }).valid).toBe(true);
});

test("verifyImageMagicBytes accepts real JPEG/PNG headers and rejects spoofed HTML/text files", async () => {
  const makeFakeFile = (bytes) => ({
    slice: (start, end) => ({
      arrayBuffer: async () => new Uint8Array(bytes.slice(start, end)).buffer,
    }),
  });
  expect(await verifyImageMagicBytes(makeFakeFile([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0]))).toBe(true);
  expect(await verifyImageMagicBytes(makeFakeFile([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe(true);
  // Spoofed "<html>" renamed to .jpg with fake image/jpeg MIME
  expect(await verifyImageMagicBytes(makeFakeFile([0x3c, 0x68, 0x74, 0x6d, 0x6c, 0x3e]))).toBe(false);
});

test("generates English and Hindi messages for every single one of the 16 occasions", () => {
  for (const occ of OCCASIONS) {
    const en = generateCelebrationMessage({
      occasion: occ.id,
      language: "en",
      recipientName: "Alex",
    });
    const hi = generateCelebrationMessage({
      occasion: occ.id,
      language: "hi",
      recipientName: "अमित",
    });
    expect(en).toContain("Alex");
    expect(hi).toContain("अमित");
  }
});

test("PhotoCropModal supports ratio, heart/oval/circle frames, fit, zoom, rotate, and Confirm/Cancel", () => {
  const onApply = jest.fn();
  const onCancel = jest.fn();
  render(
    <PhotoCropModal
      isOpen
      src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII="
      initialValues={{ cropRatio: "square", frame: "rounded", zoom: 1, rotate: 0, panX: 0, panY: 0, panUnit: "pct" }}
      onCancel={onCancel}
      onApply={onApply}
    />
  );

  expect(screen.getByRole("dialog", { name: /Crop and position photo/i })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /Portrait \(3:4\)/i }));
  fireEvent.click(screen.getByRole("button", { name: /^Heart$/i }));
  fireEvent.click(screen.getByRole("button", { name: /Fit Full Photo/i }));
  fireEvent.click(screen.getByRole("button", { name: /Zoom in/i }));
  fireEvent.click(screen.getByRole("button", { name: /Rotate right 90 degrees/i }));
  fireEvent.click(screen.getByRole("button", { name: /Confirm & Apply Photo/i }));

  expect(onApply).toHaveBeenCalledTimes(1);
  expect(onApply).toHaveBeenCalledWith(
    expect.objectContaining({
      cropRatio: "portrait",
      frame: "heart",
      fitMode: "contain",
      zoom: 1.1,
      rotate: 90,
      panUnit: "pct",
    })
  );
});

test("Custom Wishes Creator dashboard renders 16 occasions, step progress, Desktop/Mobile preview, undo/redo, and non-overwriting edits", () => {
  render(
    <PreferencesProvider>
      <Celebrations />
    </PreferencesProvider>
  );

  expect(screen.getByRole("heading", { name: /Custom Wishes Creator/i })).toBeInTheDocument();
  expect(screen.getByText(/Choose an Occasion \(16 Categories\)/i)).toBeInTheDocument();
  expect(screen.getAllByRole("button", { name: /Wedding/i }).length).toBeGreaterThan(0);
  expect(screen.getByRole("button", { name: /Thank You/i })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /Retirement/i })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /Apology/i })).toBeInTheDocument();

  // Launch studio via Birthday Wishes
  fireEvent.click(screen.getByRole("button", { name: /Birthday Wishes/i }));
  expect(screen.getByRole("navigation", { name: /Greeting creation progress/i })).toBeInTheDocument();

  const mobileBtn = screen.getByRole("button", { name: /Mobile Preview/i });
  fireEvent.click(mobileBtn);
  expect(mobileBtn).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(screen.getByRole("button", { name: /Desktop Preview/i }));

  fireEvent.change(screen.getByLabelText(/Sender Name/i), { target: { value: "Rohan" } });
  fireEvent.change(screen.getByLabelText(/Recipient Name/i), { target: { value: "Ananya" } });
  fireEvent.change(screen.getByLabelText(/Greeting Message/i), {
    target: { value: "My handcrafted personal message!" },
  });

  // Switch template -> manual message MUST NOT be overwritten
  fireEvent.click(screen.getByRole("tab", { name: /Templates/i }));
  fireEvent.click(screen.getByRole("button", { name: /Luxury Birthday/i }));
  fireEvent.click(screen.getByRole("tab", { name: /Details/i }));
  expect(screen.getByLabelText(/Greeting Message/i).value).toBe("My handcrafted personal message!");

  fireEvent.click(screen.getByRole("button", { name: /Undo/i }));
  expect(screen.getByRole("button", { name: /Redo/i })).not.toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: /Redo/i }));

  jest.useFakeTimers();
  fireEvent.click(screen.getByRole("button", { name: /^Create Wishing$/i }));
  const dialog = screen.getByRole("dialog");
  expect(dialog).toHaveAttribute("data-stage", "CREATE_WISHING_CLICKED");

  act(() => {
    jest.advanceTimersByTime(150);
  });
  expect(dialog).toHaveAttribute("data-stage", "PREPARING_GREETING");

  act(() => {
    jest.advanceTimersByTime(280);
  });
  expect(dialog).toHaveAttribute("data-stage", "ANIMATED_TRANSITION");

  act(() => {
    jest.advanceTimersByTime(500);
  });
  expect(dialog).toHaveAttribute("data-stage", "FULL_SCREEN_GREETING_REVEAL");

  act(() => {
    jest.advanceTimersByTime(450);
  });
  expect(dialog).toHaveAttribute("data-stage", "FINAL_GREETING_VISIBLE");

  // Completely distraction-free: NO Sound On/Off button, NO Replay button, NO Step 5 badge
  expect(within(dialog).queryByRole("button", { name: /mute|sound|replay/i })).not.toBeInTheDocument();
  expect(within(dialog).queryByText(/Step 5 of 5/i)).not.toBeInTheDocument();
  expect(within(dialog).getByRole("button", { name: /Edit Greeting/i })).toBeInTheDocument();
  expect(within(dialog).getByRole("button", { name: /PNG/i })).toBeInTheDocument();
  expect(within(dialog).getByRole("button", { name: /JPG/i })).toBeInTheDocument();
  const waLink = within(dialog).getByRole("link", { name: /WhatsApp/i });
  expect(waLink.getAttribute("href")).toContain(encodeURIComponent("?c=u."));
  expect(within(dialog).getByRole("link", { name: /Facebook/i })).toBeInTheDocument();
  expect(within(dialog).getByRole("link", { name: /Telegram/i })).toBeInTheDocument();
  expect(within(dialog).getByRole("button", { name: /Instagram/i })).toBeInTheDocument();
  expect(within(dialog).getByRole("button", { name: /Copy Link/i })).toBeInTheDocument();
  expect(within(dialog).queryByRole("timer")).not.toBeInTheDocument();

  // Edit Greeting returns to editor with entered data 100% preserved
  fireEvent.click(within(dialog).getByRole("button", { name: /Edit Greeting/i }));
  jest.useRealTimers();
  expect(screen.getByLabelText(/Sender Name/i).value).toBe("Rohan");
  expect(screen.getByLabelText(/Recipient Name/i).value).toBe("Ananya");
  expect(screen.getByLabelText(/Greeting Message/i).value).toBe("My handcrafted personal message!");
});

test("supports 5-step Back/Continue navigation and disables Create Wishing when required fields are missing", () => {
  render(
    <PreferencesProvider>
      <Celebrations />
    </PreferencesProvider>
  );

  // Step 1 -> Step 2 (Birthday)
  fireEvent.click(screen.getByRole("button", { name: /Birthday Wishes/i }));
  expect(screen.getByText(/Step 2 of 5/i)).toBeInTheDocument();

  // Required fields missing -> Continue to Design & Create Wishing disabled
  const createBtn = screen.getByRole("button", { name: /^Create Wishing$/i });
  const continueBtn = screen.getByRole("button", { name: /Continue to Design/i });
  expect(createBtn).toBeDisabled();
  expect(continueBtn).toBeDisabled();

  // Fill required fields -> buttons enable immediately
  fireEvent.change(screen.getByLabelText(/Sender Name/i), { target: { value: "Kavya" } });
  fireEvent.change(screen.getByLabelText(/Recipient Name/i), { target: { value: "Arjun" } });
  expect(createBtn).not.toBeDisabled();
  expect(continueBtn).not.toBeDisabled();

  // Step 2 -> Step 3 -> Step 4 -> Back to Step 3 -> Step 2 (data preserved)
  fireEvent.click(continueBtn);
  expect(screen.getByText(/Step 3 of 5/i)).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: /Review & Finish/i }));
  expect(screen.getByText(/Step 4 of 5/i)).toBeInTheDocument();
  expect(screen.getByText("Kavya")).toBeInTheDocument();
  expect(screen.getByText("Arjun")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: /Back to Design/i }));
  expect(screen.getByText(/Step 3 of 5/i)).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: /Back to Details/i }));
  expect(screen.getByText(/Step 2 of 5/i)).toBeInTheDocument();
  expect(screen.getByLabelText(/Sender Name/i).value).toBe("Kavya");
  expect(screen.getByLabelText(/Recipient Name/i).value).toBe("Arjun");
});

test("saves, restores across remount, duplicates, edits, and deletes wishes in localStorage", () => {
  const { unmount } = render(
    <PreferencesProvider>
      <Celebrations />
    </PreferencesProvider>
  );

  fireEvent.click(screen.getByRole("button", { name: /Anniversary Wishes/i }));
  fireEvent.change(screen.getByLabelText(/Sender Name/i), { target: { value: "Amit" } });
  fireEvent.change(screen.getByLabelText(/Recipient Name/i), { target: { value: "Neha" } });
  fireEvent.change(screen.getByLabelText(/Greeting Message/i), {
    target: { value: "Happy anniversary forever!" },
  });
  fireEvent.click(screen.getByRole("button", { name: /Save Greeting/i }));
  expect(JSON.parse(window.localStorage.getItem(CELEBRATION_STORAGE_KEY))).toHaveLength(1);

  unmount();

  render(
    <PreferencesProvider>
      <Celebrations />
    </PreferencesProvider>
  );
  fireEvent.click(screen.getByRole("tab", { name: /My Saved Wishes/i }));
  expect(screen.getByText(/Happy anniversary forever!/i)).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: /Copy/i }));
  expect(JSON.parse(window.localStorage.getItem(CELEBRATION_STORAGE_KEY))).toHaveLength(2);

  fireEvent.click(screen.getAllByRole("button", { name: /Delete/i })[0]);
  expect(JSON.parse(window.localStorage.getItem(CELEBRATION_STORAGE_KEY))).toHaveLength(1);
});
