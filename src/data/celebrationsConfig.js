// Centralized Birthday & Anniversary Wishes Studio Configuration (100% Frontend-Only)
// Zero backend, database, external AI, or API keys required.

export const CELEBRATION_STORAGE_KEY = "sg-saved-celebrations";
export const RECENT_TEMPLATES_KEY = "sg-recent-celebration-templates";

export const OCCASIONS = [
  {
    id: "birthday",
    label: "Birthday Wishes",
    shortLabel: "Birthday",
    emoji: "🎂",
    titleEn: "Happy Birthday",
    titleHi: "जन्मदिन मुबारक",
    subcategories: [
      { id: "kids", label: "Kids Birthday" },
      { id: "best-friend", label: "Best Friend Birthday" },
      { id: "parents", label: "Mother & Father Birthday" },
      { id: "siblings", label: "Brother & Sister Birthday" },
      { id: "spouse", label: "Husband & Wife Birthday" },
      { id: "partner", label: "Boyfriend & Girlfriend Birthday" },
      { id: "luxury", label: "Luxury Birthday" },
      { id: "floral", label: "Floral Birthday" },
      { id: "funny", label: "Funny Birthday" },
      { id: "minimal", label: "Minimal Birthday" },
      { id: "photo", label: "Photo Birthday" },
    ],
  },
  {
    id: "anniversary",
    label: "Anniversary Wishes",
    shortLabel: "Anniversary",
    emoji: "💍",
    titleEn: "Happy Anniversary",
    titleHi: "सालगिरह मुबारक",
    subcategories: [
      { id: "wedding", label: "Wedding Anniversary" },
      { id: "romantic", label: "Romantic Anniversary" },
      { id: "parents", label: "Parents Anniversary" },
      { id: "spouse", label: "Husband & Wife" },
      { id: "first", label: "First Anniversary" },
      { id: "silver", label: "Silver Jubilee (25th)" },
      { id: "golden", label: "Golden Jubilee (50th)" },
      { id: "floral", label: "Floral Anniversary" },
      { id: "elegant", label: "Elegant Anniversary" },
      { id: "photo", label: "Photo Anniversary" },
    ],
  },
  {
    id: "wedding",
    label: "Wedding Wishes",
    shortLabel: "Wedding",
    emoji: "👰",
    titleEn: "Happy Wedding",
    titleHi: "विवाह की शुभकामनाएँ",
    subcategories: [
      { id: "wedding", label: "Traditional Wedding" },
      { id: "couple", label: "Couple Blessings" },
    ],
  },
  {
    id: "engagement",
    label: "Engagement",
    shortLabel: "Engagement",
    emoji: "💎",
    titleEn: "Happy Engagement",
    titleHi: "सगाई की बधाई",
    subcategories: [
      { id: "engagement", label: "Ring Ceremony" },
      { id: "romantic", label: "Romantic Wishes" },
    ],
  },
  {
    id: "love",
    label: "Love & Romance",
    shortLabel: "Love",
    emoji: "❤️",
    titleEn: "With All My Love",
    titleHi: "ढेर सारा प्यार",
    subcategories: [
      { id: "romance", label: "Love Note" },
      { id: "couple", label: "Thinking of You" },
    ],
  },
  {
    id: "friendship",
    label: "Friendship",
    shortLabel: "Friendship",
    emoji: "🤝",
    titleEn: "Cheers to Friendship",
    titleHi: "दोस्ती के नाम",
    subcategories: [
      { id: "best-friend", label: "Best Friends" },
      { id: "fun", label: "Fun & Memories" },
    ],
  },
  {
    id: "congratulations",
    label: "Congratulations",
    shortLabel: "Congrats",
    emoji: "🏆",
    titleEn: "Congratulations!",
    titleHi: "हार्दिक बधाई!",
    subcategories: [
      { id: "success", label: "Success & Promotion" },
      { id: "graduation", label: "Achievement" },
    ],
  },
  {
    id: "thank-you",
    label: "Thank You",
    shortLabel: "Thank You",
    emoji: "🙏",
    titleEn: "Thank You So Much",
    titleHi: "दिल से धन्यवाद",
    subcategories: [
      { id: "gratitude", label: "Heartfelt Thanks" },
      { id: "formal", label: "Formal Thanks" },
    ],
  },
  {
    id: "good-luck",
    label: "Good Luck",
    shortLabel: "Good Luck",
    emoji: "🍀",
    titleEn: "Best of Luck!",
    titleHi: "ढेर सारी शुभकामनाएँ!",
    subcategories: [
      { id: "exams", label: "Exams & New Start" },
      { id: "career", label: "New Journey" },
    ],
  },
  {
    id: "farewell",
    label: "Farewell",
    shortLabel: "Farewell",
    emoji: "👋",
    titleEn: "Warm Farewell",
    titleHi: "भावभीनी विदाई",
    subcategories: [
      { id: "colleague", label: "Colleague Farewell" },
      { id: "friend", label: "Friend Farewell" },
    ],
  },
  {
    id: "retirement",
    label: "Retirement",
    shortLabel: "Retirement",
    emoji: "🌅",
    titleEn: "Happy Retirement",
    titleHi: "सेवानिवृत्ति की शुभकामनाएँ",
    subcategories: [
      { id: "classic", label: "Golden Chapter" },
      { id: "formal", label: "Formal Tribute" },
    ],
  },
  {
    id: "new-baby",
    label: "New Baby",
    shortLabel: "New Baby",
    emoji: "👶",
    titleEn: "Welcome Little One",
    titleHi: "नन्हे मेहमान का स्वागत",
    subcategories: [
      { id: "welcome", label: "Baby Arrival" },
      { id: "blessings", label: "Blessings" },
    ],
  },
  {
    id: "get-well",
    label: "Get Well Soon",
    shortLabel: "Get Well",
    emoji: "🌼",
    titleEn: "Get Well Soon",
    titleHi: "शीघ्र स्वस्थ हों",
    subcategories: [
      { id: "recovery", label: "Warm Wishes" },
      { id: "care", label: "Sending Strength" },
    ],
  },
  {
    id: "apology",
    label: "Apology",
    shortLabel: "Apology",
    emoji: "🕊️",
    titleEn: "I Am Truly Sorry",
    titleHi: "दिल से माफ़ी",
    subcategories: [
      { id: "heartfelt", label: "Sincere Apology" },
      { id: "peace", label: "Making Peace" },
    ],
  },
  {
    id: "appreciation",
    label: "Appreciation",
    shortLabel: "Appreciation",
    emoji: "🌟",
    titleEn: "With Deep Appreciation",
    titleHi: "दिल से सराहना",
    subcategories: [
      { id: "team", label: "Work & Support" },
      { id: "personal", label: "Personal Note" },
    ],
  },
  {
    id: "custom",
    label: "Custom Occasion",
    shortLabel: "Custom",
    emoji: "✨",
    titleEn: "Special Wishes for You",
    titleHi: "खास शुभकामनाएँ",
    subcategories: [
      { id: "general", label: "Any Occasion" },
      { id: "celebration", label: "Special Moment" },
    ],
  },
];

export const RELATIONSHIPS = [
  "Mother",
  "Father",
  "Brother",
  "Sister",
  "Husband",
  "Wife",
  "Son",
  "Daughter",
  "Boyfriend",
  "Girlfriend",
  "Friend",
  "Best Friend",
  "Parents",
  "Grandparents",
  "Colleague",
  "Other",
];

// Relationship-specific smart defaults (tone, background, style, template, mood)
export const RELATIONSHIP_PROFILES = {
  Mother: {
    emoji: "🌸",
    tone: "Emotional, loving & respectful",
    birthdayStyle: "emotional",
    birthdayBg: "floral",
    birthdayTpl: "bday-parents",
    anniversaryStyle: "heartfelt",
    anniversaryBg: "wedding-flowers",
    anniversaryTpl: "anniv-parents",
  },
  Father: {
    emoji: "🌟",
    tone: "Heartfelt, proud & respectful",
    birthdayStyle: "heartfelt",
    birthdayBg: "elegant",
    birthdayTpl: "bday-minimal",
    anniversaryStyle: "heartfelt",
    anniversaryBg: "luxury",
    anniversaryTpl: "anniv-parents",
  },
  Brother: {
    emoji: "🎉",
    tone: "Playful, warm & supportive",
    birthdayStyle: "funny",
    birthdayBg: "birthday-balloons",
    birthdayTpl: "bday-siblings",
    anniversaryStyle: "heartfelt",
    anniversaryBg: "festive",
    anniversaryTpl: "anniv-elegant",
  },
  Sister: {
    emoji: "💐",
    tone: "Sweet, joyful & caring",
    birthdayStyle: "emotional",
    birthdayBg: "roses",
    birthdayTpl: "bday-floral",
    anniversaryStyle: "romantic",
    anniversaryBg: "wedding-flowers",
    anniversaryTpl: "anniv-floral",
  },
  Husband: {
    emoji: "🥂",
    tone: "Romantic, loving & personal",
    birthdayStyle: "romantic",
    birthdayBg: "luxury",
    birthdayTpl: "bday-luxury",
    anniversaryStyle: "romantic",
    anniversaryBg: "luxury",
    anniversaryTpl: "anniv-spouse",
  },
  Wife: {
    emoji: "🌹",
    tone: "Romantic, tender & emotional",
    birthdayStyle: "romantic",
    birthdayBg: "roses",
    birthdayTpl: "bday-spouse",
    anniversaryStyle: "romantic",
    anniversaryBg: "hearts",
    anniversaryTpl: "anniv-romantic",
  },
  Son: {
    emoji: "🎈",
    tone: "Proud, encouraging & joyful",
    birthdayStyle: "inspirational",
    birthdayBg: "cute-cartoon",
    birthdayTpl: "bday-kids",
    anniversaryStyle: "heartfelt",
    anniversaryBg: "festive",
    anniversaryTpl: "anniv-elegant",
  },
  Daughter: {
    emoji: "🦋",
    tone: "Warm, proud & affectionate",
    birthdayStyle: "heartfelt",
    birthdayBg: "floral",
    birthdayTpl: "bday-floral",
    anniversaryStyle: "romantic",
    anniversaryBg: "couple",
    anniversaryTpl: "anniv-floral",
  },
  Boyfriend: {
    emoji: "❤️",
    tone: "Sweet, romantic & playful",
    birthdayStyle: "romantic",
    birthdayBg: "romantic",
    birthdayTpl: "bday-partner",
    anniversaryStyle: "romantic",
    anniversaryBg: "couple",
    anniversaryTpl: "anniv-first",
  },
  Girlfriend: {
    emoji: "💕",
    tone: "Dreamy, romantic & affectionate",
    birthdayStyle: "romantic",
    birthdayBg: "roses",
    birthdayTpl: "bday-partner",
    anniversaryStyle: "romantic",
    anniversaryBg: "hearts",
    anniversaryTpl: "anniv-romantic",
  },
  Friend: {
    emoji: "🎊",
    tone: "Cheerful, warm & upbeat",
    birthdayStyle: "short",
    birthdayBg: "confetti",
    birthdayTpl: "bday-best-friend",
    anniversaryStyle: "memorable",
    anniversaryBg: "festive",
    anniversaryTpl: "anniv-elegant",
  },
  "Best Friend": {
    emoji: "🤪",
    tone: "Funny, heartfelt & unforgettable",
    birthdayStyle: "funny",
    birthdayBg: "confetti",
    birthdayTpl: "bday-best-friend",
    anniversaryStyle: "memorable",
    anniversaryBg: "festive",
    anniversaryTpl: "anniv-elegant",
  },
  Parents: {
    emoji: "🙏",
    tone: "Grateful, loving & blessed",
    birthdayStyle: "emotional",
    birthdayBg: "family",
    birthdayTpl: "bday-parents",
    anniversaryStyle: "memorable",
    anniversaryBg: "wedding-flowers",
    anniversaryTpl: "anniv-parents",
  },
  Grandparents: {
    emoji: "🌼",
    tone: "Deeply respectful, blessed & warm",
    birthdayStyle: "emotional",
    birthdayBg: "nature",
    birthdayTpl: "bday-parents",
    anniversaryStyle: "inspirational",
    anniversaryBg: "luxury",
    anniversaryTpl: "anniv-golden",
  },
  Colleague: {
    emoji: "💼",
    tone: "Warm, respectful & professional",
    birthdayStyle: "formal",
    birthdayBg: "minimal",
    birthdayTpl: "bday-minimal",
    anniversaryStyle: "formal",
    anniversaryBg: "elegant",
    anniversaryTpl: "anniv-elegant",
  },
  Other: {
    emoji: "✨",
    tone: "Warm & celebratory",
    birthdayStyle: "heartfelt",
    birthdayBg: "birthday-cakes",
    birthdayTpl: "bday-photo",
    anniversaryStyle: "heartfelt",
    anniversaryBg: "wedding-flowers",
    anniversaryTpl: "anniv-wedding",
  },
};

export function getRelationshipProfile(relationship) {
  return RELATIONSHIP_PROFILES[relationship] || RELATIONSHIP_PROFILES.Other;
}

export const MESSAGE_STYLES = [
  { id: "emotional", label: "Emotional", emoji: "🥹" },
  { id: "heartfelt", label: "Heartfelt", emoji: "💛" },
  { id: "romantic", label: "Romantic", emoji: "❤️" },
  { id: "funny", label: "Funny", emoji: "😄" },
  { id: "formal", label: "Formal", emoji: "💼" },
  { id: "inspirational", label: "Inspirational", emoji: "🌟" },
  { id: "short", label: "Short & Sweet", emoji: "✨" },
  { id: "memorable", label: "Special & Memorable", emoji: "💎" },
  { id: "cute", label: "Cute", emoji: "🧸" },
];

export const TEXT_EFFECT_OPTIONS = [
  { id: "shadow", label: "Soft Shadow" },
  { id: "glow", label: "Golden Glow" },
  { id: "clean", label: "Clean Flat" },
  { id: "pill", label: "Soft Backdrop" },
];

export const OVERLAY_STYLE_OPTIONS = [
  { id: "dark", label: "Soft Dark", gradient: "radial-gradient(circle at 50% 45%, rgba(0,0,0,0.12), rgba(0,0,0,0.58))" },
  { id: "gold", label: "Warm Gold", gradient: "linear-gradient(160deg, rgba(120,53,15,0.28), rgba(24,14,4,0.55))" },
  { id: "rose", label: "Rose Velvet", gradient: "linear-gradient(160deg, rgba(136,19,55,0.28), rgba(34,4,20,0.56))" },
  { id: "midnight", label: "Midnight Blue", gradient: "linear-gradient(160deg, rgba(15,23,42,0.34), rgba(2,6,23,0.68))" },
  { id: "clear", label: "Clear", gradient: "none" },
];

export const PHOTO_CROP_RATIOS = [
  { id: "portrait", label: "Portrait (3:4)", ratio: 3 / 4 },
  { id: "square", label: "Square (1:1)", ratio: 1 },
  { id: "landscape", label: "Landscape (4:3)", ratio: 4 / 3 },
];

export const FONT_OPTIONS = [
  { id: "poppins", label: "Modern Sans (Poppins)", family: '"Poppins", "Noto Sans Devanagari", sans-serif' },
  { id: "great-vibes", label: "Festive Script (Great Vibes)", family: '"Great Vibes", Georgia, cursive' },
  { id: "georgia", label: "Classic Serif (Georgia)", family: 'Georgia, "Times New Roman", serif' },
  { id: "devanagari", label: "Clean Indic (Noto Sans)", family: '"Noto Sans Devanagari", "Poppins", sans-serif' },
];

export const TEXT_COLOR_OPTIONS = [
  { id: "white", label: "Pure White", value: "#ffffff" },
  { id: "gold", label: "Festive Gold", value: "#fde68a" },
  { id: "cream", label: "Warm Cream", value: "#fef3c7" },
  { id: "blush", label: "Soft Blush", value: "#fce7f3" },
  { id: "sky", label: "Light Sky", value: "#e0f2fe" },
  { id: "mint", label: "Soft Mint", value: "#d1fae5" },
  { id: "ink", label: "Deep Ink", value: "#0f172a" },
  { id: "rose", label: "Deep Rose", value: "#881337" },
];

export const STICKER_OPTIONS = [
  { id: "balloons", label: "Balloons", icon: "🎈" },
  { id: "cake", label: "Cake", icon: "🎂" },
  { id: "flowers", label: "Flowers", icon: "🌸" },
  { id: "hearts", label: "Hearts", icon: "❤️" },
  { id: "sparkles", label: "Sparkles", icon: "✨" },
  { id: "rings", label: "Rings", icon: "💍" },
  { id: "confetti", label: "Confetti", icon: "🎊" },
  { id: "stars", label: "Stars", icon: "🌟" },
  { id: "gift", label: "Gift", icon: "🎁" },
  { id: "champagne", label: "Cheers", icon: "🥂" },
  { id: "crown", label: "Crown", icon: "👑" },
  { id: "butterfly", label: "Butterfly", icon: "🦋" },
  { id: "popper", label: "Party", icon: "🎉" },
  { id: "ribbon", label: "Ribbon", icon: "🎀" },
  { id: "trophy", label: "Trophy", icon: "🏆" },
  { id: "baby", label: "Baby", icon: "👶" },
  { id: "clover", label: "Luck", icon: "🍀" },
  { id: "dove", label: "Peace", icon: "🕊️" },
  { id: "wave", label: "Farewell", icon: "👋" },
  { id: "sunset", label: "Sunset", icon: "🌅" },
  { id: "bouquet", label: "Bouquet", icon: "💐" },
  { id: "handshake", label: "Friends", icon: "🤝" },
];

export const QUICK_EMOJIS = ["🎂", "🎉", "❤️", "✨", "🎈", "💍", "🌸", "🥂", "🌟", "🎁", "🥹", "💐"];

export const ANIMATION_OPTIONS = [
  { id: "confetti", label: "Confetti Burst", emoji: "🎊" },
  { id: "hearts", label: "Floating Hearts", emoji: "💕" },
  { id: "balloons", label: "Rising Balloons", emoji: "🎈" },
  { id: "sparkles", label: "Golden Sparkles", emoji: "✨" },
  { id: "petals", label: "Falling Petals", emoji: "🌸" },
  { id: "colors", label: "Celebration Glow", emoji: "🌈" },
];

export const AUDIO_OPTIONS = [
  { id: "birthday-melody", label: "Birthday Melody", desc: "Cheerful chime tune" },
  { id: "romantic-music", label: "Romantic Piano", desc: "Soft warm arpeggio" },
  { id: "anniversary-music", label: "Anniversary Waltz", desc: "Graceful celebration chimes" },
  { id: "festive-melody", label: "Festive Song", desc: "Classic Shubh melody" },
  { id: "soft-none", label: "Silent / Mute", desc: "No background audio" },
];

export const PHOTO_FRAME_OPTIONS = [
  { id: "none", label: "Rectangle" },
  { id: "square", label: "Square" },
  { id: "rounded", label: "Rounded" },
  { id: "circle", label: "Circle" },
  { id: "oval", label: "Oval" },
  { id: "heart", label: "Heart" },
  { id: "polaroid", label: "Polaroid" },
  { id: "gold", label: "Golden" },
  { id: "glow", label: "Halo Glow" },
];

export const PHOTO_FILTER_OPTIONS = [
  { id: "none", label: "Original", css: "none" },
  { id: "warm", label: "Warm Glow", css: "sepia(0.18) saturate(1.22) brightness(1.04)" },
  { id: "vintage", label: "Vintage", css: "sepia(0.42) contrast(0.96) brightness(0.98)" },
  { id: "bw", label: "Classic B&W", css: "grayscale(1) contrast(1.08)" },
  { id: "vivid", label: "Vivid Pop", css: "saturate(1.42) contrast(1.08)" },
  { id: "soft", label: "Dreamy Soft", css: "brightness(1.08) contrast(0.92) saturate(1.08)" },
];

// 16 Categorized Background Library Presets
export const BACKGROUND_OPTIONS = [
  {
    id: "romantic",
    category: "Romantic",
    label: "Rose Romance",
    image: "/assets/festivals/valentines-day/card.svg",
    colors: ["#881337", "#be185d", "#f59e0b"],
    gradient: "linear-gradient(135deg, #881337 0%, #be185d 55%, #f59e0b 100%)",
    accent: "#fce7f3",
  },
  {
    id: "floral",
    category: "Flowers",
    label: "Blossom Garden",
    image: "/assets/festivals/mothers-day/card.svg",
    colors: ["#9d174d", "#ec4899", "#fb923c"],
    gradient: "linear-gradient(135deg, #9d174d 0%, #ec4899 55%, #fb923c 100%)",
    accent: "#fef3c7",
  },
  {
    id: "roses",
    category: "Roses",
    label: "Velvet Roses",
    image: "/assets/festivals/valentines-day/card.svg",
    colors: ["#4c0519", "#9f1239", "#e11d48"],
    gradient: "linear-gradient(135deg, #4c0519 0%, #9f1239 52%, #e11d48 100%)",
    accent: "#ffe4e6",
  },
  {
    id: "hearts",
    category: "Hearts",
    label: "Crimson Hearts",
    image: "/assets/festivals/valentines-day/card.svg",
    colors: ["#500724", "#be123c", "#fb7185"],
    gradient: "linear-gradient(135deg, #500724 0%, #be123c 55%, #fb7185 100%)",
    accent: "#ffe4e6",
  },
  {
    id: "birthday-balloons",
    category: "Birthday Balloons",
    label: "Party Balloons",
    image: "/assets/festivals/birthday/card.svg",
    colors: ["#4c1d95", "#be185d", "#d97706"],
    gradient: "linear-gradient(135deg, #4c1d95 0%, #be185d 52%, #d97706 100%)",
    accent: "#fde68a",
  },
  {
    id: "birthday-cakes",
    category: "Birthday Cakes",
    label: "Sweet Celebration",
    image: "/assets/festivals/birthday/card.svg",
    colors: ["#7e22ce", "#ec4899", "#f59e0b"],
    gradient: "linear-gradient(135deg, #7e22ce 0%, #ec4899 52%, #f59e0b 100%)",
    accent: "#fef08a",
  },
  {
    id: "confetti",
    category: "Confetti",
    label: "Confetti Pop",
    image: "/assets/festivals/friendship-day/card.svg",
    colors: ["#0369a1", "#0ea5e9", "#f59e0b"],
    gradient: "linear-gradient(135deg, #0369a1 0%, #0ea5e9 52%, #f59e0b 100%)",
    accent: "#fef08a",
  },
  {
    id: "luxury",
    category: "Luxury Gold",
    label: "Obsidian Gold",
    image: "/assets/festivals/new-year/card.svg",
    colors: ["#020617", "#1e1b4b", "#92400e"],
    gradient: "linear-gradient(135deg, #020617 0%, #1e1b4b 52%, #92400e 100%)",
    accent: "#fde047",
  },
  {
    id: "elegant",
    category: "Elegant",
    label: "Royal Navy",
    image: "/assets/festivals/fathers-day/card.svg",
    colors: ["#0f172a", "#1e3a8a", "#b45309"],
    gradient: "linear-gradient(135deg, #0f172a 0%, #1e3a8a 58%, #b45309 100%)",
    accent: "#fde68a",
  },
  {
    id: "minimal",
    category: "Minimal",
    label: "Soft Pearl",
    image: "",
    colors: ["#f8fafc", "#e0e7ff", "#fce7f3"],
    gradient: "linear-gradient(135deg, #f8fafc 0%, #e0e7ff 52%, #fce7f3 100%)",
    accent: "#312e81",
    isLight: true,
  },
  {
    id: "cute-cartoon",
    category: "Cute",
    label: "Playful Rainbow",
    image: "/assets/festivals/childrens-day/card.svg",
    colors: ["#7c3aed", "#06b6d4", "#f59e0b"],
    gradient: "linear-gradient(135deg, #7c3aed 0%, #06b6d4 52%, #f59e0b 100%)",
    accent: "#fef08a",
  },
  {
    id: "wedding-flowers",
    category: "Wedding Anniversary",
    label: "Bridal Blooms",
    image: "/assets/festivals/anniversary/card.svg",
    colors: ["#831843", "#be185d", "#b45309"],
    gradient: "linear-gradient(135deg, #831843 0%, #be185d 55%, #b45309 100%)",
    accent: "#fde68a",
  },
  {
    id: "couple",
    category: "Couple",
    label: "Sunset Promise",
    image: "/assets/festivals/karva-chauth/card.svg",
    colors: ["#3b0764", "#9d174d", "#d97706"],
    gradient: "linear-gradient(135deg, #3b0764 0%, #9d174d 52%, #d97706 100%)",
    accent: "#fef3c7",
  },
  {
    id: "family",
    category: "Family",
    label: "Warm Home",
    image: "/assets/festivals/family-day-ca/card.svg",
    colors: ["#1e3a8a", "#0f766e", "#d97706"],
    gradient: "linear-gradient(135deg, #1e3a8a 0%, #0f766e 56%, #d97706 100%)",
    accent: "#fef08a",
  },
  {
    id: "nature",
    category: "Nature",
    label: "Garden Serenity",
    image: "/assets/festivals/onam/card.svg",
    colors: ["#064e3b", "#047857", "#ca8a04"],
    gradient: "linear-gradient(135deg, #064e3b 0%, #047857 58%, #ca8a04 100%)",
    accent: "#fef9c3",
  },
  {
    id: "festive",
    category: "Celebration",
    label: "Grand Sparkle",
    image: "/assets/festivals/diwali/card.svg",
    colors: ["#312e81", "#7e22ce", "#d97706"],
    gradient: "linear-gradient(135deg, #312e81 0%, #7e22ce 54%, #d97706 100%)",
    accent: "#fde68a",
  },
];

// 21 Advanced Greeting Templates (11 Birthday + 10 Anniversary)
export const CELEBRATION_TEMPLATES = [
  // ---- 11 Birthday Templates ----
  {
    id: "bday-kids",
    title: "Kids Birthday",
    occasion: "birthday",
    subcategory: "kids",
    relationship: "Son",
    style: "cute",
    backgroundId: "cute-cartoon",
    fontId: "poppins",
    textColor: "#ffffff",
    animation: "balloons",
    audio: "birthday-melody",
    stickers: ["balloons", "cake", "stars"],
    photoSlots: 1,
    popular: true,
  },
  {
    id: "bday-best-friend",
    title: "Best Friend Birthday",
    occasion: "birthday",
    subcategory: "best-friend",
    relationship: "Best Friend",
    style: "funny",
    backgroundId: "confetti",
    fontId: "poppins",
    textColor: "#ffffff",
    animation: "confetti",
    audio: "birthday-melody",
    stickers: ["popper", "confetti", "champagne"],
    photoSlots: 1,
    popular: true,
  },
  {
    id: "bday-parents",
    title: "Mother & Father Birthday",
    occasion: "birthday",
    subcategory: "parents",
    relationship: "Mother",
    style: "heartfelt",
    backgroundId: "floral",
    fontId: "georgia",
    textColor: "#fef3c7",
    animation: "petals",
    audio: "romantic-music",
    stickers: ["flowers", "hearts", "sparkles"],
    photoSlots: 1,
    popular: true,
  },
  {
    id: "bday-siblings",
    title: "Brother & Sister Birthday",
    occasion: "birthday",
    subcategory: "siblings",
    relationship: "Brother",
    style: "funny",
    backgroundId: "birthday-balloons",
    fontId: "poppins",
    textColor: "#ffffff",
    animation: "colors",
    audio: "birthday-melody",
    stickers: ["cake", "balloons", "gift"],
    photoSlots: 0,
  },
  {
    id: "bday-spouse",
    title: "Husband & Wife Birthday",
    occasion: "birthday",
    subcategory: "spouse",
    relationship: "Wife",
    style: "romantic",
    backgroundId: "romantic",
    fontId: "great-vibes",
    textColor: "#fce7f3",
    animation: "hearts",
    audio: "romantic-music",
    stickers: ["hearts", "flowers", "sparkles"],
    photoSlots: 1,
    popular: true,
  },
  {
    id: "bday-partner",
    title: "Boyfriend & Girlfriend Birthday",
    occasion: "birthday",
    subcategory: "partner",
    relationship: "Girlfriend",
    style: "romantic",
    backgroundId: "hearts",
    fontId: "great-vibes",
    textColor: "#ffffff",
    animation: "hearts",
    audio: "romantic-music",
    stickers: ["hearts", "butterfly", "sparkles"],
    photoSlots: 1,
  },
  {
    id: "bday-luxury",
    title: "Luxury Birthday",
    occasion: "birthday",
    subcategory: "luxury",
    relationship: "Friend",
    style: "inspirational",
    backgroundId: "luxury",
    fontId: "georgia",
    textColor: "#fde68a",
    animation: "sparkles",
    audio: "anniversary-music",
    stickers: ["crown", "champagne", "sparkles"],
    photoSlots: 0,
    popular: true,
  },
  {
    id: "bday-floral",
    title: "Floral Birthday",
    occasion: "birthday",
    subcategory: "floral",
    relationship: "Sister",
    style: "heartfelt",
    backgroundId: "floral",
    fontId: "great-vibes",
    textColor: "#ffffff",
    animation: "petals",
    audio: "romantic-music",
    stickers: ["flowers", "butterfly", "ribbon"],
    photoSlots: 0,
  },
  {
    id: "bday-funny",
    title: "Funny Birthday",
    occasion: "birthday",
    subcategory: "funny",
    relationship: "Friend",
    style: "funny",
    backgroundId: "birthday-balloons",
    fontId: "poppins",
    textColor: "#ffffff",
    animation: "confetti",
    audio: "birthday-melody",
    stickers: ["popper", "cake", "balloons"],
    photoSlots: 0,
  },
  {
    id: "bday-minimal",
    title: "Minimal Birthday",
    occasion: "birthday",
    subcategory: "minimal",
    relationship: "Colleague",
    style: "formal",
    backgroundId: "minimal",
    fontId: "georgia",
    textColor: "#0f172a",
    animation: "sparkles",
    audio: "soft-none",
    stickers: ["sparkles"],
    photoSlots: 0,
  },
  {
    id: "bday-photo",
    title: "Photo Birthday (Dual Photo)",
    occasion: "birthday",
    subcategory: "photo",
    relationship: "Best Friend",
    style: "heartfelt",
    backgroundId: "elegant",
    fontId: "poppins",
    textColor: "#ffffff",
    animation: "confetti",
    audio: "birthday-melody",
    stickers: ["balloons", "stars"],
    photoSlots: 2,
    popular: true,
  },

  // ---- 10 Anniversary Templates ----
  {
    id: "anniv-wedding",
    title: "Wedding Anniversary",
    occasion: "anniversary",
    subcategory: "wedding",
    relationship: "Wife",
    style: "romantic",
    backgroundId: "wedding-flowers",
    fontId: "great-vibes",
    textColor: "#fde68a",
    animation: "sparkles",
    audio: "anniversary-music",
    stickers: ["rings", "hearts", "flowers"],
    photoSlots: 1,
    popular: true,
  },
  {
    id: "anniv-romantic",
    title: "Romantic Anniversary",
    occasion: "anniversary",
    subcategory: "romantic",
    relationship: "Girlfriend",
    style: "romantic",
    backgroundId: "hearts",
    fontId: "great-vibes",
    textColor: "#ffe4e6",
    animation: "hearts",
    audio: "romantic-music",
    stickers: ["hearts", "sparkles", "flowers"],
    photoSlots: 1,
    popular: true,
  },
  {
    id: "anniv-parents",
    title: "Parents Anniversary",
    occasion: "anniversary",
    subcategory: "parents",
    relationship: "Parents",
    style: "emotional",
    backgroundId: "golden-celebration",
    fontId: "georgia",
    textColor: "#fef3c7",
    animation: "petals",
    audio: "anniversary-music",
    stickers: ["rings", "flowers", "sparkles"],
    photoSlots: 1,
    popular: true,
  },
  {
    id: "anniv-spouse",
    title: "Husband & Wife",
    occasion: "anniversary",
    subcategory: "spouse",
    relationship: "Husband",
    style: "emotional",
    backgroundId: "romantic",
    fontId: "georgia",
    textColor: "#ffffff",
    animation: "hearts",
    audio: "romantic-music",
    stickers: ["rings", "hearts", "stars"],
    photoSlots: 0,
  },
  {
    id: "anniv-first",
    title: "First Anniversary",
    occasion: "anniversary",
    subcategory: "first",
    relationship: "Wife",
    style: "cute",
    backgroundId: "floral",
    fontId: "great-vibes",
    textColor: "#ffffff",
    animation: "hearts",
    audio: "romantic-music",
    stickers: ["champagne", "hearts", "ribbon"],
    photoSlots: 1,
  },
  {
    id: "anniv-silver",
    title: "Silver Jubilee (25th)",
    occasion: "anniversary",
    subcategory: "silver",
    relationship: "Parents",
    style: "formal",
    backgroundId: "elegant",
    fontId: "georgia",
    textColor: "#f1f5f9",
    animation: "sparkles",
    audio: "anniversary-music",
    stickers: ["crown", "rings", "sparkles"],
    photoSlots: 1,
  },
  {
    id: "anniv-golden",
    title: "Golden Jubilee (50th)",
    occasion: "anniversary",
    subcategory: "golden",
    relationship: "Parents",
    style: "inspirational",
    backgroundId: "golden-celebration",
    fontId: "georgia",
    textColor: "#fef08a",
    animation: "sparkles",
    audio: "anniversary-music",
    stickers: ["crown", "rings", "stars"],
    photoSlots: 1,
    popular: true,
  },
  {
    id: "anniv-floral",
    title: "Floral Anniversary",
    occasion: "anniversary",
    subcategory: "floral",
    relationship: "Friend",
    style: "heartfelt",
    backgroundId: "floral",
    fontId: "georgia",
    textColor: "#ffffff",
    animation: "petals",
    audio: "romantic-music",
    stickers: ["flowers", "butterfly", "hearts"],
    photoSlots: 0,
  },
  {
    id: "anniv-elegant",
    title: "Elegant Anniversary",
    occasion: "anniversary",
    subcategory: "elegant",
    relationship: "Colleague",
    style: "formal",
    backgroundId: "luxury",
    fontId: "georgia",
    textColor: "#fde68a",
    animation: "sparkles",
    audio: "anniversary-music",
    stickers: ["champagne", "sparkles"],
    photoSlots: 0,
  },
  {
    id: "anniv-photo",
    title: "Photo Anniversary (Dual Photo)",
    occasion: "anniversary",
    subcategory: "photo",
    relationship: "Husband",
    style: "romantic",
    backgroundId: "wedding-flowers",
    fontId: "poppins",
    textColor: "#ffffff",
    animation: "hearts",
    audio: "romantic-music",
    stickers: ["rings", "hearts"],
    photoSlots: 2,
    popular: true,
  },
  // ---- 14 Additional Occasion Templates ----
  {
    id: "occ-wedding",
    title: "Royal Wedding Wishes",
    occasion: "wedding",
    subcategory: "wedding",
    relationship: "Friend",
    style: "memorable",
    backgroundId: "wedding-flowers",
    fontId: "great-vibes",
    textColor: "#fef3c7",
    animation: "petals",
    audio: "anniversary-music",
    stickers: ["rings", "bouquet", "sparkles"],
    photoSlots: 1,
    popular: true,
  },
  {
    id: "occ-engagement",
    title: "Sparkling Engagement",
    occasion: "engagement",
    subcategory: "engagement",
    relationship: "Friend",
    style: "romantic",
    backgroundId: "roses",
    fontId: "great-vibes",
    textColor: "#ffe4e6",
    animation: "hearts",
    audio: "romantic-music",
    stickers: ["rings", "hearts", "sparkles"],
    photoSlots: 1,
  },
  {
    id: "occ-love",
    title: "Love & Romance Note",
    occasion: "love",
    subcategory: "romance",
    relationship: "Wife",
    style: "romantic",
    backgroundId: "hearts",
    fontId: "great-vibes",
    textColor: "#ffe4e6",
    animation: "hearts",
    audio: "romantic-music",
    stickers: ["hearts", "flowers", "sparkles"],
    photoSlots: 1,
  },
  {
    id: "occ-friendship",
    title: "Friendship Forever",
    occasion: "friendship",
    subcategory: "best-friend",
    relationship: "Best Friend",
    style: "heartfelt",
    backgroundId: "confetti",
    fontId: "poppins",
    textColor: "#ffffff",
    animation: "confetti",
    audio: "festive-melody",
    stickers: ["handshake", "stars", "sparkles"],
    photoSlots: 1,
  },
  {
    id: "occ-congrats",
    title: "Grand Congratulations",
    occasion: "congratulations",
    subcategory: "success",
    relationship: "Friend",
    style: "inspirational",
    backgroundId: "luxury",
    fontId: "georgia",
    textColor: "#fde68a",
    animation: "confetti",
    audio: "festive-melody",
    stickers: ["trophy", "confetti", "stars"],
    photoSlots: 0,
    popular: true,
  },
  {
    id: "occ-thank-you",
    title: "Heartfelt Thank You",
    occasion: "thank-you",
    subcategory: "gratitude",
    relationship: "Other",
    style: "heartfelt",
    backgroundId: "floral",
    fontId: "georgia",
    textColor: "#fef3c7",
    animation: "petals",
    audio: "romantic-music",
    stickers: ["bouquet", "hearts", "sparkles"],
    photoSlots: 0,
  },
  {
    id: "occ-good-luck",
    title: "Good Luck & Bright Start",
    occasion: "good-luck",
    subcategory: "exams",
    relationship: "Friend",
    style: "inspirational",
    backgroundId: "nature",
    fontId: "poppins",
    textColor: "#fef9c3",
    animation: "sparkles",
    audio: "festive-melody",
    stickers: ["clover", "stars", "sparkles"],
    photoSlots: 0,
  },
  {
    id: "occ-farewell",
    title: "Warm Farewell Card",
    occasion: "farewell",
    subcategory: "colleague",
    relationship: "Colleague",
    style: "emotional",
    backgroundId: "elegant",
    fontId: "georgia",
    textColor: "#f1f5f9",
    animation: "sparkles",
    audio: "romantic-music",
    stickers: ["wave", "stars", "bouquet"],
    photoSlots: 1,
  },
  {
    id: "occ-retirement",
    title: "Golden Retirement",
    occasion: "retirement",
    subcategory: "classic",
    relationship: "Colleague",
    style: "formal",
    backgroundId: "luxury",
    fontId: "georgia",
    textColor: "#fde68a",
    animation: "sparkles",
    audio: "anniversary-music",
    stickers: ["sunset", "champagne", "stars"],
    photoSlots: 1,
  },
  {
    id: "occ-new-baby",
    title: "Welcome New Baby",
    occasion: "new-baby",
    subcategory: "welcome",
    relationship: "Parents",
    style: "cute",
    backgroundId: "cute-cartoon",
    fontId: "poppins",
    textColor: "#ffffff",
    animation: "balloons",
    audio: "birthday-melody",
    stickers: ["baby", "balloons", "stars"],
    photoSlots: 1,
  },
  {
    id: "occ-get-well",
    title: "Get Well Soon Blooms",
    occasion: "get-well",
    subcategory: "recovery",
    relationship: "Friend",
    style: "heartfelt",
    backgroundId: "nature",
    fontId: "georgia",
    textColor: "#fef9c3",
    animation: "petals",
    audio: "romantic-music",
    stickers: ["flowers", "hearts", "sparkles"],
    photoSlots: 0,
  },
  {
    id: "occ-apology",
    title: "Sincere Apology",
    occasion: "apology",
    subcategory: "heartfelt",
    relationship: "Friend",
    style: "emotional",
    backgroundId: "minimal",
    fontId: "georgia",
    textColor: "#0f172a",
    animation: "sparkles",
    audio: "soft-none",
    stickers: ["dove", "hearts", "flowers"],
    photoSlots: 0,
  },
  {
    id: "occ-appreciation",
    title: "Deep Appreciation",
    occasion: "appreciation",
    subcategory: "team",
    relationship: "Colleague",
    style: "heartfelt",
    backgroundId: "family",
    fontId: "georgia",
    textColor: "#fef08a",
    animation: "sparkles",
    audio: "festive-melody",
    stickers: ["stars", "bouquet", "sparkles"],
    photoSlots: 0,
  },
  {
    id: "occ-custom",
    title: "Custom Occasion Card",
    occasion: "custom",
    subcategory: "general",
    relationship: "Other",
    style: "heartfelt",
    backgroundId: "festive",
    fontId: "georgia",
    textColor: "#fde68a",
    animation: "sparkles",
    audio: "festive-melody",
    stickers: ["sparkles", "stars", "confetti"],
    photoSlots: 1,
  },
];

// Localized occasion salutations across all 10 supported app languages
const OCCASION_GREETINGS = {
  birthday: {
    en: { prefix: "Happy Birthday", dear: "Dear", from: "With love and warm wishes," },
    hi: { prefix: "जन्मदिन मुबारक", dear: "प्रिय", from: "सप्रेम शुभकामनाओं सहित," },
    gu: { prefix: "જન્મદિવસની શુભેચ્છાઓ", dear: "પ્રિય", from: "પ્રેમ અને શુભેચ્છાઓ સાથે," },
    pa: { prefix: "ਜਨਮਦਿਨ ਦੀਆਂ ਵਧਾਈਆਂ", dear: "ਪਿਆਰੇ", from: "ਪਿਆਰ ਅਤੇ ਸ਼ੁਭਕਾਮਨਾਵਾਂ ਸਮੇਤ," },
    mr: { prefix: "वाढदिवसाच्या शुभेच्छा", dear: "प्रिय", from: "सप्रेम शुभेच्छांसह," },
    bn: { prefix: "শুভ জন্মদিন", dear: "প্রিয়", from: "ভালোবাসা ও শুভেচ্ছাসহ," },
    ta: { prefix: "இனிய பிறந்தநாள் வாழ்த்துகள்", dear: "அன்புள்ள", from: "அன்பும் வாழ்த்துகளுடனும்," },
    te: { prefix: "పుట్టినరోజు శుభాకాంక్షలు", dear: "ప్రియమైన", from: "ప్రేమ మరియు శుభాకాంక్షలతో," },
    kn: { prefix: "ಹುಟ್ಟುಹಬ್ಬದ ಶುಭಾಶಯಗಳು", dear: "ಪ್ರೀತಿಯ", from: "ಪ್ರೀತಿ ಮತ್ತು ಶುಭಾಶಯಗಳೊಂದಿಗೆ," },
    ml: { prefix: "ജന്മദിനാശംസകൾ", dear: "പ്രിയപ്പെട്ട", from: "സ്നേഹത്തോടും ആശംസകളോടും," },
  },
  anniversary: {
    en: { prefix: "Happy Anniversary", dear: "Dear", from: "With love and warmest wishes," },
    hi: { prefix: "सालगिरह मुबारक", dear: "प्रिय", from: "सप्रेम शुभकामनाओं सहित," },
    gu: { prefix: "લગ્નતિથિની શુભેચ્છાઓ", dear: "પ્રિય", from: "પ્રેમ અને શુભેચ્છાઓ સાથે," },
    pa: { prefix: "ਵਿਆਹ ਦੀ ਵਰ੍ਹੇਗੰਢ ਮੁਬਾਰਕ", dear: "ਪਿਆਰੇ", from: "ਪਿਆਰ ਅਤੇ ਸ਼ੁਭਕਾਮਨਾਵਾਂ ਸਮੇਤ," },
    mr: { prefix: "लग्नाच्या वाढदिवसाच्या शुभेच्छा", dear: "प्रिय", from: "सप्रेम शुभेच्छांसह," },
    bn: { prefix: "শুভ বিবাহবার্ষিকী", dear: "প্রিয়", from: "ভালোবাসা ও শুভেচ্ছাসহ," },
    ta: { prefix: "இனிய திருமண நாள் வாழ்த்துகள்", dear: "அன்புள்ள", from: "அன்பும் வாழ்த்துகளுடனும்," },
    te: { prefix: "వివాహ వార్షికోత్సవ శుభాకాంక్షలు", dear: "ప్రియమైన", from: "ప్రేమ మరియు శుభాకాంక్షలతో," },
    kn: { prefix: "ವಿವಾಹ ವಾರ್ಷಿಕೋತ್ಸವದ ಶುಭಾಶಯಗಳು", dear: "ಪ್ರೀತಿಯ", from: "ಪ್ರೀತಿ ಮತ್ತು ಶುಭಾಶಯಗಳೊಂದಿಗೆ," },
    ml: { prefix: "വിവാഹ വാർഷിക ആശംസകൾ", dear: "പ്രിയപ്പെട്ട", from: "സ്നേഹത്തോടും ആശംസകളോടും," },
  },
  wedding: {
    en: { prefix: "Happy Wedding", dear: "Dear", from: "With blessings and warm wishes," },
    hi: { prefix: "विवाह की हार्दिक शुभकामनाएँ", dear: "प्रिय", from: "सस्नेह आशीर्वाद सहित," },
  },
  engagement: {
    en: { prefix: "Happy Engagement", dear: "Dear", from: "With love and joy," },
    hi: { prefix: "सगाई की ढेरों बधाई", dear: "प्रिय", from: "ढेर सारी शुभकामनाओं सहित," },
  },
  love: {
    en: { prefix: "With All My Love", dear: "My Dearest", from: "Forever yours," },
    hi: { prefix: "ढेर सारा प्यार", dear: "मेरे प्रिय", from: "सदा तुम्हारा/तुम्हारी," },
  },
  friendship: {
    en: { prefix: "Cheers to Friendship", dear: "Dear", from: "Always your friend," },
    hi: { prefix: "दोस्ती के नाम", dear: "मेरे प्यारे दोस्त", from: "तुम्हारा सच्चा दोस्त," },
  },
  congratulations: {
    en: { prefix: "Congratulations!", dear: "Dear", from: "So proud of you," },
    hi: { prefix: "हार्दिक बधाई!", dear: "प्रिय", from: "ढेर सारी बधाइयों सहित," },
  },
  "thank-you": {
    en: { prefix: "Thank You So Much", dear: "Dear", from: "With heartfelt gratitude," },
    hi: { prefix: "दिल से धन्यवाद", dear: "प्रिय", from: "आभार सहित," },
  },
  "good-luck": {
    en: { prefix: "Best of Luck!", dear: "Dear", from: "Rooting for you," },
    hi: { prefix: "ढेर सारी शुभकामनाएँ!", dear: "प्रिय", from: "सफलता की कामना सहित," },
  },
  farewell: {
    en: { prefix: "Warm Farewell", dear: "Dear", from: "You will be missed," },
    hi: { prefix: "भावभीनी विदाई", dear: "प्रिय", from: "सुनहरी यादों के साथ," },
  },
  retirement: {
    en: { prefix: "Happy Retirement", dear: "Dear", from: "With utmost respect," },
    hi: { prefix: "सेवानिवृत्ति की शुभकामनाएँ", dear: "आदरणीय", from: "सादर शुभकामनाओं सहित," },
  },
  "new-baby": {
    en: { prefix: "Welcome Little One", dear: "Dear", from: "Sending tiny hugs and blessings," },
    hi: { prefix: "नन्हे मेहमान का स्वागत", dear: "प्रिय", from: "ढेर सारा दुलार व आशीर्वाद," },
  },
  "get-well": {
    en: { prefix: "Get Well Soon", dear: "Dear", from: "Sending healing thoughts," },
    hi: { prefix: "शीघ्र स्वस्थ हों", dear: "प्रिय", from: "प्रार्थनाओं व स्नेह सहित," },
  },
  apology: {
    en: { prefix: "I Am Truly Sorry", dear: "Dear", from: "With sincere regret," },
    hi: { prefix: "दिल से माफ़ी", dear: "प्रिय", from: "ईमानदारी से क्षमा प्रार्थी," },
  },
  appreciation: {
    en: { prefix: "With Deep Appreciation", dear: "Dear", from: "Gratefully yours," },
    hi: { prefix: "दिल से सराहना", dear: "प्रिय", from: "हार्दिक आभार सहित," },
  },
  custom: {
    en: { prefix: "Special Wishes for You", dear: "Dear", from: "With warm wishes," },
    hi: { prefix: "खास शुभकामनाएँ", dear: "प्रिय", from: "सप्रेम शुभकामनाओं सहित," },
  },
};

// Large collection of unique natural messages (8 styles x 2 occasions x EN/HI)
const MESSAGE_TEMPLATES = {
  birthday: {
    emotional: {
      en: [
        "Thinking of all the laughter, quiet strength, and kindness you've shared makes today deeply special. Thank you for making life brighter just by being in it.",
        "Years move quickly, yet the warmth you bring to every room never fades. Wishing you proud smiles and a year overflowing with gentle love.",
      ],
      hi: [
        "आपके साथ बिताए हर पल, आपके सहारे और आपकी सच्ची मुस्कान के लिए दिल से आभार। आप जैसे खास इंसान का जीवन में होना सबसे बड़ा आशीर्वाद है।",
        "वक्त चाहे जितना बदले, आपके स्नेह की गर्माहट कभी कम नहीं होती। ईश्वर आपको हर वह खुशी दे जिसके आप सच्चे हकदार हैं।",
      ],
    },
    heartfelt: {
      en: [
        "Wishing you a birthday filled with quiet joy, genuine smiles, and moments that remind you how deeply appreciated you are.",
        "May every new chapter greet you with good health, kindness, renewed hope, and unforgettable memories with the ones you cherish.",
      ],
      hi: [
        "आपका जन्मदिन सच्ची मुस्कान, सुकून और अपनों के प्यार से सजा रहे। आने वाला साल उत्तम स्वास्थ्य और ढेर सारी खुशियाँ लेकर आए।",
        "ज़िंदगी में अपनी उपस्थिति से उजाला भरने वाले आपके लिए यह नया साल बेहद शुभ और यादगार हो।",
      ],
    },
    romantic: {
      en: [
        "Every birthday you celebrate gives me another reason to fall in love with your smile and kindness. Here's to holding your hand through a hundred more.",
        "Happy Birthday to my favourite person and safest home. May this year be our sweetest chapter yet.",
      ],
      hi: [
        "आपका हर जन्मदिन मुझे आपकी मुस्कान और साथ से और भी प्यार करने की वजह देता है। हर जनम में यूँ ही मुस्कुराते रहें।",
        "मेरी हर खुशी की शुरुआत आपसे होती है। दुआ है कि आपका हर दिन मेरी चाहत की तरह खूबसूरत रहे।",
      ],
    },
    funny: {
      en: [
        "Congrats on surviving another trip around the sun with your sense of humour intact! Calories officially don't count on birthdays.",
        "You're not getting older — you're upgrading to a limited-edition classic with better stories and extra cake rights!",
      ],
      hi: [
        "एक और साल बिना किसी बड़े कांड के पूरा करने की बधाई! आज केक बड़ा हो और असली उम्र हमेशा सीक्रेट रहे।",
        "आप बूढ़े नहीं हो रहे, बस अनुभव का प्रीमियम वर्ज़न बन रहे हैं! आज जी भरकर केक खाइए।",
      ],
    },
    cute: {
      en: [
        "Sending you a giant hug, sparkly wishes, extra frosting, and all the happy giggles today! You're simply the sweetest.",
        "Wishing my sunshine the coziest, most magical birthday packed with balloons, surprises, and big bright smiles!",
      ],
      hi: [
        "आपके लिए ढेर सारा प्यार, गुब्बारे, प्यारी मुस्कान और मीठा केक! आप सबसे प्यारे और खास हैं।",
        "यह जादुई जन्मदिन आपके चेहरे पर सबसे चमकदार मुस्कान और दिल में अनगिनत खुशियाँ लेकर आए!",
      ],
    },
    formal: {
      en: [
        "Wishing you a very Happy Birthday and a rewarding year ahead filled with continued success, milestones, and good health.",
        "Warm birthday wishes! Thank you for your professionalism and positive spirit. Wishing you every achievement this coming year.",
      ],
      hi: [
        "आपको जन्मदिन की हार्दिक शुभकामनाएँ! आने वाला वर्ष नई उपलब्धियाँ, प्रगति और उत्तम स्वास्थ्य लेकर आए।",
        "आपके समर्पण और सकारात्मक ऊर्जा के लिए धन्यवाद। आपका नया साल अत्यंत सफल और सुखमय हो।",
      ],
    },
    inspirational: {
      en: [
        "May this new year awaken bold dreams, fearless courage, and unstoppable growth. Keep shining — your best chapters are unfolding right now.",
        "Step into this new year knowing how capable, resilient, and extraordinary you truly are. Chase every dream with heart!",
      ],
      hi: [
        "यह नया वर्ष आपके जीवन में नए सपने, अदम्य साहस और नई ऊँचाइयों की ऊर्जा लेकर आए। चमकते रहें और आगे बढ़ते रहें!",
        "अपनी क्षमता पर विश्वास रखें — आने वाला साल आपके सबसे सुंदर अध्यायों की शुरुआत है।",
      ],
    },
    short: {
      en: [
        "May your day sparkle and your year shine brighter than ever! Happy Birthday!",
        "Wishing you love, cake, laughter, and endless happiness today!",
      ],
      hi: [
        "आपका दिन जगमगाए और पूरा साल खुशियों से महके! जन्मदिन मुबारक!",
        "प्यार, हँसी और ढेर सारी मिठास से भरा हो आपका आज का दिन!",
      ],
    },
  },
  anniversary: {
    emotional: {
      en: [
        "Through every high and quiet storm, choosing each other again and again is the truest magic in life. Thank you for showing us lasting devotion.",
        "Every chapter of your shared story glows with loyalty, forgiveness, and warmth. Wishing you both a lifetime more of grateful mornings.",
      ],
      hi: [
        "हर धूप-छाँव में एक-दूसरे का हाथ थामे रहना ही सच्चे प्रेम की सबसे बड़ी पहचान है। आप दोनों का साथ सदा अमर रहे।",
        "आपके रिश्ते की गहराई, अपनापन और त्याग दिल को छू जाता है। ईश्वर से प्रार्थना है कि आपका साथ यूँ ही खुशहाल रहे।",
      ],
    },
    heartfelt: {
      en: [
        "Watching the two of you build a life rooted in kindness, patience, and laughter is truly inspiring. May your love keep growing richer.",
        "Wishing you both warm memories of where you began and bright excitement for everything still ahead.",
      ],
      hi: [
        "प्यार, धैर्य और समझदारी से सजा आप दोनों का साथ हर किसी के लिए प्रेरणा है। आपका बंधन हर साल और खूबसूरत हो।",
        "आप दोनों को सालगिरह की हार्दिक शुभकामनाएँ! पुरानी मीठी यादें मुस्कुराहट लाएँ और हर दिन नई खुशी दे।",
      ],
    },
    romantic: {
      en: [
        "With you, even ordinary evenings turn into cherished memories. Loving you is the sweetest decision I make every single day.",
        "If I could turn back time, I'd find you sooner just to love you longer. Happy Anniversary, my forever.",
      ],
      hi: [
        "तुम्हारे साथ हर साधारण शाम खूबसूरत याद बन जाती है। तुमसे प्यार करना मेरी ज़िंदगी का सबसे सच्चा फैसला है।",
        "अगर वक्त दोबारा लौटे, तो मैं तुम्हें और जल्दी ढूँढ लूँ ताकि थोड़ा और वक्त तुम्हारे नाम कर सकूँ।",
      ],
    },
    funny: {
      en: [
        "Happy Anniversary to two people who still debate dinner choices and somehow look adorable doing it!",
        "Congrats on tolerating each other for another full year! May the Wi-Fi stay strong and the shared snacks stay plentiful.",
      ],
      hi: [
        "एक और साल एक-दूसरे को सफलतापूर्वक झेलने की बधाई! आज भी तय नहीं हुआ कि खाने में क्या बनेगा, फिर भी आपकी जोड़ी कमाल है।",
        "सालगिरह मुबारक! उम्मीद है आने वाले साल में रिमोट की लड़ाई कम और हँसने के मौके ज़्यादा हों।",
      ],
    },
    cute: {
      en: [
        "Still my favourite love story, still the cutest pair, and still cheering for every tiny giggle you share!",
        "Two hearts, endless sweet adventures, and a love that sparkles brighter every single year!",
      ],
      hi: [
        "सबसे प्यारी जोड़ी, सबसे मीठी कहानी और हर साल और भी निखरता आपका खूबसूरत प्यार!",
        "दो दिल, अनगिनत मीठी यादें और हर दिन और चमकता हुआ आपका प्यारा साथ!",
      ],
    },
    formal: {
      en: [
        "Warmest congratulations on your anniversary. Wishing you and your partner continued happiness, harmony, and prosperity.",
        "Best wishes on this wonderful milestone. May your shared journey bring lasting joy and good health to your family.",
      ],
      hi: [
        "आप दोनों को सालगिरह की हार्दिक बधाई! आने वाले वर्ष उत्तम स्वास्थ्य, सुख-शांति और समृद्धि लेकर आएँ।",
        "इस खास अवसर पर ढेर सारी शुभकामनाएँ। आपका साझा सफर सदा खुशहाली और सफलता से भरा रहे।",
      ],
    },
    inspirational: {
      en: [
        "Your journey together proves that patience, teamwork, and unconditional love can turn ordinary years into an extraordinary legacy.",
        "Here's to growing wiser, kinder, and even stronger side by side through every season ahead.",
      ],
      hi: [
        "आपका साथ सिखाता है कि धैर्य, विश्वास और निस्वार्थ प्रेम से हर सफर एक शानदार मिसाल बन जाता है।",
        "हर मौसम में एक-दूसरे की ताकत बनकर यूँ ही आगे बढ़ते रहें — सालगिरह की शुभकामनाएँ!",
      ],
    },
    short: {
      en: [
        "Forever looks wonderful on you both! Happy Anniversary!",
        "Cheers to love, laughter, and many more golden years together!",
      ],
      hi: [
        "आप दोनों का साथ सदा यूँ ही चमकता रहे! सालगिरह मुबारक!",
        "प्यार, मुस्कान और सुनहरे सालों के नाम यह खूबसूरत दिन!",
      ],
    },
  },
};

export function getOccasionMeta(occasionId) {
  return OCCASIONS.find((o) => o.id === occasionId) || OCCASIONS[0];
}

export function getBackgroundById(bgId) {
  const normalized = bgId === "golden-celebration" ? "luxury" : bgId;
  return BACKGROUND_OPTIONS.find((b) => b.id === normalized) || BACKGROUND_OPTIONS[0];
}

export function getOverlayGradientById(overlayId) {
  return OVERLAY_STYLE_OPTIONS.find((o) => o.id === overlayId)?.gradient || OVERLAY_STYLE_OPTIONS[0].gradient;
}

export function getFontById(fontId) {
  return FONT_OPTIONS.find((f) => f.id === fontId) || FONT_OPTIONS[0];
}

export function getFilterCssById(filterId) {
  return PHOTO_FILTER_OPTIONS.find((f) => f.id === filterId)?.css || "none";
}

export function getGreetingParts(occasionId, language = "en") {
  const map = OCCASION_GREETINGS[occasionId] || OCCASION_GREETINGS.birthday;
  return map[language] || map.en;
}

// Relationship-tailored natural human-sounding messages (100% local, zero AI API)
const RELATIONSHIP_MESSAGES = {
  birthday: {
    Mother: {
      en: [
        "Your love, care and endless support make every day brighter. May your life always be filled with happiness, good health and beautiful moments. Love you always! 🌸",
        "Thank you for being the warmth of our home and the strength of my heart. Wishing you endless peace, laughter and every blessing today and always! 💐",
      ],
      hi: [
        "आपका प्यार, दुलार और हर पल का साथ हमारे जीवन को रोशन करता है। ईश्वर आपको सदा स्वस्थ, खुश और मुस्कुराता रखे। ढेर सारा प्यार! 🌸",
      ],
    },
    Father: {
      en: [
        "Thank you for guiding me with quiet strength, wisdom and unconditional love. Wishing you good health, pride and every joy you truly deserve! 🌟",
        "You have always been my steady pillar and greatest inspiration. May this new year bring you peace, laughter and cherished memories. Happy Birthday! ✨",
      ],
      hi: [
        "आपके मार्गदर्शन, त्याग और स्नेह के लिए दिल से आभार। आप हमेशा हमारे लिए सबसे बड़ी प्रेरणा हैं। आपको अच्छा स्वास्थ्य और अनगिनत खुशियाँ मिलें! 🌟",
      ],
    },
    Wife: {
      en: [
        "Every moment beside you feels like home and every smile of yours lights up my world. Thank you for filling our life with love, warmth and grace. Happy Birthday, my love! 🌹",
        "Falling in love with you is the best thing I have ever done. May today be as breathtaking and unforgettable as you are to me. Forever yours! ❤️",
      ],
      hi: [
        "तुम्हारी मुस्कान मेरी दुनिया की सबसे खूबसूरत रोशनी है। हर पल मेरे साथ होने के लिए शुक्रिया। जन्मदिन मुबारक मेरी जान! 🌹❤️",
      ],
    },
    Husband: {
      en: [
        "You are my partner, my calm and my favourite adventure. Thank you for loving me so deeply and making life richer every single day. Happy Birthday, darling! 🥂",
        "Cheers to the incredible man who stole my heart and keeps earning it every day. May this year bring you success, laughter and all your dreams! ❤️",
      ],
      hi: [
        "आप मेरे सबसे अच्छे साथी और मेरी सबसे बड़ी ताकत हैं। आपके साथ जीवन का हर दिन खास है। जन्मदिन की ढेर सारी शुभकामनाएँ! 🥂❤️",
      ],
    },
    "Best Friend": {
      en: [
        "Thanks for all the crazy laughs, late-night talks and memories we'll laugh about when we're eighty! Here's to another epic year of friendship and adventure! 🎉",
        "Life gave me many friends, but only one partner-in-crime like you. Wishing you non-stop joy, cake and unforgettable moments today! 🥳✨",
      ],
      hi: [
        "ढेर सारी मस्ती, पागलपन और हर मुश्किल में साथ देने के लिए शुक्रिया यार! आने वाला साल तेरे लिए खुशियों और कामयाबी से भरा हो! 🎉🥳",
      ],
    },
    Grandparents: {
      en: [
        "Your stories, gentle wisdom and boundless affection are treasures we hold close every day. Wishing you radiant health, comfort and smiles always! 🌼",
      ],
      hi: [
        "आपकी कहानियाँ, आशीर्वाद और स्नेह हमारे परिवार की सबसे अनमोल दौलत हैं। ईश्वर आपको उत्तम स्वास्थ्य और दीर्घायु प्रदान करें! 🌼🙏",
      ],
    },
    Parents: {
      en: [
        "Everything good in me begins with your love and blessings. Wishing you boundless health, laughter and peaceful days ahead! 💐",
      ],
      hi: [
        "मेरे जीवन की हर खुशी आपके आशीर्वाद और प्यार से शुरू होती है। आपको सदा स्वस्थ और प्रसन्न जीवन मिले! 💐🙏",
      ],
    },
    Colleague: {
      en: [
        "Wishing you a wonderful birthday filled with great energy, rewarding milestones and well-deserved celebration. Warmest wishes for the year ahead! 🌟",
      ],
      hi: [
        "आपको जन्मदिन की हार्दिक शुभकामनाएँ! आने वाला वर्ष आपके लिए उत्तम स्वास्थ्य, नई उपलब्धियाँ और ढेर सारी खुशियाँ लेकर आए।",
      ],
    },
  },
  anniversary: {
    Wife: {
      en: [
        "Every chapter we write together becomes my favourite one. Thank you for being my heart, my laughter and my forever home. Happy Anniversary, my love! 🌹",
      ],
      hi: [
        "तुम्हारे साथ बिताया हर पल मेरी सबसे प्यारी याद है। मेरी दुनिया को इतना खूबसूरत बनाने के लिए शुक्रिया। सालगिरह मुबारक मेरी जान! 🌹❤️",
      ],
    },
    Husband: {
      en: [
        "Loving you is the easiest and sweetest promise I keep every single day. Here's to our timeless bond and many more golden years hand in hand! 🥂❤️",
      ],
      hi: [
        "आपके साथ हर साल पहले से और खूबसूरत होता जाता है। हाथ थामे यूँ ही हमेशा साथ चलते रहें। सालगिरह मुबारक! 🥂❤️",
      ],
    },
    Parents: {
      en: [
        "Your love, patience and lifelong partnership have shown us what true devotion looks like. Wishing our dearest parents a blessed and joyful anniversary! 💐✨",
      ],
      hi: [
        "आप दोनों का प्रेम, धैर्य और अटूट साथ हम सबके लिए सबसे बड़ा आदर्श है। ईश्वर आपकी जोड़ी को सदा सलामत और खुश रखे! 💐🙏",
      ],
    },
    Grandparents: {
      en: [
        "Decades of grace, warmth and unwavering love — your journey together inspires every generation in our family. Happy Anniversary! 🌼🥂",
      ],
      hi: [
        "दशकों का प्यार, सम्मान और समर्पण — आप दोनों की जीवन-यात्रा पूरे परिवार के लिए प्रेरणा है। सालगिरह की अनंत शुभकामनाएँ! 🌼",
      ],
    },
  },
};

// Concise local EN/HI messages for all 14 additional occasion categories
const EXTRA_OCCASION_MESSAGES = {
  wedding: {
    en: [
      "Wishing you both a lifetime of love, laughter, mutual respect, and countless magical chapters together! 💍✨",
      "May your wedding day mark the beginning of an endlessly joyful, blessed, and beautiful journey hand in hand. 💐",
    ],
    hi: [
      "आप दोनों का दांपत्य जीवन प्रेम, विश्वास, मुस्कान और अनगिनत खुशियों से सजा रहे। विवाह की अनंत शुभकामनाएँ! 💍✨",
    ],
  },
  engagement: {
    en: [
      "Congratulations on finding your forever person! May this sparkling promise lead to a lifetime of happiness together. 💎❤️",
    ],
    hi: [
      "इस खूबसूरत नई शुरुआत और सगाई की ढेर सारी बधाइयाँ! आपका साथ सदा यूँ ही चमकता रहे। 💎❤️",
    ],
  },
  love: {
    en: [
      "Every ordinary day turns extraordinary just because you are in my life. Thank you for being my heart and home. ❤️🌹",
    ],
    hi: [
      "तुम्हारे साथ हर साधारण दिन खास बन जाता है। मेरी दुनिया में होने के लिए दिल से शुक्रिया। ढेर सारा प्यार! ❤️🌹",
    ],
  },
  friendship: {
    en: [
      "Thank you for every honest conversation, loud laugh, and quiet moment of support. Life is richer with a friend like you! 🤝✨",
    ],
    hi: [
      "हर हँसी, हर मुश्किल और हर याद में साथ देने के लिए शुक्रिया दोस्त! हमारी दोस्ती यूँ ही सदा अमर रहे। 🤝✨",
    ],
  },
  congratulations: {
    en: [
      "Your hard work, dedication, and heart truly paid off! Celebrating this incredible milestone with you — well deserved! 🏆🎉",
    ],
    hi: [
      "आपकी मेहनत, लगन और हौसले को सलाम! इस शानदार कामयाबी पर दिल से ढेर सारी बधाइयाँ! 🏆🎉",
    ],
  },
  "thank-you": {
    en: [
      "Words barely capture how much your kindness and support meant to me. Thank you from the bottom of my heart! 🙏🌸",
    ],
    hi: [
      "आपके सहयोग और अपनत्व के लिए शब्द कम पड़ जाते हैं। दिल की गहराइयों से बहुत-बहुत धन्यवाद! 🙏🌸",
    ],
  },
  "good-luck": {
    en: [
      "Believe in everything you have worked for — you are ready to shine! Wishing you confidence, calm focus, and great success! 🍀🌟",
    ],
    hi: [
      "खुद पर विश्वास रखिए, आप हर मंजिल पा सकते हैं! इस नई शुरुआत के लिए ढेर सारी शुभकामनाएँ! 🍀🌟",
    ],
  },
  farewell: {
    en: [
      "Saying goodbye is never easy, yet the memories and warmth you leave behind will stay with us forever. Wishing you joyful adventures ahead! 👋✨",
    ],
    hi: [
      "आपकी कमी हमेशा महसूस होगी, पर आपके साथ बिताई सुनहरी यादें सदा साथ रहेंगी। नई यात्रा के लिए ढेर सारी शुभकामनाएँ! 👋✨",
    ],
  },
  retirement: {
    en: [
      "Congratulations on a remarkable career defined by grace and dedication. May your golden chapter overflow with travel, peace, and joy! 🌅🥂",
    ],
    hi: [
      "आपके शानदार कार्यकाल और प्रेरणादायक योगदान को नमन। जीवन के इस नए सुनहरे अध्याय के लिए हार्दिक शुभकामनाएँ! 🌅🥂",
    ],
  },
  "new-baby": {
    en: [
      "Welcome to the world, precious little star! Wishing your family endless giggles, gentle nights, and a lifetime of wonder. 👶🎈",
    ],
    hi: [
      "नन्हे फरिश्ते के आगमन पर ढेर सारी बधाइयाँ! ईश्वर इस प्यारे बच्चे को उत्तम स्वास्थ्य, खुशियाँ और उज्ज्वल भविष्य दें। 👶🎈",
    ],
  },
  "get-well": {
    en: [
      "Sending warm healing thoughts, gentle rest, and positive energy your way. Hoping to see your bright smile back very soon! 🌼💛",
    ],
    hi: [
      "ईश्वर से आपके शीघ्र स्वस्थ होने की प्रार्थना है। ढेर सारा प्यार, सकारात्मक ऊर्जा और आराम के साथ जल्दी ठीक हो जाइए! 🌼💛",
    ],
  },
  apology: {
    en: [
      "I am genuinely sorry for hurting you. Your feelings matter deeply to me, and I hope we can move forward with understanding and kindness. 🕊️",
    ],
    hi: [
      "मुझसे हुई गलती के लिए मैं दिल से माफ़ी माँगता/माँगती हूँ। आपका विश्वास मेरे लिए बहुत अनमोल है। कृपया क्षमा कर दीजिए। 🕊️",
    ],
  },
  appreciation: {
    en: [
      "Your thoughtfulness, patience, and constant effort never go unnoticed. Thank you for making such a meaningful difference every single day! 🌟",
    ],
    hi: [
      "आपका समर्पण, समझदारी और हर मदद हमारे लिए बहुत मायने रखती है। दिल से आपकी सराहना और आभार! 🌟",
    ],
  },
  custom: {
    en: [
      "Sending warmest wishes and heartfelt smiles your way on this special occasion. May happiness follow you in every step ahead! ✨💛",
    ],
    hi: [
      "इस खास मौके पर आपको दिल से ढेर सारी शुभकामनाएँ! आपका जीवन सदा सुख, शांति और खुशियों से भरा रहे। ✨💛",
    ],
  },
};

export function generateCelebrationMessage({
  occasion = "birthday",
  relationship = "Friend",
  style = "heartfelt",
  language = "en",
  recipientName = "",
  variantIndex = 0,
} = {}) {
  const useHindi = language === "hi";
  const parts = getGreetingParts(occasion, language);
  const cleanRecipient = String(recipientName || "").trim();

  // Extra 14 occasions use their tailored EN/HI message collections
  const extraGroup = EXTRA_OCCASION_MESSAGES[occasion];
  if (extraGroup) {
    const extraPool = useHindi ? extraGroup.hi : extraGroup.en;
    const picked = extraPool[Math.abs(variantIndex) % extraPool.length];
    return cleanRecipient ? `${parts.dear} ${cleanRecipient}, ${picked}` : picked;
  }

  const occGroup = MESSAGE_TEMPLATES[occasion] || MESSAGE_TEMPLATES.birthday;
  const resolvedStyle = style === "memorable" ? "inspirational" : style;
  const styleGroup = occGroup[resolvedStyle] || occGroup.heartfelt;

  const relGroup = RELATIONSHIP_MESSAGES[occasion]?.[relationship];
  const relPool = relGroup ? (useHindi ? relGroup.hi : relGroup.en) : null;
  const stylePool = useHindi ? styleGroup.hi : styleGroup.en;
  const pool =
    relPool && relPool.length > 0 && variantIndex % 2 === 0 && (style === "heartfelt" || style === "emotional" || style === "romantic" || style === "funny" || style === "memorable" || style === "formal")
      ? relPool
      : stylePool;
  const core = pool[Math.abs(variantIndex) % pool.length];

  const relNote = relationship && relationship !== "Other" ? relationship.toLowerCase() : "";

  if (useHindi) {
    return cleanRecipient ? `${parts.dear} ${cleanRecipient}, ${core}` : core;
  }
  if (cleanRecipient && relGroup && variantIndex % 2 === 0) {
    return `${occasion === "anniversary" ? "Happy Anniversary" : "Happy Birthday"}, ${cleanRecipient}! ${core}`;
  }
  if (cleanRecipient && relNote && relNote !== "parents" && relNote !== "grandparents" && style !== "formal") {
    return `${parts.dear} ${cleanRecipient} — wishing the dearest ${relNote} a truly special day. ${core}`;
  }
  return cleanRecipient ? `${parts.dear} ${cleanRecipient}, ${core}` : core;
}

// Builds initial positioned canvas elements for a template or custom wish
export function buildInitialElements({
  occasion = "birthday",
  template = null,
  recipientName = "",
  senderName = "",
  relationship = "Friend",
  language = "en",
  message = "",
  customTitle = "",
  textColor = "#ffffff",
  fontId = "georgia",
} = {}) {
  const parts = getGreetingParts(occasion, language);
  const stickerMap = new Map(STICKER_OPTIONS.map((s) => [s.id, s.icon]));
  const stickerIds = template?.stickers || (occasion === "anniversary" ? ["rings", "hearts"] : ["balloons", "sparkles"]);
  const photoSlots = template?.photoSlots || 0;

  const elements = [
    {
      id: "txt-title",
      type: "text",
      text: customTitle || parts.prefix,
      x: 50,
      y: photoSlots > 0 ? 15 : 22,
      fontSize: 42,
      fontId: template?.fontId || fontId,
      color: getBackgroundById(template?.backgroundId || (occasion === "anniversary" ? "wedding-flowers" : "birthday-balloons")).accent,
      align: "center",
      bold: true,
      italic: false,
      zIndex: 4,
    },
    {
      id: "txt-recipient",
      type: "text",
      text: recipientName ? `${recipientName}${relationship && relationship !== "Other" ? ` · ${relationship}` : ""}` : "Your Special Someone",
      x: 50,
      y: photoSlots > 0 ? 25 : 34,
      fontSize: 21,
      fontId: "poppins",
      color: textColor,
      align: "center",
      bold: true,
      italic: false,
      zIndex: 4,
    },
    {
      id: "txt-message",
      type: "text",
      text:
        message ||
        generateCelebrationMessage({
          occasion,
          relationship,
          style: template?.style || "heartfelt",
          language,
          recipientName,
        }),
      x: 50,
      y: photoSlots > 0 ? 73 : 56,
      fontSize: 16,
      fontId: "poppins",
      color: textColor,
      align: "center",
      bold: false,
      italic: false,
      zIndex: 4,
    },
    {
      id: "txt-sender",
      type: "text",
      text: senderName ? `${parts.from} ${senderName}` : `${parts.from} Your Name`,
      x: 50,
      y: photoSlots > 0 ? 89 : 80,
      fontSize: 17,
      fontId: "georgia",
      color: getBackgroundById(template?.backgroundId || (occasion === "anniversary" ? "wedding-flowers" : "birthday-balloons")).accent,
      align: "center",
      bold: true,
      italic: true,
      zIndex: 4,
    },
  ];

  // Add photo slot(s) if template supports photos
  if (photoSlots === 1) {
    elements.push({
      id: "photo-1",
      type: "photo",
      src: "",
      x: 50,
      y: 47,
      width: 28,
      height: 33,
      zoom: 1,
      panX: 0,
      panY: 0,
      rotate: 0,
      frame: "gold",
      filter: "none",
      shadow: true,
      zIndex: 3,
    });
  } else if (photoSlots >= 2) {
    elements.push(
      {
        id: "photo-1",
        type: "photo",
        src: "",
        x: 34,
        y: 47,
        width: 24,
        height: 31,
        zoom: 1,
        panX: 0,
        panY: 0,
        rotate: -4,
        frame: "polaroid",
        filter: "none",
        shadow: true,
        zIndex: 3,
      },
      {
        id: "photo-2",
        type: "photo",
        src: "",
        x: 66,
        y: 47,
        width: 24,
        height: 31,
        zoom: 1,
        panX: 0,
        panY: 0,
        rotate: 4,
        frame: "polaroid",
        filter: "none",
        shadow: true,
        zIndex: 3,
      }
    );
  }

  // Add subtle corner stickers
  const positions = [
    [10, 14],
    [90, 14],
    [10, 86],
    [90, 86],
  ];
  stickerIds.slice(0, 4).forEach((sid, idx) => {
    const icon = stickerMap.get(sid);
    if (!icon) return;
    const [x, y] = positions[idx];
    elements.push({
      id: `st-${sid}-${idx}`,
      type: "sticker",
      emoji: icon,
      x,
      y,
      scale: 1,
      rotate: idx % 2 === 0 ? -8 : 8,
      zIndex: 2,
    });
  });

  return elements;
}

// ---- localStorage Helpers (100% browser-local) ----

export function loadSavedGreetings() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CELEBRATION_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveGreetingRecord(record) {
  const existing = loadSavedGreetings();
  const id = record.id || `cel-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const nowIso = new Date().toISOString();
  const nextRecord = {
    ...record,
    id,
    updatedAt: nowIso,
    createdAt: record.createdAt || nowIso,
  };
  const idx = existing.findIndex((item) => item.id === id);
  const updated =
    idx >= 0
      ? existing.map((item, i) => (i === idx ? nextRecord : item))
      : [nextRecord, ...existing];

  try {
    window.localStorage.setItem(CELEBRATION_STORAGE_KEY, JSON.stringify(updated));
    return { record: nextRecord, list: updated, quotaExceeded: false };
  } catch {
    return { record: nextRecord, list: existing, quotaExceeded: true };
  }
}

export function duplicateGreetingRecord(id) {
  const existing = loadSavedGreetings();
  const target = existing.find((item) => item.id === id);
  if (!target) return existing;
  const copy = {
    ...target,
    id: `cel-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    recipientName: `${target.recipientName || "Copy"} (Copy)`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  const updated = [copy, ...existing];
  try {
    window.localStorage.setItem(CELEBRATION_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }
  return updated;
}

export function deleteGreetingRecord(id) {
  const existing = loadSavedGreetings();
  const updated = existing.filter((item) => item.id !== id);
  try {
    window.localStorage.setItem(CELEBRATION_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }
  return updated;
}

export function loadRecentTemplateIds() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENT_TEMPLATES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function pushRecentTemplateId(templateId) {
  if (!templateId) return [];
  const prev = loadRecentTemplateIds().filter((id) => id !== templateId);
  const next = [templateId, ...prev].slice(0, 6);
  try {
    window.localStorage.setItem(RECENT_TEMPLATES_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}
