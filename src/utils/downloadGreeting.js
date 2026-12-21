// Generates a real downloadable 1200x630 PNG greeting card via HTML5 Canvas.
// Pure local drawing avoids cross-origin canvas tainting issues.

function wrapLines(ctx, text, maxWidth) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = "";

  for (let i = 0; i < words.length; i += 1) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = words[i];
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function downloadGreetingCard({
  title,
  recipient,
  message,
  sender,
  colors = ["#0a524c", "#0f766e", "#b45309"],
  accent = "#fde68a",
  fileName = "shubh-greeting.png",
}) {
  if (typeof document === "undefined") return false;

  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext("2d");
  if (!ctx) return false;

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, colors[0] || "#0a524c");
  grad.addColorStop(0.55, colors[1] || colors[0] || "#0f766e");
  grad.addColorStop(1, colors[2] || colors[1] || "#b45309");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle decorative glow circles
  ctx.save();
  ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
  ctx.beginPath();
  ctx.arc(160, 120, 180, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(1060, 520, 210, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Elegant double frame
  ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
  ctx.lineWidth = 3;
  ctx.strokeRect(34, 34, canvas.width - 68, canvas.height - 68);
  ctx.strokeStyle = "rgba(253, 230, 138, 0.45)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(48, 48, canvas.width - 96, canvas.height - 96);

  // Corner sparkles
  ctx.fillStyle = accent;
  ctx.font = "28px serif";
  ctx.textAlign = "center";
  ctx.fillText("✦", 82, 92);
  ctx.fillText("✦", canvas.width - 82, 92);
  ctx.fillText("✦", 82, canvas.height - 74);
  ctx.fillText("✦", canvas.width - 82, canvas.height - 74);

  // Top badge
  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  ctx.font = "600 18px Poppins, Arial, sans-serif";
  ctx.fillText("SHUBH GREETINGS", canvas.width / 2, 118);

  // Main greeting title
  ctx.fillStyle = accent;
  ctx.font = "700 58px Georgia, serif";
  ctx.fillText(title, canvas.width / 2, 200, canvas.width - 180);

  let y = 268;
  // Recipient
  if (recipient && recipient.trim()) {
    ctx.fillStyle = "#ffffff";
    ctx.font = "600 28px Poppins, Arial, sans-serif";
    ctx.fillText(recipient.trim(), canvas.width / 2, y, canvas.width - 200);
    y += 52;
  }

  // Wrapped message
  ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
  ctx.font = "400 26px Poppins, Arial, sans-serif";
  const lines = wrapLines(ctx, message || "", canvas.width - 260).slice(0, 4);
  lines.forEach((line) => {
    ctx.fillText(line, canvas.width / 2, y, canvas.width - 220);
    y += 40;
  });

  // Sender signature
  if (sender && sender.trim()) {
    ctx.fillStyle = accent;
    ctx.font = "700 30px Georgia, serif";
    ctx.fillText(sender.trim(), canvas.width / 2, Math.max(y + 38, 495), canvas.width - 200);
  }

  // Footer subtle mark
  ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
  ctx.font = "400 16px Poppins, Arial, sans-serif";
  ctx.fillText("Create & share your own festive wish", canvas.width / 2, 560);

  const link = document.createElement("a");
  link.download = fileName;
  link.href = canvas.toDataURL("image/png");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}

// Dedicated customizable PNG renderer for Birthday & Anniversary greeting cards
export function downloadCelebrationCard({
  title,
  recipient,
  relationship = "",
  occasionDate = "",
  message,
  sender,
  colors = ["#4c1d95", "#be185d", "#d97706"],
  accent = "#fde68a",
  textColor = "#ffffff",
  fontFamily = "Poppins, Arial, sans-serif",
  stickers = [],
  layout = "classic",
  fileName = "shubh-celebration-card.png",
}) {
  if (typeof document === "undefined") return false;

  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 675;
  const ctx = canvas.getContext("2d");
  if (!ctx) return false;

  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, colors[0] || "#4c1d95");
  grad.addColorStop(0.52, colors[1] || colors[0] || "#be185d");
  grad.addColorStop(1, colors[2] || colors[1] || "#d97706");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Soft decorative orbs
  ctx.save();
  ctx.fillStyle = "rgba(255,255,255,0.09)";
  ctx.beginPath();
  ctx.arc(170, 130, 180, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(1050, 560, 210, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (layout !== "minimal") {
    ctx.strokeStyle = "rgba(255,255,255,0.34)";
    ctx.lineWidth = layout === "classic" ? 3 : 1.5;
    ctx.strokeRect(34, 34, canvas.width - 68, canvas.height - 68);
  }

  // Optional corner sticker emojis
  const stickerIcons = Array.isArray(stickers) ? stickers.slice(0, 4) : [];
  const positions = [
    [96, 108],
    [canvas.width - 96, 108],
    [96, canvas.height - 84],
    [canvas.width - 96, canvas.height - 84],
  ];
  ctx.font = "42px sans-serif";
  ctx.textAlign = "center";
  stickerIcons.forEach((icon, idx) => {
    const [x, y] = positions[idx];
    ctx.fillText(icon, x, y);
  });

  // Top brand label
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.font = "600 18px Poppins, Arial, sans-serif";
  ctx.fillText("SHUBH GREETINGS", canvas.width / 2, 102);

  // Title
  ctx.fillStyle = accent;
  ctx.font = `700 58px ${fontFamily}`;
  ctx.fillText(title || "Happy Celebration", canvas.width / 2, 184, canvas.width - 200);

  let y = 240;
  if (recipient && recipient.trim()) {
    ctx.fillStyle = textColor;
    ctx.font = `600 28px ${fontFamily}`;
    const relSuffix = relationship ? ` (${relationship})` : "";
    ctx.fillText(`${recipient.trim()}${relSuffix}`, canvas.width / 2, y, canvas.width - 200);
    y += 42;
  }

  if (occasionDate) {
    ctx.fillStyle = "rgba(255,255,255,0.82)";
    ctx.font = "500 20px Poppins, Arial, sans-serif";
    ctx.fillText(occasionDate, canvas.width / 2, y, canvas.width - 200);
    y += 38;
  }

  ctx.fillStyle = textColor;
  ctx.font = `400 25px ${fontFamily}`;
  const lines = wrapLines(ctx, message || "", canvas.width - 260).slice(0, 6);
  lines.forEach((line) => {
    ctx.fillText(line, canvas.width / 2, y, canvas.width - 240);
    y += 38;
  });

  if (sender && sender.trim()) {
    ctx.fillStyle = accent;
    ctx.font = `700 30px ${fontFamily}`;
    ctx.fillText(sender.trim(), canvas.width / 2, Math.max(y + 38, 560), canvas.width - 220);
  }

  const link = document.createElement("a");
  link.download = fileName;
  link.href = canvas.toDataURL("image/png");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}
