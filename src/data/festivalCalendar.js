// Centralized, editable Indian Festival Calendar (separated from UI components).
// All dates use verified 2026-2027 schedules where available; lunar/moon-sighting
// dates are flagged `provisional: true` with explanatory `dateNote`.
// Timezone for default calculations: Asia/Kolkata (override per country via countryFestivalConfig.js).
import {
  getCountryCalendarTimezone,
  isFestivalConfiguredForCountry,
} from "./countryFestivalConfig.js";

export const EVENT_CATEGORIES = [
  "All Events",
  "Hindu",
  "Sikh",
  "Muslim",
  "Christian",
  "Jain",
  "Buddhist",
  "National",
  "Regional",
  "International",
];

// Reusable visual style presets per mood
const S = {
  goldPurple: {
    effect: "sparkles",
    colors: ["#1e1b4b", "#581c87", "#b45309"],
    curtain: "linear-gradient(160deg, #581c87, #b45309, #7c2d12)",
    banner: "linear-gradient(135deg, #1e1b4b 0%, #581c87 52%, #b45309 100%)",
    tieColor: "#fbbf24",
    accent: "#fde047",
  },
  saffronGold: {
    effect: "sparkles",
    colors: ["#7c2d12", "#c2410c", "#d97706"],
    curtain: "linear-gradient(160deg, #9a3412, #ea580c, #f59e0b)",
    banner: "linear-gradient(135deg, #7c2d12 0%, #c2410c 55%, #d97706 100%)",
    tieColor: "#fde047",
    accent: "#fef08a",
  },
  holi: {
    effect: "colors",
    colors: ["#ec4899", "#8b5cf6", "#06b6d4"],
    curtain: "linear-gradient(160deg, #ec4899, #8b5cf6, #06b6d4)",
    banner: "linear-gradient(135deg, #be185d 0%, #7c3aed 50%, #0891b2 100%)",
    tieColor: "#fde047",
    accent: "#fef08a",
  },
  roseGold: {
    effect: "petals",
    colors: ["#831843", "#be185d", "#d97706"],
    curtain: "linear-gradient(160deg, #9d174d, #db2777, #d97706)",
    banner: "linear-gradient(135deg, #831843 0%, #be185d 55%, #d97706 100%)",
    tieColor: "#fde047",
    accent: "#fde68a",
  },
  royalBlue: {
    effect: "peacock",
    colors: ["#0f172a", "#1e3a8a", "#0f766e"],
    curtain: "linear-gradient(160deg, #1e3a8a, #0284c7, #0f766e)",
    banner: "linear-gradient(135deg, #0f172a 0%, #1e3a8a 52%, #0f766e 100%)",
    tieColor: "#fde047",
    accent: "#fde047",
  },
  emeraldGold: {
    effect: "crescent",
    colors: ["#022c22", "#065f46", "#0f766e"],
    curtain: "linear-gradient(160deg, #064e3b, #059669, #b45309)",
    banner: "linear-gradient(135deg, #022c22 0%, #065f46 58%, #0f766e 100%)",
    tieColor: "#fde047",
    accent: "#fde68a",
  },
  skyAmber: {
    effect: "confetti",
    colors: ["#0369a1", "#0ea5e9", "#d97706"],
    curtain: "linear-gradient(160deg, #0284c7, #38bdf8, #f59e0b)",
    banner: "linear-gradient(135deg, #075985 0%, #0284c7 52%, #d97706 100%)",
    tieColor: "#fef08a",
    accent: "#fef08a",
  },
  christmas: {
    effect: "snow",
    colors: ["#7f1d1d", "#14532d", "#0f3d2e"],
    curtain: "linear-gradient(160deg, #991b1b, #15803d, #7f1d1d)",
    banner: "linear-gradient(135deg, #7f1d1d 0%, #14532d 58%, #0f3d2e 100%)",
    tieColor: "#fde68a",
    accent: "#fef08a",
  },
  blackGold: {
    effect: "sparkles",
    colors: ["#020617", "#1f2937", "#92400e"],
    curtain: "linear-gradient(160deg, #09090b, #27272a, #b45309)",
    banner: "linear-gradient(135deg, #020617 0%, #18181b 52%, #78350f 100%)",
    tieColor: "#fde047",
    accent: "#fde047",
  },
  tricolor: {
    effect: "confetti",
    colors: ["#ea580c", "#1e3a8a", "#15803d"],
    curtain: "linear-gradient(160deg, #f97316, #1e3a8a, #15803d)",
    banner: "linear-gradient(135deg, #c2410c 0%, #1e3a8a 52%, #15803d 100%)",
    tieColor: "#ffffff",
    accent: "#fef08a",
  },
  nightIndigo: {
    effect: "crescent",
    colors: ["#020617", "#1e1b4b", "#1e3a8a"],
    curtain: "linear-gradient(160deg, #0f172a, #1e1b4b, #1d4ed8)",
    banner: "linear-gradient(135deg, #020617 0%, #1e1b4b 55%, #1e3a8a 100%)",
    tieColor: "#93c5fd",
    accent: "#e0f2fe",
  },
  harvestGreen: {
    effect: "confetti",
    colors: ["#14532d", "#ca8a04", "#c2410c"],
    curtain: "linear-gradient(160deg, #15803d, #eab308, #ea580c)",
    banner: "linear-gradient(135deg, #14532d 0%, #b45309 55%, #c2410c 100%)",
    tieColor: "#fef08a",
    accent: "#fef08a",
  },
  plumPink: {
    effect: "petals",
    colors: ["#4c1d95", "#be185d", "#d97706"],
    curtain: "linear-gradient(160deg, #6d28d9, #db2777, #d97706)",
    banner: "linear-gradient(135deg, #4c1d95 0%, #be185d 52%, #d97706 100%)",
    tieColor: "#fde047",
    accent: "#fde68a",
  },
  amberGold: {
    effect: "sparkles",
    colors: ["#451a03", "#92400e", "#d97706"],
    curtain: "linear-gradient(160deg, #78350f, #d97706, #fbbf24)",
    banner: "linear-gradient(135deg, #451a03 0%, #92400e 55%, #d97706 100%)",
    tieColor: "#fef08a",
    accent: "#fde68a",
  },
};

export const FESTIVAL_CALENDAR = [
  // ================= NATIONAL & CULTURAL =================
  {
    id: "new-year",
    name: "New Year's Day",
    nameHi: "नव वर्ष",
    aliases: ["New Year", "Happy New Year", "Nav Varsh"],
    category: "National",
    region: "Pan-India & Global",
    description: "Welcome a brand-new year with hope, golden fireworks, fresh beginnings, and warm wishes.",
    image: "/assets/festivals/new-year/card.svg",
    fixedMonthDay: "01-01",
    datesByYear: { 2027: "2027-01-01", 2028: "2028-01-01" },
    defaultMessageEn:
      "May this New Year open the door to wonderful opportunities, fresh beginnings and beautiful memories. Leave behind yesterday's worries and welcome every new day with hope, courage and happiness. Happy New Year!",
    defaultMessageHi:
      "यह नया साल आपके लिए शानदार अवसरों, नई शुरुआत और खूबसूरत यादों के द्वार खोले। बीते कल की चिंताएँ पीछे छोड़कर हर नए दिन का स्वागत उम्मीद, हिम्मत और खुशियों के साथ करें। नव वर्ष की हार्दिक शुभकामनाएँ!",
    keywords: ["new year", "january", "fireworks", "2027", "celebration"],
    ...S.blackGold,
  },
  {
    id: "republic-day",
    name: "Republic Day",
    nameHi: "गणतंत्र दिवस",
    aliases: ["26 January", "Gantantra Diwas"],
    category: "National",
    region: "All India",
    description: "Honour India's Constitution, unity, and democratic spirit with pride and gratitude.",
    image: "/assets/festivals/republic-day/card.svg",
    fixedMonthDay: "01-26",
    datesByYear: { 2027: "2027-01-26", 2028: "2028-01-26" },
    defaultMessageEn:
      "May the spirit of unity, justice and freedom always inspire us to build a brighter, kinder India. Wishing you and your loved ones a proud and joyful Republic Day!",
    defaultMessageHi:
      "एकता, न्याय और स्वतंत्रता की भावना हमें सदैव एक उज्जवल भारत के निर्माण की प्रेरणा दे। आपको और आपके प्रियजनों को गणतंत्र दिवस की हार्दिक शुभकामनाएँ!",
    keywords: ["republic", "india", "tricolor", "patriotic", "january"],
    ...S.tricolor,
  },
  {
    id: "independence-day",
    name: "Independence Day",
    nameHi: "स्वतंत्रता दिवस",
    aliases: ["15 August", "Swatantrata Diwas"],
    category: "National",
    region: "All India",
    description: "Celebrate India's freedom, courage, and heritage under the proud tricolor sky.",
    image: "/assets/festivals/independence-day/card.svg",
    fixedMonthDay: "08-15",
    datesByYear: { 2027: "2027-08-15", 2028: "2028-08-15" },
    defaultMessageEn:
      "Celebrating the courage, sacrifice and spirit of freedom that binds us together as a nation. Wishing you a proud, peaceful and Happy Independence Day!",
    defaultMessageHi:
      "आइए साहस, त्याग और स्वतंत्रता की उस अमर भावना को नमन करें जो हमें एक राष्ट्र के रूप में जोड़ती है। आपको स्वतंत्रता दिवस की हार्दिक शुभकामनाएँ!",
    keywords: ["independence", "freedom", "august", "india", "tricolor"],
    ...S.tricolor,
  },
  {
    id: "gandhi-jayanti",
    name: "Gandhi Jayanti",
    nameHi: "गांधी जयंती",
    aliases: ["Mahatma Gandhi Jayanti", "2 October"],
    category: "National",
    region: "All India",
    description: "Remembering Mahatma Gandhi's timeless message of truth, peace, and non-violence.",
    image: "/assets/festivals/gandhi-jayanti/card.svg",
    fixedMonthDay: "10-02",
    datesByYear: { 2027: "2027-10-02", 2028: "2028-10-02" },
    defaultMessageEn:
      "May Mahatma Gandhi's enduring message of truth, compassion and non-violence guide our words and actions every day. Wishing you a peaceful Gandhi Jayanti!",
    defaultMessageHi:
      "महात्मा गांधी का सत्य, करुणा और अहिंसा का अमिट संदेश हर दिन हमारा मार्गदर्शन करे। आपको शांतिपूर्ण गांधी जयंती की शुभकामनाएँ!",
    keywords: ["gandhi", "peace", "ahimsa", "october", "bapu"],
    ...S.tricolor,
  },
  {
    id: "childrens-day",
    name: "Children's Day",
    nameHi: "बाल दिवस",
    aliases: ["Bal Diwas", "14 November"],
    category: "National",
    region: "All India",
    description: "Celebrating childhood laughter, curiosity, imagination, and bright futures.",
    image: "/assets/festivals/childrens-day/card.svg",
    fixedMonthDay: "11-14",
    datesByYear: { 2027: "2027-11-14", 2028: "2028-11-14" },
    defaultMessageEn:
      "May every child's laughter stay bright, curiosity keep soaring and dreams turn into wonderful realities. Wishing a joyful and magical Happy Children's Day!",
    defaultMessageHi:
      "हर बच्चे की मुस्कान यूँ ही चमकती रहे, जिज्ञासा बढ़ती रहे और सपने सुंदर हकीकत बनें। बाल दिवस की ढेर सारी शुभकामनाएँ!",
    keywords: ["children", "kids", "bal diwas", "november", "joy"],
    ...S.skyAmber,
  },

  // ================= HINDU FESTIVALS =================
  {
    id: "lohri",
    name: "Lohri",
    nameHi: "लोहड़ी",
    aliases: ["Lohdi", "Bonfire Festival"],
    category: "Hindu",
    region: "Punjab, Haryana & North India",
    description: "Gather around glowing bonfires with folk songs, sesame sweets, and winter warmth.",
    image: "/assets/festivals/lohri/card.svg",
    datesByYear: { 2027: "2027-01-13" },
    defaultMessageEn:
      "As the bonfire glows warmly tonight, may all worries fade away and sweet moments of joy, warmth and togetherness fill the year ahead. Happy Lohri!",
    defaultMessageHi:
      "लोहड़ी की इस पावन अग्नि की गर्माहट के साथ सारी चिंताएँ दूर हों और आने वाला साल खुशियों व अपनत्व से भरा हो। शुभ लोहड़ी!",
    keywords: ["lohri", "bonfire", "punjab", "harvest", "winter"],
    ...S.saffronGold,
  },
  {
    id: "makar-sankranti",
    name: "Makar Sankranti",
    nameHi: "मकर संक्रांति",
    aliases: ["Uttarayan", "Sankranti", "Khichdi", "Maghi"],
    category: "Hindu",
    region: "All India",
    description: "Soar colorful kites high and celebrate brighter harvest days with sweet til-gul wishes.",
    image: "/assets/festivals/makar-sankranti/card.svg",
    datesByYear: { 2027: "2027-01-14" },
    defaultMessageEn:
      "May this beautiful festival bring new hopes, brighter days and happiness into your life. May your dreams soar high and your family always stay blessed. Happy Makar Sankranti!",
    defaultMessageHi:
      "यह खूबसूरत त्योहार आपके जीवन में नई उम्मीदें, उजले दिन और खुशियाँ लेकर आए। आपके सपने ऊँची उड़ान भरें और परिवार पर सदा आशीर्वाद बना रहे। मकर संक्रांति की शुभकामनाएँ!",
    keywords: ["kites", "uttarayan", "harvest", "til gul", "january"],
    ...S.skyAmber,
  },
  {
    id: "pongal",
    name: "Pongal",
    nameHi: "पोंगल",
    aliases: ["Thai Pongal", "Mattu Pongal"],
    category: "Hindu",
    region: "Tamil Nadu & South India",
    description: "Celebrate gratitude, abundant harvests, and sweet family gatherings.",
    image: "/assets/festivals/pongal/card.svg",
    datesByYear: { 2027: "2027-01-15" },
    provisional: true,
    dateNote: "Thai Pongal usually falls on Jan 14 or Jan 15 based on solar transit.",
    defaultMessageEn:
      "May the sweetness of Pongal overflow into every day of your year, bringing gratitude, good health and bright smiles to your family. Happy Pongal!",
    defaultMessageHi:
      "पोंगल की यह मिठास आपके पूरे साल के हर दिन में घुलकर कृतज्ञता, स्वास्थ्य और मुस्कान लेकर आए। शुभ पोंगल!",
    keywords: ["pongal", "tamil", "harvest", "south india"],
    ...S.harvestGreen,
  },
  {
    id: "basant-panchami",
    name: "Basant Panchami",
    nameHi: "बसंत पंचमी",
    aliases: ["Vasant Panchami", "Saraswati Puja"],
    category: "Hindu",
    region: "North & East India",
    description: "Welcome golden spring and invoke Goddess Saraswati's blessings for wisdom and art.",
    image: "/assets/festivals/basant-panchami/card.svg",
    datesByYear: { 2027: "2027-02-11" },
    defaultMessageEn:
      "May the golden bloom of spring and Goddess Saraswati's grace fill your life with knowledge, creativity and gentle happiness. Happy Basant Panchami!",
    defaultMessageHi:
      "बसंत की सुनहरी बहार और माँ सरस्वती की कृपा आपके जीवन को ज्ञान, कला और खुशियों से भर दे। बसंत पंचमी की हार्दिक शुभकामनाएँ!",
    keywords: ["saraswati", "spring", "yellow", "vasant"],
    ...S.amberGold,
  },
  {
    id: "maha-shivaratri",
    name: "Maha Shivratri",
    nameHi: "महाशिवरात्रि",
    aliases: ["Maha Shivaratri", "Shivratri", "Mahashivratri"],
    category: "Hindu",
    region: "All India",
    description: "A serene night of prayer, inner stillness, and Lord Shiva's timeless blessings.",
    image: "/assets/festivals/maha-shivaratri/card.svg",
    datesByYear: { 2027: "2027-03-06" },
    defaultMessageEn:
      "May the blessings of Lord Shiva bring peace to your mind, strength to your heart and positivity to every step of your journey. Wishing you and your family a blessed Maha Shivratri!",
    defaultMessageHi:
      "भगवान शिव का आशीर्वाद आपके मन को शांति, हृदय को शक्ति और जीवन के हर कदम पर सकारात्मकता प्रदान करे। आपको और आपके परिवार को महाशिवरात्रि की मंगलकामनाएँ!",
    keywords: ["shiva", "shiv", "mahadev", "night", "devotion"],
    ...S.nightIndigo,
  },
  {
    id: "holika-dahan",
    name: "Holika Dahan",
    nameHi: "होलिका दहन",
    aliases: ["Choti Holi", "Kamudu"],
    category: "Hindu",
    region: "All India",
    description: "Sacred bonfire evening symbolizing goodness prevailing over negativity.",
    image: "/assets/festivals/lohri/card.svg",
    datesByYear: { 2027: "2027-03-21" },
    defaultMessageEn:
      "May the sacred flames of Holika Dahan burn away every worry and make room for peace, hope and joyful colours tomorrow. Happy Holika Dahan!",
    defaultMessageHi:
      "होलिका दहन की यह पावन अग्नि सभी चिंताओं और नकारात्मकता को जलाकर जीवन में शांति, उम्मीद और खुशियों के रंग भर दे। शुभ होलिका दहन!",
    keywords: ["holi", "choti holi", "bonfire", "march"],
    ...S.saffronGold,
  },
  {
    id: "holi",
    name: "Holi",
    nameHi: "होली",
    aliases: ["Dhulandi", "Rangwali Holi", "Dol Jatra", "Festival of Colors"],
    category: "Hindu",
    region: "All India",
    description: "Splash vibrant hues of pink, yellow, blue, and laughter with family and friends.",
    image: "/assets/festivals/holi/card.svg",
    datesByYear: { 2027: "2027-03-22" },
    defaultMessageEn:
      "May your life be filled with the beautiful colours of happiness, love and laughter. Forget your worries, enjoy every little moment and spread smiles wherever you go. Wishing you a joyful and colourful Holi!",
    defaultMessageHi:
      "आपका जीवन खुशियों, प्यार और हँसी के खूबसूरत रंगों से भर जाए। सारी चिंताएँ भुलाकर हर छोटे पल का आनंद लें और जहाँ भी जाएँ मुस्कान बाँटें। आपको रंगों भरी खुशहाल होली की शुभकामनाएँ!",
    keywords: ["colors", "gulal", "dhulandi", "spring", "march"],
    ...S.holi,
  },
  {
    id: "chaitra-navratri",
    name: "Chaitra Navratri",
    nameHi: "चैत्र नवरात्रि",
    aliases: ["Vasant Navratri"],
    category: "Hindu",
    region: "North & West India",
    description: "Nine sacred spring days of devotion welcoming the Hindu New Year.",
    image: "/assets/festivals/chaitra-navratri/card.svg",
    datesByYear: { 2027: "2027-04-07" },
    defaultMessageEn:
      "May the auspicious days of Chaitra Navratri bring fresh strength, bright hopes and serene blessings to your home. Happy Chaitra Navratri!",
    defaultMessageHi:
      "चैत्र नवरात्रि के ये पावन दिन आपके घर में नई शक्ति, उजली उम्मीदें और मंगल आशीर्वाद लेकर आएँ। शुभ चैत्र नवरात्रि!",
    keywords: ["navratri", "spring", "durga", "april"],
    ...S.plumPink,
  },
  {
    id: "gudi-padwa",
    name: "Gudi Padwa",
    nameHi: "गुड़ी पड़वा",
    aliases: ["Samvatsar Padvo", "Marathi New Year"],
    category: "Hindu",
    region: "Maharashtra & Konkan",
    description: "Celebrate the auspicious Marathi New Year with festive banners and sweet prosperity.",
    image: "/assets/festivals/gudi-padwa/card.svg",
    datesByYear: { 2027: "2027-04-07" },
    defaultMessageEn:
      "May this Gudi Padwa usher in good health, new milestones and joyful warmth for you and your family throughout the year. Happy Gudi Padwa!",
    defaultMessageHi:
      "यह गुड़ी पड़वा आपके और आपके परिवार के लिए पूरे साल उत्तम स्वास्थ्य, नई उपलब्धियाँ और खुशियाँ लेकर आए। गुड़ी पड़वा की हार्दिक शुभकामनाएँ!",
    keywords: ["maharashtra", "new year", "padwa", "gudi"],
    ...S.harvestGreen,
  },
  {
    id: "ugadi",
    name: "Ugadi",
    nameHi: "उगादी",
    aliases: ["Yugadi", "Telugu New Year", "Kannada New Year"],
    category: "Hindu",
    region: "Andhra Pradesh, Telangana & Karnataka",
    description: "Welcome the Deccan New Year embracing every sweet and bittersweet moment of life.",
    image: "/assets/festivals/gudi-padwa/card.svg",
    datesByYear: { 2027: "2027-04-07" },
    defaultMessageEn:
      "Just like Ugadi pachadi blends every flavour of life, may this New Year bring balance, warmth and abundant happiness to your home. Happy Ugadi!",
    defaultMessageHi:
      "उगादी पचड़ी की तरह यह नया साल आपके जीवन के हर अनुभव में संतुलन, गर्माहट और ढेरों खुशियाँ लेकर आए। शुभ उगादी!",
    keywords: ["telugu", "kannada", "new year", "yugadi"],
    ...S.harvestGreen,
  },
  {
    id: "cheti-chand",
    name: "Cheti Chand",
    nameHi: "चेटी चंड",
    aliases: ["Jhulelal Jayanti", "Sindhi New Year"],
    category: "Hindu",
    region: "Sindhi Community & All India",
    description: "Sindhi New Year honouring Lord Jhulelal with joy, community spirit, and blessings.",
    image: "/assets/festivals/ganga-dussehra/card.svg",
    datesByYear: { 2027: "2027-04-08" },
    provisional: true,
    dateNote: "Exact date may vary slightly by regional lunar calendar.",
    defaultMessageEn:
      "May Lord Jhulelal bless you and your family with peace, prosperity and endless reasons to smile this New Year. Happy Cheti Chand!",
    defaultMessageHi:
      "भगवान झूलेलाल आपको और आपके परिवार को इस नए साल में शांति, समृद्धि और मुस्कुराने की अनगिनत वजहें दें। चेटी चंड की हार्दिक शुभकामनाएँ!",
    keywords: ["sindhi", "jhulelal", "new year"],
    ...S.skyAmber,
  },
  {
    id: "ram-navami",
    name: "Ram Navami",
    nameHi: "राम नवमी",
    aliases: ["Rama Navami", "Sri Rama Navami"],
    category: "Hindu",
    region: "All India",
    description: "Share blessings of virtue, courage, and peace on the birth of Lord Rama.",
    image: "/assets/festivals/ram-navami/card.svg",
    datesByYear: { 2027: "2027-04-15" },
    defaultMessageEn:
      "May Lord Rama's grace inspire kindness, strength and peace in your heart. Wishing you and your loved ones a bright, harmonious and blessed Ram Navami!",
    defaultMessageHi:
      "प्रभु श्रीराम की कृपा आपके हृदय में दया, साहस और शांति का संचार करे। आपको और आपके प्रियजनों को राम नवमी की हार्दिक शुभकामनाएँ!",
    keywords: ["rama", "ram", "ayodhya", "april"],
    ...S.saffronGold,
  },
  {
    id: "hanuman-jayanti",
    name: "Hanuman Jayanti",
    nameHi: "हनुमान जयंती",
    aliases: ["Hanuman Janmotsav"],
    category: "Hindu",
    region: "All India",
    description: "Celebrate Lord Hanuman's devotion, strength, and fearless positivity.",
    image: "/assets/festivals/hanuman-jayanti/card.svg",
    datesByYear: { 2027: "2027-04-20" },
    provisional: true,
    dateNote: "Chaitra Purnima date (North India). South Indian observances occur on other dates.",
    defaultMessageEn:
      "May Lord Hanuman bless you with fearless courage, unwavering faith and endless positivity to overcome every hurdle with grace. Wishing you a blessed Hanuman Jayanti!",
    defaultMessageHi:
      "भगवान हनुमान आपको निडर साहस, अटूट विश्वास और हर बाधा पार करने की सकारात्मक ऊर्जा प्रदान करें। हनुमान जयंती की हार्दिक शुभकामनाएँ!",
    keywords: ["hanuman", "bajrangbali", "courage", "april"],
    ...S.saffronGold,
  },
  {
    id: "akshaya-tritiya",
    name: "Akshaya Tritiya",
    nameHi: "अक्षय तृतीया",
    aliases: ["Akti", "Akha Teej"],
    category: "Hindu",
    region: "All India",
    description: "An auspicious day celebrating lasting prosperity, kindness, and new ventures.",
    image: "/assets/festivals/akshaya-tritiya/card.svg",
    datesByYear: { 2027: "2027-05-09" },
    defaultMessageEn:
      "May your joy, good health and prosperity grow endlessly like the timeless blessings of Akshaya Tritiya. Wishing you success in every new step!",
    defaultMessageHi:
      "अक्षय तृतीया के अनंत आशीर्वाद की तरह आपकी खुशियाँ, स्वास्थ्य और समृद्धि सदैव बढ़ती रहे। हर नई शुरुआत के लिए शुभकामनाएँ!",
    keywords: ["gold", "prosperity", "akha teej", "may"],
    ...S.amberGold,
  },
  {
    id: "ganga-dussehra",
    name: "Ganga Dussehra",
    nameHi: "गंगा दशहरा",
    aliases: ["Gangavataran"],
    category: "Hindu",
    region: "North India",
    description: "Honour the sacred river Ganga with floating lamps, purity, and serene prayers.",
    image: "/assets/festivals/ganga-dussehra/card.svg",
    datesByYear: {},
    defaultMessageEn:
      "May the serene grace of Mother Ganga wash away worries and bring clarity, peace and positivity into your life. Wishing you a blessed Ganga Dussehra!",
    defaultMessageHi:
      "माँ गंगा की निर्मल कृपा आपके जीवन की सभी चिंताएँ दूर कर शांति, स्पष्टता और सकारात्मकता भर दे। शुभ गंगा दशहरा!",
    keywords: ["ganga", "river", "diya", "devotion"],
    ...S.skyAmber,
  },
  {
    id: "rath-yatra",
    name: "Rath Yatra",
    nameHi: "रथ यात्रा",
    aliases: ["Jagannath Rath Yatra", "Puri Rath Yatra"],
    category: "Hindu",
    region: "Odisha & East India",
    description: "Grand chariot procession celebrating Lord Jagannath, Balabhadra, and Subhadra.",
    image: "/assets/festivals/rath-yatra/card.svg",
    datesByYear: { 2027: "2027-07-05" },
    defaultMessageEn:
      "May Lord Jagannath pull away every obstacle and guide your life's journey with devotion, peace and boundless joy. Happy Rath Yatra!",
    defaultMessageHi:
      "भगवान जगन्नाथ आपके जीवन की हर बाधा दूर करें और आपकी यात्रा को भक्ति, शांति और आनंद से भर दें। शुभ रथ यात्रा!",
    keywords: ["jagannath", "puri", "odisha", "chariot"],
    ...S.saffronGold,
  },
  {
    id: "guru-purnima",
    name: "Guru Purnima",
    nameHi: "गुरु पूर्णिमा",
    aliases: ["Vyasa Purnima"],
    category: "Hindu",
    region: "All India",
    description: "Express heartfelt gratitude to teachers, mentors, and guiding lights in life.",
    image: "/assets/festivals/guru-purnima/card.svg",
    datesByYear: { 2027: "2027-07-18" },
    defaultMessageEn:
      "Grateful today and always for every teacher and mentor who lights the path with wisdom, patience and kindness. Happy Guru Purnima!",
    defaultMessageHi:
      "हर उस गुरु और मार्गदर्शक को नमन जो ज्ञान, धैर्य और स्नेह से जीवन का मार्ग प्रकाशित करते हैं। गुरु पूर्णिमा की हार्दिक शुभकामनाएँ!",
    keywords: ["guru", "teacher", "mentor", "july"],
    ...S.nightIndigo,
  },
  {
    id: "nag-panchami",
    name: "Nag Panchami",
    nameHi: "नाग पंचमी",
    aliases: ["Naga Panchami"],
    category: "Hindu",
    region: "All India",
    description: "Traditional monsoon observance praying for protection, harmony, and well-being.",
    image: "/assets/festivals/nag-panchami/card.svg",
    datesByYear: { 2027: "2027-08-06" },
    defaultMessageEn:
      "May this sacred monsoon day bring harmony, protection and peaceful blessings to your family and home. Happy Nag Panchami!",
    defaultMessageHi:
      "सावन का यह पावन दिन आपके परिवार और घर में सद्भाव, सुरक्षा और मंगल आशीर्वाद लेकर आए। नाग पंचमी की शुभकामनाएँ!",
    keywords: ["shravan", "monsoon", "august"],
    ...S.emeraldGold,
  },
  {
    id: "raksha-bandhan",
    name: "Raksha Bandhan",
    nameHi: "रक्षाबंधन",
    aliases: ["Rakhi", "Rakhi Purnima"],
    category: "Hindu",
    region: "All India",
    description: "Celebrate the eternal bond of love, memories, and protection between siblings.",
    image: "/assets/festivals/raksha-bandhan/card.svg",
    datesByYear: { 2027: "2027-08-17" },
    defaultMessageEn:
      "Some bonds are special because they are filled with childhood memories, endless teasing and unconditional love. May this beautiful bond always remain strong and full of happiness. Happy Raksha Bandhan!",
    defaultMessageHi:
      "कुछ रिश्ते बेहद खास होते हैं क्योंकि उनमें बचपन की यादें, प्यारी नोक-झोंक और निस्वार्थ प्यार छुपा होता है। यह खूबसूरत बंधन हमेशा मजबूत और खुशियों से भरा रहे। शुभ रक्षाबंधन!",
    keywords: ["rakhi", "sibling", "brother", "sister", "august"],
    ...S.roseGold,
  },
  {
    id: "janmashtami",
    name: "Janmashtami",
    nameHi: "जन्माष्टमी",
    aliases: ["Krishna Janmashtami", "Gokulashtami", "Dahi Handi"],
    category: "Hindu",
    region: "All India",
    description: "Celebrate Lord Krishna's joyful birth with peacock feathers, flute melodies, and devotion.",
    image: "/assets/festivals/janmashtami/card.svg",
    datesByYear: { 2027: "2027-08-25" },
    defaultMessageEn:
      "May Lord Krishna fill your life with wisdom, love and happiness. May his blessings guide you through every challenge and bring peace to your heart. Wishing you and your family a joyful Janmashtami!",
    defaultMessageHi:
      "भगवान श्रीकृष्ण आपके जीवन को ज्ञान, प्रेम और खुशियों से भर दें। उनका आशीर्वाद हर चुनौती में आपका मार्गदर्शन करे और मन को शांत रखे। आपको और आपके परिवार को जन्माष्टमी की हार्दिक शुभकामनाएँ!",
    keywords: ["krishna", "gokulashtami", "dahi handi", "flute", "peacock"],
    ...S.royalBlue,
  },
  {
    id: "hartalika-teej",
    name: "Hartalika Teej",
    nameHi: "हरतालिका तीज",
    aliases: ["Hartalika"],
    category: "Hindu",
    region: "North & Central India",
    description: "Sacred monsoon observance celebrating love, devotion, and marital harmony.",
    image: "/assets/festivals/teej/card.svg",
    datesByYear: { 2027: "2027-09-03" },
    defaultMessageEn:
      "May this auspicious Hartalika Teej bless your home with deep love, lasting harmony and joyful togetherness. Happy Hartalika Teej!",
    defaultMessageHi:
      "यह पावन हरतालिका तीज आपके जीवन में गहरा प्रेम, सद्भाव और सुखद साथ लेकर आए। हरतालिका तीज की हार्दिक शुभकामनाएँ!",
    keywords: ["teej", "shiva", "parvati", "september"],
    ...S.emeraldGold,
  },
  {
    id: "ganesh-chaturthi",
    name: "Ganesh Chaturthi",
    nameHi: "गणेश चतुर्थी",
    aliases: ["Vinayaka Chaturthi", "Ganeshotsav", "Ganpati"],
    category: "Hindu",
    region: "Maharashtra & All India",
    description: "Welcome Lord Ganesha with modaks, flowers, and auspicious wishes for new beginnings.",
    image: "/assets/festivals/ganesh-chaturthi/card.svg",
    datesByYear: { 2027: "2027-09-04" },
    defaultMessageEn:
      "May Lord Ganesha bless your life with wisdom, prosperity and happiness. May every obstacle turn into an opportunity and every new beginning bring success. Happy Ganesh Chaturthi!",
    defaultMessageHi:
      "भगवान श्रीगणेश आपके जीवन को बुद्धि, समृद्धि और खुशियों से भर दें। हर बाधा एक नए अवसर में बदले और हर नई शुरुआत सफलता लेकर आए। गणेश चतुर्थी की हार्दिक शुभकामनाएँ!",
    keywords: ["ganpati", "vinayaka", "modak", "september"],
    ...S.saffronGold,
  },
  {
    id: "onam",
    name: "Onam",
    nameHi: "ओणम",
    aliases: ["Thiruvonam", "Kerala Harvest"],
    category: "Hindu",
    region: "Kerala",
    description: "Welcome prosperity with vibrant floral pookalams, boat races, and joyful feasts.",
    image: "/assets/festivals/onam/card.svg",
    datesByYear: { 2027: "2027-09-12" },
    defaultMessageEn:
      "May your home bloom like a joyful pookalam with prosperity, laughter and warm family feasts. Wishing you and your loved ones a very Happy Onam!",
    defaultMessageHi:
      "आपका घर एक खूबसूरत पूकलम की तरह समृद्धि, हँसी और अपनों के साथ खुशियों से खिल उठे। ओणम की हार्दिक शुभकामनाएँ!",
    keywords: ["kerala", "pookalam", "thiruvonam", "sadya"],
    ...S.harvestGreen,
  },
  {
    id: "navratri",
    name: "Navratri",
    nameHi: "नवरात्रि",
    aliases: ["Sharad Navratri", "Garba", "Dandiya"],
    category: "Hindu",
    region: "Gujarat & All India",
    description: "Nine radiant nights of devotion, garba dance, music, and divine strength.",
    image: "/assets/festivals/navratri/card.svg",
    datesByYear: { 2027: "2027-09-30" },
    defaultMessageEn:
      "May these nine beautiful nights fill your life with strength, positivity and happiness. May Maa Durga bless you and your family with peace, prosperity and endless joy. Happy Navratri!",
    defaultMessageHi:
      "ये नौ पावन रातें आपके जीवन को शक्ति, सकारात्मकता और खुशियों से भर दें। माँ दुर्गा आपको और आपके परिवार को शांति, समृद्धि और अनंत आनंद का आशीर्वाद दें। शुभ नवरात्रि!",
    keywords: ["garba", "dandiya", "durga", "gujarat", "nine nights"],
    ...S.plumPink,
  },
  {
    id: "durga-puja",
    name: "Durga Puja",
    nameHi: "दुर्गा पूजा",
    aliases: ["Durgotsav", "Sharadiya Durga Puja", "Pujo"],
    category: "Hindu",
    region: "West Bengal & East India",
    description: "Celebrate artistic pandals, dhak beats, and Maa Durga's strength and grace.",
    image: "/assets/festivals/durga-puja/card.svg",
    datesByYear: { 2027: "2027-10-06" },
    provisional: true,
    dateNote: "Main Saptami–Dashami celebrations span Oct 6–9, 2027.",
    defaultMessageEn:
      "May Maa Durga's grace fill your life with courage, creativity and endless joy. Wishing you and your loved ones warm celebrations and blessed moments. Happy Durga Puja!",
    defaultMessageHi:
      "माँ दुर्गा की कृपा आपके जीवन को साहस, उमंग और अनंत आनंद से भर दे। आपको और आपके प्रियजनों को दुर्गा पूजा की हार्दिक शुभकामनाएँ!",
    keywords: ["pujo", "bengal", "durga", "october"],
    ...S.roseGold,
  },
  {
    id: "dussehra",
    name: "Dussehra / Vijayadashami",
    nameHi: "दशहरा / विजयदशमी",
    aliases: ["Dussehra", "Vijayadashami", "Dashahara"],
    category: "Hindu",
    region: "All India",
    description: "Celebrate the timeless triumph of good over evil with courage and gratitude.",
    image: "/assets/festivals/dussehra/card.svg",
    datesByYear: { 2027: "2027-10-09" },
    defaultMessageEn:
      "May the victory of good over evil inspire you to move forward with courage, kindness and confidence. Wishing you a life filled with success, peace and happiness. Happy Dussehra!",
    defaultMessageHi:
      "बुराई पर अच्छाई की यह जीत आपको साहस, दया और आत्मविश्वास के साथ आगे बढ़ने की प्रेरणा दे। सफलता, शांति और खुशियों से भरे जीवन की शुभकामनाएँ। शुभ दशहरा!",
    keywords: ["vijayadashami", "ravan", "victory", "october"],
    ...S.saffronGold,
  },
  {
    id: "karwa-chauth",
    name: "Karwa Chauth",
    nameHi: "करवा चौथ",
    aliases: ["Karva Chauth", "Karak Chaturthi"],
    category: "Hindu",
    region: "North & West India",
    description: "Moonlit prayers celebrating love, devotion, and lifelong togetherness.",
    image: "/assets/festivals/karva-chauth/card.svg",
    datesByYear: { 2027: "2027-10-18" },
    defaultMessageEn:
      "Under the gentle glow of the moon, may your love grow deeper, your bond grow stronger and your home stay blessed with peace and joy. Wishing you a very Happy Karwa Chauth!",
    defaultMessageHi:
      "चाँद की शांत रोशनी में आपका प्यार और गहरा हो, रिश्ता और मजबूत बने तथा घर में हमेशा सुख-शांति और खुशियाँ बनी रहें। करवा चौथ की हार्दिक शुभकामनाएँ!",
    keywords: ["karva", "moon", "love", "october"],
    ...S.roseGold,
  },
  {
    id: "dhanteras",
    name: "Dhanteras",
    nameHi: "धनतेरस",
    aliases: ["Dhantrayodashi"],
    category: "Hindu",
    region: "All India",
    description: "Begin the festival of lights with good health, golden blessings, and prosperity.",
    image: "/assets/festivals/dhanteras/card.svg",
    datesByYear: { 2027: "2027-10-27" },
    defaultMessageEn:
      "May this auspicious Dhanteras bring good health, lasting prosperity and shining new beginnings to your home. Wishing you and your family warmth and abundance!",
    defaultMessageHi:
      "यह शुभ धनतेरस आपके घर में उत्तम स्वास्थ्य, स्थायी समृद्धि और उजली नई शुरुआत लेकर आए। आपको और आपके परिवार को धनतेरस की हार्दिक शुभकामनाएँ!",
    keywords: ["gold", "diwali", "prosperity", "october"],
    ...S.amberGold,
  },
  {
    id: "choti-diwali",
    name: "Choti Diwali",
    nameHi: "छोटी दिवाली",
    aliases: ["Naraka Chaturdashi", "Kali Chaudas"],
    category: "Hindu",
    region: "All India",
    description: "Light earthen lamps and welcome bright hope on the eve of Diwali.",
    image: "/assets/festivals/choti-diwali/card.svg",
    datesByYear: { 2027: "2027-10-28" },
    defaultMessageEn:
      "May every little lamp you light chase away worries and make room for peace, laughter and sweet memories with your loved ones. Happy Choti Diwali!",
    defaultMessageHi:
      "आपका जलाया हर छोटा दीया सभी चिंताओं को दूर कर शांति, हँसी और अपनों के साथ मीठी यादों के लिए जगह बनाए। शुभ छोटी दिवाली!",
    keywords: ["naraka chaturdashi", "diya", "diwali", "october"],
    ...S.saffronGold,
  },
  {
    id: "diwali",
    name: "Diwali",
    nameHi: "दिवाली",
    aliases: ["Deepavali", "Deepawali", "Festival of Lights", "DiwaliInAdvance"],
    category: "Hindu",
    region: "All India & Global",
    description: "Illuminate homes with glowing diyas, rangoli, fireworks, and warm golden love.",
    image: "/assets/festivals/diwali/card.svg",
    datesByYear: { 2027: "2027-10-29" },
    defaultMessageEn:
      "Wishing you and your family a Diwali filled with beautiful moments, endless happiness and the warm glow of love. May every diya bring new hope and every day shine brighter than ever. Happy Diwali!",
    defaultMessageHi:
      "आपको और आपके परिवार को खूबसूरत पलों, अनंत खुशियों और प्रेम की गर्माहट से भरी दिवाली की हार्दिक शुभकामनाएँ। हर दीया नई उम्मीद लाए और आपका हर दिन पहले से भी अधिक उज्ज्वल हो। शुभ दिवाली!",
    keywords: ["deepavali", "diya", "lights", "rangoli", "lakshmi", "fireworks"],
    ...S.goldPurple,
  },
  {
    id: "govardhan-puja",
    name: "Govardhan Puja",
    nameHi: "गोवर्धन पूजा",
    aliases: ["Gowardhan Puja", "Annakut", "Balipratipada", "Padwa"],
    category: "Hindu",
    region: "North & West India",
    description: "Offer gratitude and devotion to Lord Krishna with festive Annakut traditions.",
    image: "/assets/festivals/govardhan-puja/card.svg",
    datesByYear: { 2027: "2027-10-30" },
    defaultMessageEn:
      "On this blessed day of Govardhan Puja, may gratitude fill your heart and abundance grace your home with warmth and harmony. Happy Govardhan Puja!",
    defaultMessageHi:
      "गोवर्धन पूजा के इस पावन दिन पर आपका हृदय कृतज्ञता से भर जाए और घर में सुख-समृद्धि व सद्भाव बना रहे। शुभ गोवर्धन पूजा!",
    keywords: ["annakut", "padwa", "krishna", "diwali"],
    ...S.harvestGreen,
  },
  {
    id: "bhai-dooj",
    name: "Bhai Dooj",
    nameHi: "भाई दूज",
    aliases: ["BhaiDooj", "Bhau Beej", "Bhai Phonta"],
    category: "Hindu",
    region: "All India",
    description: "Reaffirm sibling warmth, laughter, and lifelong care with traditional blessings.",
    image: "/assets/festivals/bhai-dooj/card.svg",
    datesByYear: { 2027: "2027-10-31" },
    defaultMessageEn:
      "Here's to the laughter, shared secrets and quiet care that make the sibling bond irreplaceable. May your bond keep growing warmer every year. Happy Bhai Dooj!",
    defaultMessageHi:
      "वह हँसी, प्यारी बातें और अपनापन ही भाई-बहन के रिश्ते को सबसे अनमोल बनाता है। आपका यह रिश्ता हर साल और मजबूत हो। शुभ भाई दूज!",
    keywords: ["bhau beej", "sibling", "diwali", "october"],
    ...S.roseGold,
  },
  {
    id: "chhath-puja",
    name: "Chhath Puja",
    nameHi: "छठ पूजा",
    aliases: ["Chhath", "Surya Shashthi", "Dala Chhath"],
    category: "Hindu",
    region: "Bihar, Jharkhand, UP & Nepal",
    description: "Four-day festival of gratitude to the rising and setting Sun with serene arghya.",
    image: "/assets/festivals/chhath-puja/card.svg",
    datesByYear: { 2027: "2027-11-04" },
    provisional: true,
    dateNote: "Main Sandhya Arghya date (4-day festival runs Nov 2–5, 2027).",
    defaultMessageEn:
      "May Chhathi Maiya and the radiant Sun God bless your family with good health, pure peace and lasting prosperity. Wishing you a deeply blessed Chhath Puja!",
    defaultMessageHi:
      "छठी मइया और भगवान सूर्यदेव आपके परिवार को उत्तम स्वास्थ्य, असीम शांति और स्थायी समृद्धि प्रदान करें। छठ पूजा की हार्दिक शुभकामनाएँ!",
    keywords: ["bihar", "sun", "arghya", "november"],
    ...S.saffronGold,
  },
  {
    id: "tulsi-vivah",
    name: "Tulsi Vivah",
    nameHi: "तुलसी विवाह",
    aliases: ["Devuthani Ekadashi"],
    category: "Hindu",
    region: "All India",
    description: "Sacred ceremonial union heralding the auspicious wedding and festive season.",
    image: "/assets/festivals/tulsi-vivah/card.svg",
    datesByYear: { 2027: "2027-11-11" },
    defaultMessageEn:
      "May the sacred blessings of Tulsi Vivah bring harmony, devotion and auspicious new beginnings into your home. Happy Tulsi Vivah!",
    defaultMessageHi:
      "तुलसी विवाह का पावन आशीर्वाद आपके घर में सद्भाव, भक्ति और शुभ नई शुरुआत लेकर आए। तुलसी विवाह की शुभकामनाएँ!",
    keywords: ["tulsi", "wedding", "november"],
    ...S.emeraldGold,
  },
  {
    id: "dev-diwali",
    name: "Dev Diwali",
    nameHi: "देव दिवाली",
    aliases: ["Dev Deepawali", "Kartik Purnima"],
    category: "Hindu",
    region: "Varanasi & North India",
    description: "Thousands of glowing riverside diyas illuminating the sacred Kartik Purnima night.",
    image: "/assets/festivals/dev-diwali/card.svg",
    datesByYear: { 2027: "2027-11-13" },
    defaultMessageEn:
      "May the divine glow of Dev Diwali fill every corner of your life with serenity, hope and radiant blessings. Happy Dev Deepawali!",
    defaultMessageHi:
      "देव दिवाली की यह दिव्य ज्योति आपके जीवन के हर कोने को शांति, उम्मीद और उज्जवल आशीर्वाद से भर दे। शुभ देव दीपावली!",
    keywords: ["varanasi", "kashi", "deepawali", "ghats"],
    ...S.goldPurple,
  },

  // ================= SIKH FESTIVALS =================
  {
    id: "guru-gobind-singh-jayanti",
    name: "Guru Gobind Singh Jayanti",
    nameHi: "गुरु गोबिंद सिंह जयंती",
    aliases: ["Prakash Purab"],
    category: "Sikh",
    region: "Punjab & All India",
    description: "Honouring the tenth Sikh Guru's courage, wisdom, equality, and selfless service.",
    image: "/assets/festivals/guru-nanak-jayanti/card.svg",
    datesByYear: { 2027: "2027-01-15" },
    provisional: true,
    dateNote: "Panchang lunar date (Paush Shukla Saptami); Nanakshahi calendar may differ.",
    defaultMessageEn:
      "May Guru Gobind Singh Ji's fearless courage and spirit of equality inspire us to walk the path of truth and kindness. Warm Gurpurab wishes!",
    defaultMessageHi:
      "गुरु गोबिंद सिंह जी का निर्भय साहस और समानता का संदेश हमें सत्य व दया के मार्ग पर चलने की प्रेरणा दे। गुरपुरब की हार्दिक शुभकामनाएँ!",
    keywords: ["sikh", "gurpurab", "khalsa", "january"],
    ...S.royalBlue,
  },
  {
    id: "hola-mohalla",
    name: "Hola Mohalla",
    nameHi: "होला मोहल्ला",
    aliases: ["Anandpur Sahib Hola"],
    category: "Sikh",
    region: "Punjab",
    description: "Vibrant Sikh festival of courage, unity, martial arts, and joyous community feasts.",
    image: "/assets/festivals/hola-mohalla/card.svg",
    datesByYear: { 2027: "2027-03-23" },
    defaultMessageEn:
      "Wishing you boundless courage, unity and joyful community spirit on the vibrant occasion of Hola Mohalla!",
    defaultMessageHi:
      "होला मोहल्ला के इस पावन अवसर पर आपके जीवन में असीम साहस, एकता और आनंद बना रहे। हार्दिक शुभकामनाएँ!",
    keywords: ["sikh", "punjab", "anandpur", "march"],
    ...S.saffronGold,
  },
  {
    id: "baisakhi",
    name: "Baisakhi",
    nameHi: "बैसाखी",
    aliases: ["Vaisakhi", "Khalsa Sajna Diwas"],
    category: "Sikh",
    region: "Punjab & North India",
    description: "Celebrate the golden spring harvest and birth of the Khalsa with bhangra and joy.",
    image: "/assets/festivals/baisakhi/card.svg",
    datesByYear: { 2027: "2027-04-14" },
    defaultMessageEn:
      "May this vibrant harvest season reward your hard work with joy, good health and golden smiles all year long. Wishing you and your family a Happy Baisakhi!",
    defaultMessageHi:
      "फसल का यह पावन त्योहार आपकी मेहनत को खुशियों, उत्तम स्वास्थ्य और सुनहरी मुस्कान से पुरस्कृत करे। बैसाखी की हार्दिक शुभकामनाएँ!",
    keywords: ["vaisakhi", "punjab", "harvest", "bhangra", "april"],
    ...S.amberGold,
  },
  {
    id: "guru-nanak-jayanti",
    name: "Guru Nanak Jayanti",
    nameHi: "गुरु नानक जयंती",
    aliases: ["Gurpurab", "Prakash Utsav"],
    category: "Sikh",
    region: "Punjab & All India",
    description: "Peaceful celebration of Guru Nanak Dev Ji's teachings of unity, kindness, and truth.",
    image: "/assets/festivals/guru-nanak-jayanti/card.svg",
    datesByYear: { 2027: "2027-11-14" },
    defaultMessageEn:
      "May Guru Nanak Dev Ji's timeless teachings of kindness, humility and truth illuminate your path with lasting peace and joy. Happy Gurpurab!",
    defaultMessageHi:
      "गुरु नानक देव जी की दया, विनम्रता और सत्य की शिक्षाएँ आपके मार्ग को हमेशा शांति और आनंद से प्रकाशित रखें। गुरु नानक जयंती की शुभकामनाएँ!",
    keywords: ["gurpurab", "sikh", "november", "peace"],
    ...S.royalBlue,
  },

  // ================= MUSLIM FESTIVALS =================
  {
    id: "eid-al-fitr",
    name: "Eid al-Fitr",
    nameHi: "ईद-उल-फ़ित्र",
    aliases: ["Eid", "Eid Mubarak", "Ramzan Eid", "Meethi Eid"],
    category: "Muslim",
    region: "All India & Global",
    description: "Crescent moon lanterns and emerald-gold blessings celebrating gratitude and togetherness.",
    image: "/assets/festivals/eid/card.svg",
    datesByYear: { 2027: "2027-03-10" },
    provisional: true,
    dateNote: "Tentative date — subject to crescent moon sighting in India.",
    defaultMessageEn:
      "May this beautiful occasion fill your heart with peace, your home with happiness and your life with countless blessings. May love, kindness and togetherness always surround you and your family. Eid Mubarak!",
    defaultMessageHi:
      "यह पावन अवसर आपके दिल को शांति, आपके घर को खुशियों और आपके जीवन को अनगिनत दुआओं से भर दे। प्यार, दया और अपनापन हमेशा आपके और आपके परिवार के साथ रहे। ईद मुबारक!",
    keywords: ["eid", "ramzan", "ramadan", "crescent", "mubarak"],
    ...S.emeraldGold,
  },
  {
    id: "eid-al-adha",
    name: "Eid al-Adha",
    nameHi: "ईद-उल-अज़हा",
    aliases: ["Bakrid", "Bakra Eid", "Eid Mubarak"],
    category: "Muslim",
    region: "All India & Global",
    description: "Honouring compassion, generosity, and faith with warm family blessings.",
    image: "/assets/festivals/eid-al-adha/card.svg",
    datesByYear: { 2027: "2027-05-17" },
    provisional: true,
    dateNote: "Tentative date — subject to crescent moon sighting in India.",
    defaultMessageEn:
      "May the spirit of sacrifice, generosity and gratitude fill your home with lasting peace and abundant blessings. Eid al-Adha Mubarak to you and your loved ones!",
    defaultMessageHi:
      "त्याग, उदारता और कृतज्ञता की यह भावना आपके घर को शांति और अनगिनत दुआओं से भर दे। आपको और आपके प्रियजनों को ईद-उल-अज़हा मुबारक!",
    keywords: ["bakrid", "eid", "crescent", "may"],
    ...S.emeraldGold,
  },
  {
    id: "muharram",
    name: "Muharram",
    nameHi: "मुहर्रम",
    aliases: ["Ashura", "Islamic New Year"],
    category: "Muslim",
    region: "All India & Global",
    description: "A solemn time of reflection, remembrance, humility, and prayers for peace.",
    image: "/assets/festivals/muharram/card.svg",
    datesByYear: { 2027: "2027-06-15" },
    provisional: true,
    dateNote: "Day of Ashura (tentative) — subject to crescent moon sighting.",
    defaultMessageEn:
      "May this solemn month inspire reflection, compassion, patience and peace for all humanity.",
    defaultMessageHi:
      "यह पावन महीना हम सभी में चिंतन, करुणा, धैर्य और विश्व शांति की भावना को प्रेरित करे।",
    keywords: ["ashura", "islamic", "june", "reflection"],
    ...S.nightIndigo,
  },
  {
    id: "milad-un-nabi",
    name: "Milad-un-Nabi",
    nameHi: "मिलाद-उन-नबी",
    aliases: ["Eid-e-Milad", "Mawlid", "Barawafat"],
    category: "Muslim",
    region: "All India & Global",
    description: "Commemorating messages of mercy, kindness, and harmony with serene blessings.",
    image: "/assets/festivals/milad-un-nabi/card.svg",
    datesByYear: { 2027: "2027-08-15" },
    provisional: true,
    dateNote: "Tentative date — subject to crescent moon sighting in India.",
    defaultMessageEn:
      "May the timeless values of mercy, kindness and compassion bring peace and blessings to your home and community. Warm Eid-e-Milad wishes!",
    defaultMessageHi:
      "दया, करुणा और सद्भाव के अमूल्य संदेश आपके घर और समाज में शांति व खुशियाँ लेकर आएँ। ईद-ए-मिलाद मुबारक!",
    keywords: ["eid-e-milad", "mawlid", "peace", "august"],
    ...S.emeraldGold,
  },

  // ================= CHRISTIAN FESTIVALS =================
  {
    id: "christmas",
    name: "Christmas",
    nameHi: "क्रिसमस",
    aliases: ["Xmas", "Bada Din", "Merry Christmas"],
    category: "Christian",
    region: "All India & Global",
    description: "Evergreen trees, snowfall, glowing lights, and warm wishes of peace and joy.",
    image: "/assets/festivals/christmas/card.svg",
    fixedMonthDay: "12-25",
    datesByYear: { 2026: "2026-12-25", 2027: "2027-12-25" },
    defaultMessageEn:
      "May this Christmas bring warmth to your home, peace to your heart and countless reasons to smile. May love surround you and beautiful memories stay with you forever. Merry Christmas!",
    defaultMessageHi:
      "यह क्रिसमस आपके घर में गर्माहट, आपके दिल में शांति और मुस्कुराने की अनगिनत वजहें लेकर आए। प्यार हमेशा आपके साथ रहे और खूबसूरत यादें सदा बनी रहें। मैरी क्रिसमस!",
    keywords: ["xmas", "santa", "snow", "december", "tree"],
    ...S.christmas,
  },
  {
    id: "good-friday",
    name: "Good Friday",
    nameHi: "गुड फ्राइडे",
    aliases: ["Holy Friday"],
    category: "Christian",
    region: "All India & Global",
    description: "A quiet day of faith, grace, forgiveness, and heartfelt reflection.",
    image: "/assets/festivals/good-friday/card.svg",
    datesByYear: { 2027: "2027-03-26" },
    defaultMessageEn:
      "May the peace of reflection, forgiveness and grace fill your heart and guide you with quiet strength this Good Friday.",
    defaultMessageHi:
      "इस गुड फ्राइडे पर क्षमा, करुणा और आस्था की शांति आपके हृदय को शक्ति और सुकून प्रदान करे।",
    keywords: ["friday", "easter", "prayer", "march"],
    ...S.nightIndigo,
  },
  {
    id: "easter",
    name: "Easter",
    nameHi: "ईस्टर",
    aliases: ["Easter Sunday", "Resurrection Sunday"],
    category: "Christian",
    region: "All India & Global",
    description: "Celebrate renewal, spring blossoms, hope, and joyful gatherings.",
    image: "/assets/festivals/easter/card.svg",
    datesByYear: { 2027: "2027-03-28" },
    defaultMessageEn:
      "May this Easter fill your days with renewed hope, gentle joy and warm moments with the people who mean the most to you. Wishing you a bright and Happy Easter!",
    defaultMessageHi:
      "यह ईस्टर आपके जीवन को नई उम्मीद, शांत खुशियों और अपनों के साथ प्यारे पलों से भर दे। आपको खुशहाल ईस्टर की शुभकामनाएँ!",
    keywords: ["easter", "spring", "eggs", "march"],
    ...S.skyAmber,
  },

  // ================= JAIN & BUDDHIST FESTIVALS =================
  {
    id: "mahavir-jayanti",
    name: "Mahavir Jayanti",
    nameHi: "महावीर जयंती",
    aliases: ["Mahavir Janma Kalyanak"],
    category: "Jain",
    region: "All India",
    description: "Honouring Lord Mahavira's timeless path of non-violence, truth, and compassion.",
    image: "/assets/festivals/mahavir-jayanti/card.svg",
    datesByYear: { 2027: "2027-04-19" },
    provisional: true,
    dateNote: "Central Govt holiday schedule lists April 19; some calendars note April 18.",
    defaultMessageEn:
      "May Lord Mahavira's noble teachings of non-violence, truth and humility inspire peace and harmony in every heart. Happy Mahavir Jayanti!",
    defaultMessageHi:
      "भगवान महावीर की अहिंसा, सत्य और विनम्रता की पावन शिक्षाएँ हर हृदय में शांति व सद्भाव जगाएँ। महावीर जयंती की शुभकामनाएँ!",
    keywords: ["jain", "ahimsa", "mahavira", "april"],
    ...S.amberGold,
  },
  {
    id: "paryushan",
    name: "Paryushan",
    nameHi: "पर्युषण पर्व",
    aliases: ["Paryushana", "Das Lakshan"],
    category: "Jain",
    region: "All India",
    description: "Sacred days of self-reflection, forgiveness, simplicity, and spiritual renewal.",
    image: "/assets/festivals/paryushan/card.svg",
    datesByYear: { 2027: "2027-08-28" },
    provisional: true,
    dateNote: "Shvetambar Paryushan runs Aug 28 – Sep 4, 2027.",
    defaultMessageEn:
      "May these sacred days of Paryushan fill your soul with serenity, forgiveness and inner clarity. Michhami Dukkadam!",
    defaultMessageHi:
      "पर्युषण के ये पावन दिन आपकी आत्मा को शांति, क्षमा और आत्मिक स्पष्टता से भर दें। मिच्छामि दुक्कड़म!",
    keywords: ["jain", "forgiveness", "michhami dukkadam", "august"],
    ...S.amberGold,
  },
  {
    id: "samvatsari",
    name: "Samvatsari",
    nameHi: "संवत्सरी",
    aliases: ["Michhami Dukkadam", "Kshamavani"],
    category: "Jain",
    region: "All India",
    description: "Concluding day of Paryushan dedicated to seeking and offering heartfelt forgiveness.",
    image: "/assets/festivals/paryushan/card.svg",
    datesByYear: { 2027: "2027-09-04" },
    provisional: true,
    dateNote: "Shvetambar Samvatsari date (Digambar Kshamavani follows shortly after).",
    defaultMessageEn:
      "If I have caused any hurt knowingly or unknowingly, I seek your heartfelt forgiveness. Michhami Dukkadam — wishing you peace and harmony!",
    defaultMessageHi:
      "जाने-अनजाने मुझसे हुई किसी भी भूल के लिए मैं हृदय से क्षमा प्रार्थी हूँ। मिच्छामि दुक्कड़म!",
    keywords: ["jain", "forgiveness", "kshamavani", "september"],
    ...S.amberGold,
  },
  {
    id: "buddha-purnima",
    name: "Buddha Purnima",
    nameHi: "बुद्ध पूर्णिमा",
    aliases: ["Vesak", "Buddha Jayanti"],
    category: "Buddhist",
    region: "All India & Global",
    description: "Celebrating Lord Buddha's enlightenment with serene full-moon wishes of compassion.",
    image: "/assets/festivals/buddha-purnima/card.svg",
    datesByYear: { 2027: "2027-05-20" },
    defaultMessageEn:
      "May Lord Buddha's serene wisdom of mindfulness, kindness and peace illuminate your mind and bring gentle joy to your journey. Happy Buddha Purnima!",
    defaultMessageHi:
      "भगवान बुद्ध की करुणा, शांति और सचेतना की शिक्षाएँ आपके मन को आलोकित करें और जीवन को आनंद से भर दें। बुद्ध पूर्णिमा की हार्दिक शुभकामनाएँ!",
    keywords: ["buddha", "vesak", "peace", "may", "lotus"],
    ...S.nightIndigo,
  },

  // ================= REGIONAL FESTIVALS =================
  {
    id: "rajasthan-foundation-day",
    name: "Rajasthan Foundation Day",
    nameHi: "राजस्थान स्थापना दिवस",
    aliases: ["Rajasthan Diwas", "30 March"],
    category: "Regional",
    region: "Rajasthan",
    description: "Honouring Rajasthan's royal heritage, colourful folk art, music, and warm hospitality.",
    image: "/assets/festivals/rajasthan-day/card.svg",
    datesByYear: { 2027: "2027-04-07" },
    provisional: true,
    dateNote: "State observance shifted to Chaitra Shukla Pratipada; traditionally recalled on March 30.",
    defaultMessageEn:
      "Celebrating the timeless valor, rich colours, folk music and warm hospitality of Rajasthan. Heartiest wishes on Rajasthan Diwas!",
    defaultMessageHi:
      "राजस्थान के गौरवशाली इतिहास, रंग-बिरंगी संस्कृति, लोकसंगीत और आत्मीय मेहमाननवाजी को नमन। राजस्थान दिवस की हार्दिक शुभकामनाएँ!",
    keywords: ["rajasthan", "jaipur", "heritage", "diwas"],
    ...S.saffronGold,
  },
  {
    id: "gangaur",
    name: "Gangaur",
    nameHi: "गणगौर",
    aliases: ["Gangaur Teej"],
    category: "Regional",
    region: "Rajasthan & Madhya Pradesh",
    description: "Colourful spring festival honouring devotion, joy, and marital bliss.",
    image: "/assets/festivals/gangaur/card.svg",
    datesByYear: { 2027: "2027-04-09" },
    defaultMessageEn:
      "May the festive colours and joyful songs of Gangaur bring endless warmth, love and harmony to your family. Happy Gangaur!",
    defaultMessageHi:
      "गणगौर के ये पावन रंग और मंगल गीत आपके परिवार में अपार स्नेह, सद्भाव और खुशियाँ लेकर आएँ। गणगौर की हार्दिक शुभकामनाएँ!",
    keywords: ["rajasthan", "spring", "april"],
    ...S.roseGold,
  },
  {
    id: "bihu",
    name: "Bihu",
    nameHi: "बिहू",
    aliases: ["Bohag Bihu", "Rongali Bihu", "Magh Bihu", "Assamese New Year"],
    category: "Regional",
    region: "Assam & Northeast India",
    description: "Joyous Assamese harvest festival filled with folk dance, music, and warm feasts.",
    image: "/assets/festivals/bihu/card.svg",
    datesByYear: { 2027: "2027-04-14" },
    provisional: true,
    dateNote: "Bohag (Rongali) Bihu starts Apr 14, 2027; Magh Bihu falls on Jan 14, 2027.",
    defaultMessageEn:
      "May the lively beats of Bihu bring fresh energy, prosperous harvests and cheerful moments to your home. Happy Rongali Bihu!",
    defaultMessageHi:
      "बिहू की उमंगभरी धुनें आपके घर में नई ऊर्जा, समृद्धि और ढेर सारी खुशियाँ लेकर आएँ। बिहू की हार्दिक शुभकामनाएँ!",
    keywords: ["assam", "rongali", "bohag", "magh", "harvest"],
    ...S.harvestGreen,
  },
  {
    id: "vishu",
    name: "Vishu",
    nameHi: "विशु",
    aliases: ["Malayalam New Year", "Vishukkani"],
    category: "Regional",
    region: "Kerala",
    description: "Golden Vishukkani morning welcoming the auspicious Malayalam New Year.",
    image: "/assets/festivals/onam/card.svg",
    datesByYear: { 2027: "2027-04-15" },
    defaultMessageEn:
      "May the golden sight of Vishukkani herald a year full of health, abundance and heartfelt smiles for you and your family. Happy Vishu!",
    defaultMessageHi:
      "विशुकनी के सुनहरे दर्शन आपके और आपके परिवार के लिए स्वास्थ्य, समृद्धि और खुशियाँ लेकर आएँ। शुभ विशु!",
    keywords: ["kerala", "malayalam", "new year", "april"],
    ...S.harvestGreen,
  },
  {
    id: "thrissur-pooram",
    name: "Thrissur Pooram",
    nameHi: "त्रिशूर पूरम",
    aliases: ["Pooram", "Kerala Temple Festival"],
    category: "Regional",
    region: "Kerala",
    description: "Spectacular temple celebration famous for golden parasols and rhythmic percussion.",
    image: "/assets/festivals/thrissur-pooram/card.svg",
    datesByYear: { 2027: "2027-04-17" },
    defaultMessageEn:
      "Sending vibrant wishes inspired by the grandeur, rhythm and joyful spirit of Thrissur Pooram. May celebrations always fill your life!",
    defaultMessageHi:
      "त्रिशूर पूरम की भव्यता, ताल और उमंग से भरी हार्दिक शुभकामनाएँ। आपका जीवन सदैव उत्सव सा खिला रहे!",
    keywords: ["kerala", "thrissur", "temple", "april"],
    ...S.saffronGold,
  },
  {
    id: "teej",
    name: "Teej",
    nameHi: "तीज",
    aliases: ["Hariyali Teej", "Sawan Teej", "Kajari Teej"],
    category: "Regional",
    region: "Rajasthan, UP, Bihar & Haryana",
    description: "Celebrate monsoon greenery, swings, mehendi, songs, and joyful devotion.",
    image: "/assets/festivals/teej/card.svg",
    datesByYear: { 2027: "2027-08-04" },
    defaultMessageEn:
      "May the freshness of the monsoon bring laughter, beauty and heartfelt blessings to your home. Wishing you a joyful and vibrant Teej!",
    defaultMessageHi:
      "सावन की यह हरियाली आपके घर में हँसी, सौंदर्य और ढेर सारी खुशियाँ लेकर आए। आपको हरियाली तीज की हार्दिक शुभकामनाएँ!",
    keywords: ["hariyali", "monsoon", "sawan", "august"],
    ...S.emeraldGold,
  },
  {
    id: "mysuru-dasara",
    name: "Mysuru Dasara",
    nameHi: "मैसूर दशहरा",
    aliases: ["Mysore Dasara", "Nada Habba", "Jamboo Savari"],
    category: "Regional",
    region: "Karnataka",
    description: "Royal 10-day celebration illuminating Mysuru Palace with tradition and grandeur.",
    image: "/assets/festivals/dussehra/card.svg",
    datesByYear: { 2027: "2027-10-10" },
    provisional: true,
    dateNote: "Jamboo Savari finale; 10-day festival spans Sep 30 – Oct 10, 2027.",
    defaultMessageEn:
      "May the royal radiance and cultural pride of Mysuru Dasara inspire prosperity, unity and bright celebrations in your life!",
    defaultMessageHi:
      "मैसूर दशहरे की भव्य चमक और सांस्कृतिक गौरव आपके जीवन में समृद्धि, एकता और खुशियाँ लेकर आए!",
    keywords: ["karnataka", "mysore", "palace", "october"],
    ...S.goldPurple,
  },
  {
    id: "hornbill-festival",
    name: "Hornbill Festival",
    nameHi: "हॉर्नबिल महोत्सव",
    aliases: ["Festival of Festivals", "Nagaland Festival"],
    category: "Regional",
    region: "Nagaland & Northeast India",
    description: "Ten-day heritage celebration showcasing tribal music, crafts, dance, and cuisine.",
    image: "/assets/festivals/hornbill/card.svg",
    fixedMonthDay: "12-01",
    datesByYear: { 2027: "2027-12-01" },
    provisional: true,
    dateNote: "Annual 10-day festival held Dec 1–10 at Kisama Heritage Village.",
    defaultMessageEn:
      "Celebrating the vibrant music, artistry and rich heritage of Nagaland's Hornbill Festival. Wishing you joyful moments of discovery and unity!",
    defaultMessageHi:
      "नागालैंड के हॉर्नबिल महोत्सव की जीवंत कला, संगीत और समृद्ध संस्कृति की हार्दिक शुभकामनाएँ!",
    keywords: ["nagaland", "northeast", "december", "heritage"],
    ...S.blackGold,
  },

  // ================= SPECIAL OCCASIONS (Preserved) =================
  {
    id: "valentines-day",
    name: "Valentine's Day",
    nameHi: "वैलेंटाइन डे",
    aliases: ["Love Day", "14 February"],
    category: "Regional",
    region: "Global",
    description: "Warm rose-and-gold hearts for sharing affection, care, and heartfelt love.",
    image: "/assets/festivals/valentines-day/card.svg",
    fixedMonthDay: "02-14",
    datesByYear: { 2027: "2027-02-14" },
    defaultMessageEn:
      "May your heart always find reasons to smile, your days be filled with warmth and your life be surrounded by genuine love. Wishing you a beautiful Valentine's Day!",
    defaultMessageHi:
      "आपके दिल को हमेशा मुस्कुराने की वजह मिले, हर दिन गर्माहट से भरा रहे और आपका जीवन सच्चे प्यार से महकता रहे। खूबसूरत वैलेंटाइन डे की शुभकामनाएँ!",
    keywords: ["love", "heart", "february", "rose"],
    ...S.roseGold,
  },
  {
    id: "mothers-day",
    name: "Mother's Day",
    nameHi: "मदर्स डे",
    aliases: ["Mothers Day"],
    category: "Regional",
    region: "Global",
    description: "Heartfelt floral greetings honouring the warmth and love of mothers everywhere.",
    image: "/assets/festivals/mothers-day/card.svg",
    datesByYear: { 2027: "2027-05-09" },
    defaultMessageEn:
      "Thank you for the endless warmth, quiet strength and unconditional love you give every single day. May today return even a little of the joy you bring to everyone around you. Happy Mother's Day!",
    defaultMessageHi:
      "आपके असीम स्नेह, धैर्य और निस्वार्थ प्यार के लिए दिल से धन्यवाद। आज का दिन आपको वही खुशियाँ लौटाए जो आप हर किसी के जीवन में लाती हैं। हैप्पी मदर्स डे!",
    keywords: ["mom", "mother", "family", "may"],
    ...S.roseGold,
  },
  {
    id: "fathers-day",
    name: "Father's Day",
    nameHi: "फादर्स डे",
    aliases: ["Fathers Day"],
    category: "Regional",
    region: "Global",
    description: "Celebrating fathers with classic navy-and-gold wishes of pride and gratitude.",
    image: "/assets/festivals/fathers-day/card.svg",
    datesByYear: { 2027: "2027-06-20" },
    defaultMessageEn:
      "Thank you for always being a steady pillar of support, wisdom and care. May your day be filled with pride, relaxation and warm laughter with family. Happy Father's Day!",
    defaultMessageHi:
      "हमेशा सहारा, समझदारी और स्नेह देने के लिए दिल से आभार। आपका दिन गर्व, सुकून और परिवार की मुस्कान से भरा हो। हैप्पी फादर्स डे!",
    keywords: ["dad", "father", "family", "june"],
    ...S.royalBlue,
  },
  {
    id: "friendship-day",
    name: "Friendship Day",
    nameHi: "फ्रेंडशिप डे",
    aliases: ["Friends Day"],
    category: "Regional",
    region: "India & Global",
    description: "Bright joyful rings celebrating the friends who make life unforgettable.",
    image: "/assets/festivals/friendship-day/card.svg",
    datesByYear: { 2027: "2027-08-01" },
    defaultMessageEn:
      "True friends turn ordinary days into stories worth smiling about forever. Grateful for every laugh, every conversation and every moment we've shared. Happy Friendship Day!",
    defaultMessageHi:
      "सच्चे दोस्त साधारण दिनों को भी यादगार कहानियों में बदल देते हैं। हर हँसी, हर बातचीत और साथ बिताए हर पल के लिए शुक्रिया। हैप्पी फ्रेंडशिप डे!",
    keywords: ["friends", "bond", "august"],
    ...S.skyAmber,
  },
  {
    id: "birthday",
    name: "Birthday",
    nameHi: "जन्मदिन मुबारक",
    aliases: ["Happy Birthday", "Janamdin"],
    category: "Regional",
    region: "Any Day",
    description: "Festive cake, balloons, and confetti for celebrating someone's special day.",
    image: "/assets/festivals/birthday/card.svg",
    datesByYear: {},
    isAnytime: true,
    defaultMessageEn:
      "May your special day be filled with genuine smiles, beautiful surprises and unforgettable moments. You deserve all the happiness this world has to offer. Happy Birthday!",
    defaultMessageHi:
      "आपका यह खास दिन सच्ची मुस्कान, प्यारे सरप्राइज और यादगार पलों से भरा हो। आप दुनिया की हर खुशी के हकदार हैं। जन्मदिन की ढेर सारी शुभकामनाएँ!",
    keywords: ["birthday", "cake", "party", "janamdin"],
    ...S.plumPink,
  },
  {
    id: "anniversary",
    name: "Anniversary",
    nameHi: "सालगिरह मुबारक",
    aliases: ["Wedding Anniversary", "Salgirah"],
    category: "Regional",
    region: "Any Day",
    description: "Elegant golden rings celebrating love, understanding, and togetherness.",
    image: "/assets/festivals/anniversary/card.svg",
    datesByYear: {},
    isAnytime: true,
    defaultMessageEn:
      "May your journey together continue to grow with love, understanding and countless beautiful memories. Wishing you both a lifetime of happiness and togetherness. Happy Anniversary!",
    defaultMessageHi:
      "आप दोनों का साथ प्यार, समझदारी और अनगिनत खूबसूरत यादों के साथ यूँ ही आगे बढ़ता रहे। आप दोनों को जीवन भर की खुशियों और साथ की शुभकामनाएँ। सालगिरह मुबारक!",
    keywords: ["anniversary", "wedding", "couple", "salgirah"],
    ...S.roseGold,
  },

  // ================= INTERNATIONAL & COUNTRY-SPECIFIC CELEBRATIONS =================
  {
    id: "us-independence-day",
    name: "Independence Day (USA)",
    nameHi: "स्वतंत्रता दिवस (अमेरिका)",
    aliases: ["Fourth of July", "4th of July", "July 4th"],
    category: "International",
    countries: ["US"],
    region: "United States",
    description: "Celebrate the 4th of July with dazzling fireworks, unity, and festive summer spirit.",
    image: "/assets/festivals/us-independence-day/card.svg",
    fixedMonthDay: "07-04",
    datesByYear: { 2026: "2026-07-04", 2027: "2027-07-04", 2028: "2028-07-04" },
    defaultMessageEn:
      "Wishing you sparkling skies, joyful gatherings, and proud memories with family and friends this Fourth of July. Happy Independence Day!",
    defaultMessageHi:
      "अमेरिकी स्वतंत्रता दिवस के इस पावन अवसर पर आपको आतिशबाज़ी, खुशियों और अपनों के साथ यादगार पलों की हार्दिक शुभकामनाएँ!",
    keywords: ["usa", "july 4", "fourth of july", "fireworks", "america"],
    ...S.royalBlue,
  },
  {
    id: "halloween",
    name: "Halloween",
    nameHi: "हैलोवीन",
    aliases: ["All Hallows' Eve", "Spooky Night"],
    category: "International",
    countries: ["US", "CA", "GB", "AU"],
    region: "US, Canada, UK & Australia",
    description: "Glowing pumpkins, creative costumes, sweet treats, and playful autumn fun.",
    image: "/assets/festivals/halloween/card.svg",
    fixedMonthDay: "10-31",
    datesByYear: { 2026: "2026-10-31", 2027: "2027-10-31", 2028: "2028-10-31" },
    defaultMessageEn:
      "May your Halloween be filled with glowing pumpkins, playful laughter, creative costumes, and a bag full of sweet memories!",
    defaultMessageHi:
      "यह हैलोवीन आपके लिए चमकते कद्दू, प्यारी मुस्कान, मस्ती और मीठी यादों से भरी रात लेकर आए। हैप्पी हैलोवीन!",
    keywords: ["halloween", "pumpkin", "october", "trick or treat", "spooky"],
    ...S.saffronGold,
  },
  {
    id: "us-thanksgiving",
    name: "Thanksgiving (USA)",
    nameHi: "थैंक्सगिविंग (अमेरिका)",
    aliases: ["Thanksgiving", "Turkey Day"],
    category: "International",
    countries: ["US"],
    region: "United States",
    description: "Gather with loved ones to share gratitude, warm autumn feasts, and heartfelt thanks.",
    image: "/assets/festivals/us-thanksgiving/card.svg",
    datesByYear: { 2026: "2026-11-26", 2027: "2027-11-25", 2028: "2028-11-23" },
    defaultMessageEn:
      "Wishing you a table full of warmth, a heart full of gratitude, and cherished moments surrounded by the people you love. Happy Thanksgiving!",
    defaultMessageHi:
      "कृतज्ञता, स्नेह और अपनों के साथ स्वादिष्ट दावत से भरा यह थैंक्सगिविंग आपके जीवन में सुख-शांति लाए। हैप्पी थैंक्सगिविंग!",
    keywords: ["thanksgiving", "usa", "november", "gratitude", "harvest"],
    ...S.amberGold,
  },
  {
    id: "bonfire-night",
    name: "Bonfire Night",
    nameHi: "बॉनफायर नाइट",
    aliases: ["Guy Fawkes Night", "Fireworks Night"],
    category: "International",
    countries: ["GB"],
    region: "United Kingdom",
    description: "Light up the crisp November sky with crackling bonfires, sparklers, and warm treats.",
    image: "/assets/festivals/bonfire-night/card.svg",
    fixedMonthDay: "11-05",
    datesByYear: { 2026: "2026-11-05", 2027: "2027-11-05", 2028: "2028-11-05" },
    defaultMessageEn:
      "Wrap up warm and enjoy sparkling skies, crackling bonfires, and cozy autumn cheer with family and friends. Happy Bonfire Night!",
    defaultMessageHi:
      "नवंबर की इस ठंडी शाम में चमकती आतिशबाज़ी और अपनों की गर्माहट के साथ बॉनफायर नाइट की हार्दिक शुभकामनाएँ!",
    keywords: ["uk", "bonfire", "guy fawkes", "fireworks", "november"],
    ...S.blackGold,
  },
  {
    id: "boxing-day",
    name: "Boxing Day",
    nameHi: "बॉक्सिंग डे",
    aliases: ["St Stephen's Day"],
    category: "International",
    countries: ["GB", "CA", "AU"],
    region: "UK, Canada & Australia",
    description: "Extend the festive warmth with generosity, relaxing family time, and joyful giving.",
    image: "/assets/festivals/boxing-day/card.svg",
    fixedMonthDay: "12-26",
    datesByYear: { 2026: "2026-12-26", 2027: "2027-12-26", 2028: "2028-12-26" },
    defaultMessageEn:
      "May the joy of Christmas linger gently today as you share kindness, laughter, and cozy moments with loved ones. Happy Boxing Day!",
    defaultMessageHi:
      "क्रिसमस की खुशियाँ आज भी बनी रहें — अपनों के साथ प्यार, आराम और बाँटने की भावना के साथ बॉक्सिंग डे की शुभकामनाएँ!",
    keywords: ["boxing day", "uk", "canada", "australia", "december"],
    ...S.christmas,
  },
  {
    id: "canada-day",
    name: "Canada Day",
    nameHi: "कनाडा दिवस",
    aliases: ["Fête du Canada", "July 1"],
    category: "International",
    countries: ["CA"],
    region: "Canada",
    description: "Celebrate Canada's heritage, unity, and natural beauty under red-and-white skies.",
    image: "/assets/festivals/canada-day/card.svg",
    fixedMonthDay: "07-01",
    datesByYear: { 2026: "2026-07-01", 2027: "2027-07-01", 2028: "2028-07-01" },
    defaultMessageEn:
      "Celebrating the warmth, diversity, and beauty of Canada with fireworks, music, and joyful moments. Happy Canada Day!",
    defaultMessageHi:
      "कनाडा की एकता, सुंदरता और विविधता के इस उत्सव पर आपको हार्दिक शुभकामनाएँ। हैप्पी कनाडा डे!",
    keywords: ["canada", "maple", "july", "celebration"],
    ...S.roseGold,
  },
  {
    id: "ca-thanksgiving",
    name: "Thanksgiving (Canada)",
    nameHi: "थैंक्सगिविंग (कनाडा)",
    aliases: ["Canadian Thanksgiving", "Action de grâce"],
    category: "International",
    countries: ["CA"],
    region: "Canada",
    description: "Give thanks for the autumn harvest, warm family bonds, and blessings of the year.",
    image: "/assets/festivals/ca-thanksgiving/card.svg",
    datesByYear: { 2026: "2026-10-12", 2027: "2027-10-11", 2028: "2028-10-09" },
    defaultMessageEn:
      "Sending warm autumn wishes filled with gratitude, crisp golden days, and joyful family gatherings. Happy Canadian Thanksgiving!",
    defaultMessageHi:
      "शरद ऋतु की इस सुनहरी ऋतु में कृतज्ञता और परिवार के स्नेह से भरे कनाडाई थैंक्सगिविंग की हार्दिक शुभकामनाएँ!",
    keywords: ["canada", "thanksgiving", "october", "autumn", "harvest"],
    ...S.saffronGold,
  },
  {
    id: "australia-day",
    name: "Australia Day",
    nameHi: "ऑस्ट्रेलिया दिवस",
    aliases: ["January 26"],
    category: "International",
    countries: ["AU"],
    region: "Australia",
    description: "Reflect, respect, and celebrate community spirit across Australia under summer skies.",
    image: "/assets/festivals/australia-day/card.svg",
    fixedMonthDay: "01-26",
    datesByYear: { 2026: "2026-01-26", 2027: "2027-01-26", 2028: "2028-01-26" },
    defaultMessageEn:
      "Wishing you a sunny day filled with community spirit, warm gatherings, and gratitude across this beautiful land. Happy Australia Day!",
    defaultMessageHi:
      "ऑस्ट्रेलिया दिवस के अवसर पर आपको एकता, सौहार्द और अपनों के साथ खुशनुमा पलों की शुभकामनाएँ!",
    keywords: ["australia", "january", "summer", "southern cross"],
    ...S.royalBlue,
  },
  {
    id: "anzac-day",
    name: "ANZAC Day",
    nameHi: "एंज़ैक दिवस",
    aliases: ["April 25", "Remembrance"],
    category: "International",
    countries: ["AU", "NZ"],
    region: "Australia & New Zealand",
    description: "Solemnly honouring the courage, service, and sacrifice of ANZAC servicemen and women.",
    image: "/assets/festivals/anzac-day/card.svg",
    fixedMonthDay: "04-25",
    datesByYear: { 2026: "2026-04-25", 2027: "2027-04-25", 2028: "2028-04-25" },
    defaultMessageEn:
      "With quiet gratitude and deep respect, we remember the courage and sacrifice of all who served. Lest we forget.",
    defaultMessageHi:
      "उन सभी वीरों के साहस और बलिदान को सादर नमन जिन्होंने सेवा में अपना सर्वस्व अर्पित किया।",
    keywords: ["anzac", "australia", "new zealand", "poppy", "april"],
    ...S.blackGold,
  },
  {
    id: "memorial-day",
    name: "Memorial Day",
    nameHi: "मेमोरियल डे",
    aliases: ["Decoration Day"],
    category: "International",
    countries: ["US"],
    region: "United States",
    description: "Honouring the brave servicemen and women who gave their lives for the nation.",
    image: "/assets/festivals/memorial-day/card.svg",
    datesByYear: { 2026: "2026-05-25", 2027: "2027-05-31", 2028: "2028-05-29" },
    defaultMessageEn:
      "With heartfelt gratitude and solemn respect, we honour the courage and sacrifice of all who gave their lives in service. Wishing you a meaningful Memorial Day.",
    defaultMessageHi:
      "देश सेवा में अपने प्राण न्यौछावर करने वाले सभी वीरों को विनम्र श्रद्धांजलि। मेमोरियल डे पर कृतज्ञता व नमन।",
    keywords: ["memorial", "usa", "remembrance", "may"],
    ...S.royalBlue,
  },
  {
    id: "labor-day-us",
    name: "Labor Day (USA)",
    nameHi: "लेबर डे (अमेरिका)",
    aliases: ["Labor Day"],
    category: "International",
    countries: ["US"],
    region: "United States",
    description: "Celebrate dedication, hard work, and the bright end-of-summer spirit.",
    image: "/assets/festivals/labor-day-us/card.svg",
    datesByYear: { 2026: "2026-09-07", 2027: "2027-09-06", 2028: "2028-09-04" },
    defaultMessageEn:
      "Celebrating the hard work, creativity, and spirit that keep communities thriving. Enjoy a restful and joyful Labor Day weekend!",
    defaultMessageHi:
      "मेहनत और समर्पण के सम्मान में आपको आरामदायक और खुशियों भरे लेबर डे की हार्दिक शुभकामनाएँ!",
    keywords: ["labor day", "usa", "september", "work"],
    ...S.skyAmber,
  },
  {
    id: "veterans-day",
    name: "Veterans Day",
    nameHi: "वेटरन्स डे",
    aliases: ["Armistice Day"],
    category: "International",
    countries: ["US"],
    region: "United States",
    description: "Thanking every veteran for their dedicated service, courage, and sacrifice.",
    image: "/assets/festivals/veterans-day/card.svg",
    fixedMonthDay: "11-11",
    datesByYear: { 2026: "2026-11-11", 2027: "2027-11-11", 2028: "2028-11-11" },
    defaultMessageEn:
      "Today and always, thank you to every veteran for your courage, dedication, and selfless service. Wishing you a proud and peaceful Veterans Day.",
    defaultMessageHi:
      "सभी पूर्व सैनिकों के साहस, निष्ठा और निस्वार्थ सेवा के लिए दिल से धन्यवाद। वेटरन्स डे की सादर शुभकामनाएँ।",
    keywords: ["veterans", "usa", "november", "service", "honour"],
    ...S.blackGold,
  },
  {
    id: "remembrance-day",
    name: "Remembrance Day",
    nameHi: "रिमेम्ब्रेंस डे",
    aliases: ["Poppy Day", "Armistice Day"],
    category: "International",
    countries: ["GB", "CA"],
    region: "United Kingdom & Canada",
    description: "Red poppies and solemn reflection remembering all who served for peace.",
    image: "/assets/festivals/remembrance-day/card.svg",
    fixedMonthDay: "11-11",
    datesByYear: { 2026: "2026-11-11", 2027: "2027-11-11", 2028: "2028-11-11" },
    defaultMessageEn:
      "With quiet gratitude and enduring respect, we remember those who served and sacrificed so we may live in peace. Lest we forget.",
    defaultMessageHi:
      "शांति के लिए अपना योगदान और बलिदान देने वाले सभी वीरों की स्मृति में विनम्र श्रद्धांजलि।",
    keywords: ["remembrance", "poppy", "uk", "canada", "november"],
    ...S.blackGold,
  },
  {
    id: "victoria-day",
    name: "Victoria Day",
    nameHi: "विक्टोरिया डे",
    aliases: ["May Two-Four", "Fête de la Reine"],
    category: "International",
    countries: ["CA"],
    region: "Canada",
    description: "Welcome bright Canadian spring with festive fireworks and joyful long-weekend cheer.",
    image: "/assets/festivals/victoria-day/card.svg",
    datesByYear: { 2026: "2026-05-18", 2027: "2027-05-24", 2028: "2028-05-22" },
    defaultMessageEn:
      "Here's to blooming spring skies, sparkling fireworks, and joyful moments with loved ones. Happy Victoria Day!",
    defaultMessageHi:
      "वसंत की चमक और अपनों के साथ आनंदमयी पलों से भरे विक्टोरिया डे की हार्दिक शुभकामनाएँ!",
    keywords: ["victoria", "canada", "may", "spring", "fireworks"],
    ...S.goldPurple,
  },
  {
    id: "family-day-ca",
    name: "Family Day",
    nameHi: "फैमिली डे",
    aliases: ["Canadian Family Day", "Louis Riel Day"],
    category: "International",
    countries: ["CA"],
    region: "Canada (most provinces)",
    description: "Pause mid-winter to cherish laughter, cozy warmth, and time with family.",
    image: "/assets/festivals/family-day-ca/card.svg",
    datesByYear: { 2026: "2026-02-16", 2027: "2027-02-15", 2028: "2028-02-21" },
    provisional: true,
    dateNote: "3rd Monday of February in most Canadian provinces; observance names and participation vary by province.",
    defaultMessageEn:
      "Wishing you a cozy day full of warm hugs, shared stories, and sweet memories with the people you love most. Happy Family Day!",
    defaultMessageHi:
      "परिवार के स्नेह, हँसी और मीठी यादों से भरे फैमिली डे की ढेर सारी शुभकामनाएँ!",
    keywords: ["family", "canada", "february", "winter"],
    ...S.roseGold,
  },
  {
    id: "kings-birthday-au",
    name: "King's Birthday (Australia)",
    nameHi: "किंग्स बर्थडे (ऑस्ट्रेलिया)",
    aliases: ["King's Birthday", "Monarch's Birthday"],
    category: "International",
    countries: ["AU"],
    region: "Australia (most states)",
    description: "Public holiday celebrating community pride across Australia.",
    image: "/assets/festivals/kings-birthday-au/card.svg",
    datesByYear: { 2026: "2026-06-08", 2027: "2027-06-14", 2028: "2028-06-12" },
    provisional: true,
    dateNote: "2nd Monday of June in NSW/VIC/TAS/SA/ACT/NT; Western Australia & Queensland observe on different dates.",
    defaultMessageEn:
      "Wishing you a relaxing long weekend filled with joy, good company, and bright moments. Happy King's Birthday!",
    defaultMessageHi:
      "आराम, खुशियाँ और अपनों के साथ सुंदर पलों से भरे किंग्स बर्थडे अवकाश की शुभकामनाएँ!",
    keywords: ["king", "birthday", "australia", "june", "holiday"],
    ...S.royalBlue,
  },
  {
    id: "labour-day-au",
    name: "Labour Day (Australia)",
    nameHi: "लेबर डे (ऑस्ट्रेलिया)",
    aliases: ["Australian Labour Day", "Eight Hours Day"],
    category: "International",
    countries: ["AU"],
    region: "Australia (varies by state)",
    description: "Celebrating workers' achievements, community spirit, and brighter days.",
    image: "/assets/festivals/labour-day-au/card.svg",
    datesByYear: { 2026: "2026-10-05", 2027: "2027-10-04", 2028: "2028-10-02" },
    provisional: true,
    dateNote: "NSW/ACT/SA date (1st Monday of October). VIC, TAS, WA & QLD observe Labour Day on different months.",
    defaultMessageEn:
      "Honouring the hard work and dedication that build stronger communities. Enjoy a sunny and joyful Labour Day!",
    defaultMessageHi:
      "मेहनत और समुदाय के सम्मान में आपको आनंदमयी और उज्ज्वल लेबर डे की शुभकामनाएँ!",
    keywords: ["labour day", "australia", "october", "work"],
    ...S.harvestGreen,
  },
  {
    id: "waitangi-day",
    name: "Waitangi Day",
    nameHi: "वैटांगी दिवस",
    aliases: ["New Zealand National Day"],
    category: "International",
    countries: ["NZ"],
    region: "New Zealand",
    description: "Commemorating the Treaty of Waitangi and New Zealand's shared heritage.",
    image: "/assets/festivals/waitangi-day/card.svg",
    fixedMonthDay: "02-06",
    datesByYear: { 2026: "2026-02-06", 2027: "2027-02-06", 2028: "2028-02-06" },
    defaultMessageEn:
      "Wishing you a meaningful Waitangi Day filled with unity, reflection, and warm moments across Aotearoa New Zealand.",
    defaultMessageHi:
      "एकता और साझा संस्कृति के इस पर्व वैटांगी दिवस पर न्यूज़ीलैंड के सभी मित्रों को शुभकामनाएँ।",
    keywords: ["waitangi", "new zealand", "february", "aotearoa"],
    ...S.skyAmber,
  },
  {
    id: "st-patricks-day",
    name: "St. Patrick's Day",
    nameHi: "सेंट पैट्रिक डे",
    aliases: ["St Patricks Day", "Paddy's Day"],
    category: "International",
    countries: ["IE", "US", "CA", "GB", "AU"],
    region: "Ireland & Global",
    description: "Emerald green shamrocks, joyful music, friendship, and good luck wishes.",
    image: "/assets/festivals/st-patricks-day/card.svg",
    fixedMonthDay: "03-17",
    datesByYear: { 2026: "2026-03-17", 2027: "2027-03-17", 2028: "2028-03-17" },
    defaultMessageEn:
      "May good fortune smile on you, warm laughter greet you, and bright emerald cheer follow you today. Happy St. Patrick's Day!",
    defaultMessageHi:
      "यह सेंट पैट्रिक डे आपके जीवन में सौभाग्य, मुस्कान और सकारात्मक ऊर्जा लेकर आए!",
    keywords: ["ireland", "shamrock", "green", "march", "luck"],
    ...S.emeraldGold,
  },
  {
    id: "bastille-day",
    name: "Bastille Day",
    nameHi: "बैस्टिल दिवस",
    aliases: ["La Fête Nationale", "14 Juillet"],
    category: "International",
    countries: ["FR"],
    region: "France",
    description: "France's National Day celebrated with tricolor skies, music, and joy.",
    image: "/assets/festivals/bastille-day/card.svg",
    fixedMonthDay: "07-14",
    datesByYear: { 2026: "2026-07-14", 2027: "2027-07-14", 2028: "2028-07-14" },
    defaultMessageEn:
      "Celebrating freedom, joy, and timeless spirit under sparkling July skies. Wishing you a wonderful Bastille Day!",
    defaultMessageHi:
      "फ़्रांस के राष्ट्रीय दिवस बैस्टिल डे की चमकती आतिशबाज़ी और ढेर सारी शुभकामनाएँ!",
    keywords: ["france", "paris", "july", "national day"],
    ...S.royalBlue,
  },
  {
    id: "german-unity-day",
    name: "German Unity Day",
    nameHi: "जर्मन एकता दिवस",
    aliases: ["Tag der Deutschen Einheit"],
    category: "International",
    countries: ["DE"],
    region: "Germany",
    description: "Commemorating unity, friendship, and shared peace across Germany.",
    image: "/assets/festivals/german-unity-day/card.svg",
    fixedMonthDay: "10-03",
    datesByYear: { 2026: "2026-10-03", 2027: "2027-10-03", 2028: "2028-10-03" },
    defaultMessageEn:
      "Wishing you peaceful celebrations, lasting unity, and warm moments with loved ones on German Unity Day.",
    defaultMessageHi:
      "एकता, शांति और आपसी सद्भाव के इस पावन अवसर पर जर्मन एकता दिवस की शुभकामनाएँ।",
    keywords: ["germany", "unity", "october", "berlin"],
    ...S.amberGold,
  },
  {
    id: "lunar-new-year",
    name: "Lunar New Year",
    nameHi: "चंद्र नव वर्ष",
    aliases: ["Chinese New Year", "Spring Festival", "Tet", "Seollal"],
    category: "International",
    countries: ["CN", "SG", "MY", "HK", "TW", "KR", "VN"],
    region: "East & Southeast Asia",
    description: "Glowing red lanterns welcoming prosperity, good health, and fresh beginnings.",
    image: "/assets/festivals/lunar-new-year/card.svg",
    datesByYear: { 2026: "2026-02-17", 2027: "2027-02-06", 2028: "2028-01-26" },
    provisional: true,
    dateNote: "Lunisolar calendar date — exact local observance may vary slightly by region.",
    defaultMessageEn:
      "May glowing lanterns light your year with harmony, bright health, endless joy, and abundant prosperity. Happy Lunar New Year!",
    defaultMessageHi:
      "लाल लालटेन की रोशनी आपके आने वाले साल को सुख, स्वास्थ्य, शांति और समृद्धि से भर दे। शुभ चंद्र नव वर्ष!",
    keywords: ["lunar", "chinese new year", "lantern", "spring festival", "tet"],
    ...S.saffronGold,
  },
  {
    id: "dia-de-los-muertos",
    name: "Día de los Muertos",
    nameHi: "दिया दे लॉस मुएर्तोस",
    aliases: ["Day of the Dead"],
    category: "International",
    countries: ["MX"],
    region: "Mexico",
    description: "Vibrant marigold blossoms and heartfelt remembrance celebrating loved ones.",
    image: "/assets/festivals/dia-de-los-muertos/card.svg",
    fixedMonthDay: "11-02",
    datesByYear: { 2026: "2026-11-02", 2027: "2027-11-02", 2028: "2028-11-02" },
    defaultMessageEn:
      "With glowing marigolds and loving memories, may we honour those we cherish forever. Warm wishes on Día de los Muertos.",
    defaultMessageHi:
      "चमकते गेंदे के फूलों और मीठी यादों के साथ अपनों को प्रेमपूर्वक याद करने का पावन दिन।",
    keywords: ["mexico", "marigold", "november", "day of the dead"],
    ...S.plumPink,
  },
  {
    id: "uae-national-day",
    name: "UAE National Day",
    nameHi: "यूएई राष्ट्रीय दिवस",
    aliases: ["Eid Al Etihad", "Union Day"],
    category: "International",
    countries: ["AE"],
    region: "United Arab Emirates",
    description: "Celebrating unity, ambition, heritage, and festive skyline fireworks.",
    image: "/assets/festivals/uae-national-day/card.svg",
    fixedMonthDay: "12-02",
    datesByYear: { 2026: "2026-12-02", 2027: "2027-12-02", 2028: "2028-12-02" },
    defaultMessageEn:
      "Wishing peace, progress, unity, and joyful celebrations across the Emirates. Happy UAE National Day!",
    defaultMessageHi:
      "एकता, प्रगति और खुशियों से भरे यूएई राष्ट्रीय दिवस की हार्दिक शुभकामनाएँ!",
    keywords: ["uae", "dubai", "december", "emirates", "union day"],
    ...S.emeraldGold,
  },
  {
    id: "singapore-national-day",
    name: "Singapore National Day",
    nameHi: "सिंगापुर राष्ट्रीय दिवस",
    aliases: ["National Day SG"],
    category: "International",
    countries: ["SG"],
    region: "Singapore",
    description: "Celebrating unity, resilience, and sparkling harbour fireworks in Singapore.",
    image: "/assets/festivals/singapore-national-day/card.svg",
    fixedMonthDay: "08-09",
    datesByYear: { 2026: "2026-08-09", 2027: "2027-08-09", 2028: "2028-08-09" },
    defaultMessageEn:
      "Here's to unity, warmth, and bright horizons for every home in Singapore. Happy National Day!",
    defaultMessageHi:
      "सिंगापुर के सभी मित्रों को एकता, समृद्धि और चमकती आतिशबाज़ी से भरे राष्ट्रीय दिवस की शुभकामनाएँ!",
    keywords: ["singapore", "august", "national day", "fireworks"],
    ...S.roseGold,
  },
  {
    id: "south-africa-heritage-day",
    name: "Heritage Day",
    nameHi: "हेरिटेज डे (दक्षिण अफ्रीका)",
    aliases: ["South Africa Heritage Day"],
    category: "International",
    countries: ["ZA"],
    region: "South Africa",
    description: "Honouring South Africa's vibrant cultural tapestry, music, and togetherness.",
    image: "/assets/festivals/south-africa-heritage-day/card.svg",
    fixedMonthDay: "09-24",
    datesByYear: { 2026: "2026-09-24", 2027: "2027-09-24", 2028: "2028-09-24" },
    defaultMessageEn:
      "Celebrating the rich cultures, stories, and joyful unity of South Africa. Wishing you a proud and Happy Heritage Day!",
    defaultMessageHi:
      "दक्षिण अफ्रीका की समृद्ध संस्कृति और एकता के इस पर्व हेरिटेज डे की हार्दिक शुभकामनाएँ!",
    keywords: ["south africa", "heritage", "september", "rainbow nation"],
    ...S.harvestGreen,
  },
  {
    id: "childrens-day-jp",
    name: "Children's Day (Japan)",
    nameHi: "बाल दिवस (जापान)",
    aliases: ["Kodomo no Hi"],
    category: "International",
    countries: ["JP"],
    region: "Japan",
    description: "Soaring koinobori streamers wishing happiness, strength, and health to children.",
    image: "/assets/festivals/childrens-day-jp/card.svg",
    fixedMonthDay: "05-05",
    datesByYear: { 2026: "2026-05-05", 2027: "2027-05-05", 2028: "2028-05-05" },
    defaultMessageEn:
      "May every child grow healthy, happy, and courageous under bright May skies. Happy Kodomo no Hi — Children's Day!",
    defaultMessageHi:
      "हर बच्चे के उत्तम स्वास्थ्य, साहस और उज्ज्वल भविष्य की कामना के साथ जापान के बाल दिवस की शुभकामनाएँ!",
    keywords: ["japan", "kodomo", "children", "may", "koinobori"],
    ...S.skyAmber,
  },
];

// Global / internationally celebrated festivals present in the existing calendar
const GLOBAL_FESTIVAL_IDS = new Set([
  "new-year",
  "christmas",
  "good-friday",
  "easter",
  "eid-al-fitr",
  "eid-al-adha",
  "muharram",
  "milad-un-nabi",
  "valentines-day",
  "mothers-day",
  "fathers-day",
  "friendship-day",
  "birthday",
  "anniversary",
]);

export function getFestivalCountries(festival) {
  if (!festival) return ["IN"];
  if (Array.isArray(festival.countries) && festival.countries.length > 0) {
    return festival.countries;
  }
  if (GLOBAL_FESTIVAL_IDS.has(festival.id)) {
    return ["GLOBAL"];
  }
  return ["IN"];
}

export function festivalAppliesToCountry(festival, countryCode = "IN") {
  return isFestivalConfiguredForCountry(festival, countryCode);
}

// ---- Country-Aware & Asia/Kolkata Timezone Date Utilities ----
// Cache Intl.DateTimeFormat instances to avoid recreating them ~70+ times per render.
const _dateIsoFormatters = new Map();
const _longDateFormatters = new Map();
const _startOfDayFormatters = new Map();

function getDateIsoFormatter(timeZone) {
  const tz = timeZone || "Asia/Kolkata";
  let fmt = _dateIsoFormatters.get(tz);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat("en-CA", {
      timeZone: tz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    _dateIsoFormatters.set(tz, fmt);
  }
  return fmt;
}

function getLongDateFormatter(locale, timeZone) {
  const loc = locale || "en-IN";
  const tz = timeZone || "Asia/Kolkata";
  const key = `${loc}|${tz}`;
  let fmt = _longDateFormatters.get(key);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat(loc, {
      timeZone: tz,
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    _longDateFormatters.set(key, fmt);
  }
  return fmt;
}

function getStartOfDayFormatter(timeZone) {
  const tz = timeZone || "UTC";
  let fmt = _startOfDayFormatters.get(tz);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    _startOfDayFormatters.set(tz, fmt);
  }
  return fmt;
}

export function getTodayInTimezone(referenceDate = new Date(), timeZone = "Asia/Kolkata") {
  try {
    return getDateIsoFormatter(timeZone).format(referenceDate); // Returns YYYY-MM-DD
  } catch {
    return getTodayInIndia(referenceDate);
  }
}

export function getTodayInIndia(referenceDate = new Date()) {
  return getDateIsoFormatter("Asia/Kolkata").format(referenceDate); // Returns YYYY-MM-DD
}

function diffDaysISO(fromISO, toISO) {
  const from = Date.parse(`${fromISO}T00:00:00Z`);
  const to = Date.parse(`${toISO}T00:00:00Z`);
  return Math.round((to - from) / 86400000);
}

export function formatIndianDate(isoDate) {
  if (!isoDate) return "Date to be announced";
  try {
    const d = new Date(`${isoDate}T00:00:00+05:30`);
    return getLongDateFormatter("en-IN", "Asia/Kolkata").format(d);
  } catch {
    return isoDate;
  }
}

export function formatFestivalDate(isoDate, locale = "en-IN", timeZone = "Asia/Kolkata") {
  if (!isoDate) return "Date to be announced";
  try {
    const d = new Date(`${isoDate}T12:00:00Z`);
    return getLongDateFormatter(locale, timeZone).format(d);
  } catch {
    return formatIndianDate(isoDate);
  }
}

export function getCountdownLabel(daysUntil, isAnytime = false) {
  if (isAnytime) return "Any Day";
  if (daysUntil === null || daysUntil === undefined) return "TBA";
  if (daysUntil === 0) return "Today";
  if (daysUntil === 1) return "Tomorrow";
  if (daysUntil > 1) return `In ${daysUntil} days`;
  return "Passed";
}

// Convert local YYYY-MM-DD 00:00:00 in an IANA timezone to exact UTC Date (handles DST)
export function getStartOfDayUtc(isoDate, timeZone = "UTC") {
  const [y, m, d] = isoDate.split("-").map(Number);
  const utcGuess = Date.UTC(y, m - 1, d, 0, 0, 0);
  try {
    const parts = getStartOfDayFormatter(timeZone).formatToParts(new Date(utcGuess));
    const map = {};
    for (const p of parts) {
      map[p.type] = p.value;
    }
    const hour = map.hour === "24" ? 0 : Number(map.hour);
    const asUtc = Date.UTC(
      Number(map.year),
      Number(map.month) - 1,
      Number(map.day),
      hour,
      Number(map.minute),
      Number(map.second)
    );
    return new Date(utcGuess - (asUtc - utcGuess));
  } catch {
    return new Date(utcGuess);
  }
}

export function getNextOccurrence(
  festival,
  referenceDate = new Date(),
  timeZone = "Asia/Kolkata"
) {
  const todayISO = getTodayInTimezone(referenceDate, timeZone);
  const currentYear = Number(todayISO.slice(0, 4));

  if (festival.isAnytime) {
    return {
      date: null,
      daysUntil: null,
      isToday: false,
      isUpcoming: false,
      isProvisional: false,
      displayDate: "Celebrate any day",
      countdown: "Any Day",
      note: "",
    };
  }

  // Collect candidate dates from year-specific calendar map
  const candidates = Object.values(festival.datesByYear || {})
    .filter((d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d))
    .sort();

  // Add fixed Gregorian annual occurrences (this year & next year)
  if (festival.fixedMonthDay) {
    candidates.push(`${currentYear}-${festival.fixedMonthDay}`);
    candidates.push(`${currentYear + 1}-${festival.fixedMonthDay}`);
    candidates.sort();
  }

  const nextDate = candidates.find((d) => d >= todayISO) || null;
  if (!nextDate) {
    return {
      date: null,
      daysUntil: null,
      isToday: false,
      isUpcoming: false,
      isProvisional: Boolean(festival.provisional),
      displayDate: "Date to be announced",
      countdown: "TBA",
      note: festival.dateNote || "Future year date pending calendar update.",
    };
  }

  const daysUntil = diffDaysISO(todayISO, nextDate);
  const targetTimestampUtc = getStartOfDayUtc(nextDate, timeZone).toISOString();
  return {
    date: nextDate,
    daysUntil,
    isToday: daysUntil === 0,
    isUpcoming: daysUntil >= 0,
    isProvisional: Boolean(festival.provisional),
    displayDate: formatFestivalDate(nextDate, "en-IN", timeZone),
    countdown: getCountdownLabel(daysUntil),
    note: festival.dateNote || "",
    timeZone,
    targetTimestampUtc,
  };
}

export function getAllEventsSorted(referenceDate = new Date(), countryCode = "IN") {
  const tz = getCountryCalendarTimezone(countryCode);
  return FESTIVAL_CALENDAR.map((festival) => ({
    ...festival,
    occurrence: getNextOccurrence(festival, referenceDate, tz),
  })).sort((a, b) => {
    const aHas = a.occurrence.date !== null;
    const bHas = b.occurrence.date !== null;
    if (aHas && bHas) return a.occurrence.date.localeCompare(b.occurrence.date);
    if (aHas) return -1;
    if (bHas) return 1;
    return a.name.localeCompare(b.name);
  });
}

// Automatically returns the next upcoming festival (prefers Today, then nearest future date)
// Filtered to countryCode and evaluated in that country's timezone.
export function getNextUpcomingFestival(referenceDate = new Date(), countryCode = "IN") {
  const allSorted = getAllEventsSorted(referenceDate, countryCode);
  const countryUpcoming = allSorted.filter(
    (e) =>
      festivalAppliesToCountry(e, countryCode) &&
      e.occurrence.isUpcoming &&
      e.occurrence.date !== null
  );
  if (countryUpcoming.length > 0) return countryUpcoming[0];
  const anyUpcoming = allSorted.filter(
    (e) => e.occurrence.isUpcoming && e.occurrence.date !== null
  );
  return anyUpcoming[0] || allSorted[0];
}

export function filterEventsByCountry(events, countryCode = "IN", includeAll = false) {
  if (includeAll || !countryCode) return events;
  const matched = events.filter((item) => festivalAppliesToCountry(item, countryCode));
  return matched.length > 0 ? matched : events;
}

// Search by festival name, regional name, aliases, category, region, or keywords + category filter
export function searchAndFilterEvents(events, query = "", category = "All Events") {
  const normalizedQuery = query.trim().toLowerCase();

  return events.filter((item) => {
    const matchesCategory =
      category === "All Events" || item.category === category;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    const haystack = [
      item.name,
      item.nameHi,
      item.category,
      item.region,
      item.description,
      ...(item.aliases || []),
      ...(item.keywords || []),
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

export function findFestival(idOrName) {
  if (!idOrName) return FESTIVAL_CALENDAR.find((f) => f.id === "diwali") || FESTIVAL_CALENDAR[0];
  const raw = String(idOrName).trim().toLowerCase();
  const match = FESTIVAL_CALENDAR.find(
    (f) =>
      f.id.toLowerCase() === raw ||
      f.name.toLowerCase() === raw ||
      (f.aliases || []).some((a) => a.toLowerCase() === raw)
  );
  return match || FESTIVAL_CALENDAR.find((f) => f.id === "diwali") || FESTIVAL_CALENDAR[0];
}
