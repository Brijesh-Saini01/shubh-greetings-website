// Centralized Festival-Specific Greeting Messages Configuration
// Organized strictly by: festivalId -> { English, Hindi }
// Every one of the 69 festivals has a unique, warm, culturally authentic message
// with relevant emojis and natural Hindi phrasing (not word-for-word translation).
import { findFestival } from "./festivalCalendar";

export const FESTIVAL_MESSAGES = {
  // ==================== NATIONAL & CULTURAL ====================
  "new-year": {
    English:
      "🥂 May this brand-new year open doors to exciting dreams, good health, and joyful beginnings. Leave yesterday's worries behind and step into every morning with courage and gratitude. 🎉✨ Happy New Year! 🌟",
    Hindi:
      "🎊 नया साल आपके जीवन में नई उमंग, बेहतरीन सेहत और अनगिनत खुशियों की नई सुबह लेकर आए! हर दिन नई उम्मीदों, सफलता और अपनों के प्यार से महकता रहे। ✨🥂 नव वर्ष की हार्दिक शुभकामनाएँ! 🌟",
  },
  "republic-day": {
    English:
      "🇮🇳 Celebrating the spirit of unity, freedom, and the proud Constitution that binds us together. May our tricolor always fly high with peace, progress, and harmony in every heart. 🕊️🧡🤍💚 Happy Republic Day!",
    Hindi:
      "🇮🇳 आइए, आज अपने संविधान, लोकतंत्र और अटूट एकता के गौरव का सम्मान करें। हमारा तिरंगा यूं ही शान से लहराता रहे और हर दिल में देशप्रेम व भाईचारे की लौ जलती रहे। 🕊️ गणतंत्र दिवस की हार्दिक शुभकामनाएँ! 🧡🤍💚",
  },
  "independence-day": {
    English:
      "🇮🇳 Honoring the courage and sacrifices that gave us the gift of freedom. May India continue to shine brighter with unity, strength, and endless promise for every generation. 🫡✨ Happy Independence Day!",
    Hindi:
      "🇮🇳 उन अमर वीर सपूतों को नमन, जिनके बलिदान से हमें आज़ादी की सुनहरी हवा मिली। देश में अमन, तरक्की और एकता की नई मिसाल कायम होती रहे। 🕊️✨ स्वतंत्रता दिवस की हार्दिक शुभकामनाएँ! 🧡🤍💚",
  },
  "gandhi-jayanti": {
    English:
      "🕊️ Remembering Bapu's timeless message of truth, kindness, and non-violence. May his ideals inspire us to choose compassion, harmony, and courage in our everyday lives. 🙏🇮🇳 Warm wishes on Gandhi Jayanti!",
    Hindi:
      "🕊️ सत्य, अहिंसा और करुणा के पुजारी राष्ट्रपिता महात्मा गांधी जी को सादर नमन। उनके विचार हमें हर कदम पर नेकी, सद्भाव और शांति की राह दिखाते रहें। 🙏🇮🇳 गांधी जयंती की शुभकामनाएँ!",
  },
  "childrens-day": {
    English:
      "🎈 Celebrating pure laughter, boundless curiosity, and the magic of childhood! May every child grow up surrounded by love, safety, big dreams, and bright possibilities. 🌈🧸 Happy Children's Day!",
    Hindi:
      "🎈 मासूम मुस्कान, नन्हे सपनों और बेफिक्र हंसी के नाम यह प्यारा दिन! हर बच्चे का जीवन प्यार, संस्कार, अच्छी शिक्षा और सुनहरे अवसरों से रोशन रहे। 🌈🧸 बाल दिवस की ढेर सारी शुभकामनाएँ!",
  },

  // ==================== HINDU FESTIVALS ====================
  lohri: {
    English:
      "🔥 Gather around the warm bonfire with hearts full of gratitude, sweetness, and joyful beats of the dhol! May Lohri burn away all sorrows and bless your home with abundance and cheer. 🥜🌾 Happy Lohri!",
    Hindi:
      "🔥 ढोल की थाप, मूंगफली-रेवड़ी की मिठास और लोहड़ी की गर्माहट आपके घर में सुख-समृद्धि और खुशहाली भर दे। यह पावन पर्व हर दुःख जलाकर जीवन में नई रोशनी लाए। 🥜✨ लोहड़ी की लख-लख बधाइयाँ!",
  },
  "makar-sankranti": {
    English:
      "🌞 May this beautiful festival bring new hopes, brighter days, and endless happiness into your life! May your dreams soar as high as the kites in the sky. Wishing you and your family love, peace, and prosperity. 🪁❤️",
    Hindi:
      "🌞 उत्तरायण की सुनहरी धूप आपके जीवन में नई आशाएँ, तरक्की और अटूट खुशियाँ लेकर आए! तिल-गुड़ जैसी मिठास आपके रिश्तों में बनी रहे और आपके सपने पतंगों की तरह आसमान छुएँ। 🪁❤️ मकर संक्रांति की हार्दिक शुभकामनाएँ!",
  },
  pongal: {
    English:
      "🌾 Offering heartfelt gratitude to the Sun, nature, and bountiful harvests! May your pot overflow with sweetness, good health, family warmth, and prosperous mornings ahead. 🍯☀️ Happy Pongal!",
    Hindi:
      "🌾 सूर्य देव और प्रकृति के प्रति आभार का यह पावन पर्व आपके आंगन को धान, मिठास और खुशहाली से भर दे। आपके परिवार पर सदा सुख, शांति और समृद्धि की कृपा बनी रहे। 🍯☀️ पोंगल की हार्दिक शुभकामनाएँ!",
  },
  "basant-panchami": {
    English:
      "🌼 As spring paints the world in golden yellow, may Maa Saraswati bless your path with wisdom, creativity, clarity, and gentle peace. Let new ideas bloom beautifully in your life. 🎵📚 Happy Basant Panchami!",
    Hindi:
      "🌼 पीले फूलों और बसंती बयार के साथ माँ सरस्वती आपके जीवन में विद्या, बुद्धि, कला और सकारात्मकता का उजाला भर दें। आपका हर नया कदम कामयाबी की सुगंध बिखेरे। 🎵📚 बसंत पंचमी की हार्दिक शुभकामनाएँ!",
  },
  "maha-shivaratri": {
    English:
      "🕉️ On this sacred night of devotion, may Lord Shiva calm your mind, strengthen your spirit, and protect your loved ones with boundless grace and serenity. 🔱🌙 Har Har Mahadev! Happy Maha Shivratri!",
    Hindi:
      "🕉️ महादेव की पावन कृपा से आपके मन को असीम शांति, जीवन को नई शक्ति और हर कार्य को सफलता मिले। भोलेनाथ का आशीर्वाद सदा आपके परिवार पर बना रहे। 🔱🌙 हर हर महादेव! महाशिवरात्रि की हार्दिक शुभकामनाएँ!",
  },
  "holika-dahan": {
    English:
      "🔥 May the sacred flames of Holika Dahan gently burn away negativity, worries, and past burdens, paving the way for positivity, renewed hope, and warm friendships. 🙏✨ Happy Holika Dahan!",
    Hindi:
      "🔥 होलिका दहन की पवित्र अग्नि आपके जीवन की सारी नकारात्मकता, चिंताएँ और बाधाएँ दूर कर दे। नई सुबह आपके और आपके अपनों के लिए सुख, शांति और सद्भाव लेकर आए। 🙏✨ होलिका दहन की शुभकामनाएँ!",
  },
  holi: {
    English:
      "🌈 May your life be filled with the beautiful colours of happiness, love, friendship, and success. Forget all worries and celebrate every moment with a smile. 🎨❤️ Happy Holi!",
    Hindi:
      "🌈 गुलाल के सुनहरे रंग, अपनों का प्यार और ढेर सारी मस्ती आपकी ज़िंदगी को खुशियों के इंद्रधनुष से सजा दें। हर गिला-शिकवा भुलाकर मुस्कुराइए और खुलकर मनाइए! 🎨❤️ होली की हार्दिक शुभकामनाएँ!",
  },
  "chaitra-navratri": {
    English:
      "🌺 Welcoming the sacred spring with devotion and hope! May Maa Durga fill these nine auspicious days with courage, radiant health, divine protection, and joyful new beginnings. 🙏✨ Happy Chaitra Navratri!",
    Hindi:
      "🌺 शक्ति और आस्था के इस पावन शुभारंभ पर माँ दुर्गा आपके घर में सुख, शांति, उत्तम स्वास्थ्य और अटूट ऊर्जा का संचार करें। आपका नया संवत्सर मंगलमय हो। 🙏✨ चैत्र नवरात्रि की हार्दिक शुभकामनाएँ!",
  },
  "gudi-padwa": {
    English:
      "🚩 Raising the festive Gudi to welcome a glorious new year filled with health, sweetness, noble thoughts, and grand achievements. May fortune smile upon your home every day! 🌸🍯 Happy Gudi Padwa!",
    Hindi:
      "🚩 मंगलमयी गुड़ी के साथ यह नया वर्ष आपके जीवन में यश, उत्तम स्वास्थ्य, मीठे रिश्तों और ढेर सारी कामयाबियाँ लेकर आए। घर-आंगन सदा समृद्धि से सजा रहे। 🌸🍯 गुड़ी पड़वा की हार्दिक शुभकामनाएँ!",
  },
  ugadi: {
    English:
      "🌿 Like the rich flavours of Ugadi Pachadi, may every chapter of your new year bring growth, resilience, sweet surprises, and heartfelt moments with loved ones. 🥭🌼 Happy Ugadi!",
    Hindi:
      "🌿 उगादी के हर स्वाद की तरह यह नया साल आपके जीवन में नई ऊर्जा, सौभाग्य, मीठे अनुभव और अपनों के साथ की अनमोल खुशियाँ लेकर आए। 🥭🌼 उगादी की हार्दिक शुभकामनाएँ!",
  },
  "cheti-chand": {
    English:
      "🙏 May Lord Jhulelal shower endless blessings of peace, unity, prosperity, and joyful abundance on you and your loved ones. Wishing you a bright and fortunate year ahead! ✨🌊 Happy Cheti Chand!",
    Hindi:
      "🙏 भगवान झूलेलाल जी की असीम कृपा से आपका घर सुख-शांति, आपसी प्रेम और समृद्धि से सदा भरा रहे। आने वाला वर्ष आपके लिए शुभ और मंगलमय हो। ✨🌊 चेटी चंड की हार्दिक शुभकामनाएँ!",
  },
  "ram-navami": {
    English:
      "🏹 Celebrating the grace, righteousness, and compassion of Prabhu Shri Ram. May your life always walk the noble path of truth, peace, family love, and unwavering strength. 🙏🌸 Happy Ram Navami!",
    Hindi:
      "🏹 मर्यादा पुरुषोत्तम प्रभु श्री राम के आदर्श, करुणा और शक्ति आपके जीवन को सद्मार्ग पर आगे बढ़ाते रहें। आपके घर में सदा शांति, प्रेम और आनंद का वास रहे। 🙏🌸 जय श्री राम! राम नवमी की हार्दिक शुभकामनाएँ!",
  },
  "hanuman-jayanti": {
    English:
      "🚩 May Sankatmochan Hanuman fill your heart with fearless courage, steady devotion, and unstoppable strength to overcome every hurdle with grace and humility. 🙏🧡 Happy Hanuman Jayanti!",
    Hindi:
      "🚩 संकटमोचन हनुमान जी आपकी हर मुश्किल आसान करें और जीवन में अटूट साहस, सद्बुद्धि, उत्तम स्वास्थ्य और सच्ची भक्ति का आशीर्वाद दें। 🙏🧡 जय बजरंगबली! हनुमान जयंती की हार्दिक शुभकामनाएँ!",
  },
  "akshaya-tritiya": {
    English:
      "🪙 May the blessings of this golden day bring unending prosperity, good fortune, lasting happiness, and auspicious growth to every dream you nurture. ✨🌼 Happy Akshaya Tritiya!",
    Hindi:
      "🪙 इस शुभ और अक्षय तिथि पर आपके घर में कभी न घटने वाली सुख-समृद्धि, सौभाग्य और शांति का आगमन हो। आपका हर नेक प्रयास सफलता में बदल जाए। ✨🌼 अक्षय तृतीया की हार्दिक शुभकामनाएँ!",
  },
  "ganga-dussehra": {
    English:
      "🌊 May the sacred blessings of Maa Ganga wash away worries and refresh your soul with purity, serene peace, kindness, and lifelong good fortune. 🙏🪔 Happy Ganga Dussehra!",
    Hindi:
      "🌊 मोक्षदायिनी माँ गंगा की पावन कृपा से आपका मन निर्मल, जीवन पवित्र और परिवार सदा शांत व सुखी रहे। हर दिन नई सकारात्मक ऊर्जा के साथ बीते। 🙏🪔 गंगा दशहरा की हार्दिक शुभकामनाएँ!",
  },
  "rath-yatra": {
    English:
      "🎡 May Lord Jagannath pull away every sorrow from your path and steer your life's chariot toward wisdom, compassion, harmony, and joyous milestones! 🙏🌺 Happy Rath Yatra!",
    Hindi:
      "🎡 महाप्रभु जगन्नाथ, बलभद्र और देवी सुभद्रा की कृपा से आपके जीवन का रथ सदा सुख, शांति, भक्ति और सफलता के मार्ग पर आगे बढ़ता रहे। 🙏🌺 जय जगन्नाथ! रथ यात्रा की हार्दिक शुभकामनाएँ!",
  },
  "guru-purnima": {
    English:
      "🙏 Bowing in heartfelt gratitude to every teacher, mentor, and guide whose wisdom lights our journey. May you always be blessed with clarity, grace, and lifelong learning. 🌕✨ Happy Guru Purnima!",
    Hindi:
      "🙏 उन सभी गुरुओं और मार्गदर्शकों को कोटि-कोटि नमन, जिन्होंने अपने ज्ञान के दीप से हमारा जीवन रोशन किया। आपका मार्ग सदा विवेक, विनम्रता और प्रकाश से जगमगाता रहे। 🌕✨ गुरु पूर्णिमा की हार्दिक शुभकामनाएँ!",
  },
  "nag-panchami": {
    English:
      "🐍 Honoring nature's sacred balance on this auspicious day. May your home be shielded from negativity and blessed with steady health, serenity, and prosperity. 🙏🌿 Happy Nag Panchami!",
    Hindi:
      "🐍 प्रकृति और आस्था के इस पावन पर्व पर आपके परिवार को सर्वदा सुरक्षा, उत्तम स्वास्थ्य, सुख-शांति और समृद्धि का आशीर्वाद प्राप्त हो। 🙏🌿 नाग पंचमी की हार्दिक शुभकामनाएँ!",
  },
  "raksha-bandhan": {
    English:
      "❤️ May the beautiful bond of love, care, and protection between siblings grow stronger with every passing year. Wishing you endless smiles and unforgettable memories. 🥰 Happy Raksha Bandhan!",
    Hindi:
      "🧵 बचपन की मीठी नोक-झोंक, अनगिनत यादों और बिना शर्त प्यार का यह पवित्र धागा समय के साथ और भी मजबूत होता रहे। हर कदम पर साथ और मुस्कुराहट बनी रहे! 🥰❤️ रक्षाबंधन की हार्दिक शुभकामनाएँ!",
  },
  janmashtami: {
    English:
      "🦚 May the melodious flute of Lord Krishna fill your heart with timeless love, playful joy, wise choices, and peaceful blessings. Wishing your family a blissful celebration! 🪈✨ Happy Janmashtami!",
    Hindi:
      "🦚 नंदलाला की बांसुरी की मधुर तान आपके घर में प्रेम, आनंद, शांति और सद्बुद्धि की वर्षा करे। कान्हा का माखन-सा मीठा आशीर्वाद सदा आपके संग रहे। 🪈✨ जय श्री कृष्ण! जन्माष्टमी की हार्दिक शुभकामनाएँ!",
  },
  "hartalika-teej": {
    English:
      "🌿 Celebrating unwavering devotion, grace, and heartfelt togetherness! May Maa Parvati and Lord Shiva bless your bond with endless warmth, joy, and lifelong harmony. 💚🌺 Happy Hartalika Teej!",
    Hindi:
      "🌿 शिव-पार्वती की पावन कृपा से आपके जीवन में अखंड स्नेह, अटूट विश्वास, उत्तम स्वास्थ्य और हरियाली-सी खुशियाँ सदा बनी रहें। 💚🌺 हरतालिका तीज की हार्दिक शुभकामनाएँ!",
  },
  "ganesh-chaturthi": {
    English:
      "🐘 Welcoming Bappa with open hearts and joyful chants! May Lord Ganesha remove every obstacle, spark wise beginnings, and shower sweet modak-sized happiness on your home. 🌺🙏 Happy Ganesh Chaturthi!",
    Hindi:
      "🐘 विघ्नहर्ता बप्पा के आगमन से आपके जीवन की हर बाधा दूर हो जाए और घर में बुद्धि, समृद्धि, शुभता व खुशियों की बहार आए। गणपति बप्पा मोरया! 🌺🙏 गणेश चतुर्थी की हार्दिक शुभकामनाएँ!",
  },
  onam: {
    English:
      "🌼 From vibrant Pookalam petals to the joyful warmth of the Sadya feast, may Onam bring unity, good health, abundant harvests, and bright memories to your home. 🚣✨ Happy Onam!",
    Hindi:
      "🌼 फूलों की रंगोली, स्वाद भरे भोज और आपसी मेलजोल का यह प्यारा पर्व आपके घर में खुशहाली, उत्तम स्वास्थ्य और सुख-समृद्धि के अनगिनत रंग भर दे। 🚣✨ ओणम की हार्दिक शुभकामनाएँ!",
  },
  navratri: {
    English:
      "💃 Nine dazzling nights of devotion, rhythm, and unstoppable feminine strength! May Maa Durga bless you with radiant energy, triumph over challenges, and vibrant joy. 🔱🌺 Happy Navratri!",
    Hindi:
      "💃 भक्ति, डांडिया की मधुर ताल और दिव्य ऊर्जा से भरी इन नौ पावन रातों में माँ दुर्गा आपके जीवन को शक्ति, साहस, सुख और अपार सफलता से भर दें। 🔱🌺 शुभ नवरात्रि की हार्दिक शुभकामनाएँ!",
  },
  "durga-puja": {
    English:
      "🌺 Amidst rhythmic dhak beats and glowing pandals, may Maa Durga fill your heart with fierce courage, gentle compassion, warm reunions, and triumphant happiness. 🙏🥁 Shubho Durga Puja!",
    Hindi:
      "🌺 ढाक की गूंज और उत्सव की रौनक के बीच माँ दुर्गा आपके परिवार पर अपनी असीम कृपा बनाए रखें। आपके घर में प्रेम, शांति, विजय और अनंत खुशियाँ बरसें। 🙏🥁 शुभ दुर्गा पूजा!",
  },
  dussehra: {
    English:
      "🏹 May the timeless victory of light over darkness inspire you to chase worthy goals with honesty, bravery, and kindness. Wishing you triumph and peace in every endeavour! ✨🔥 Happy Dussehra!",
    Hindi:
      "🏹 बुराई पर अच्छाई और असत्य पर सत्य की इस महान जीत का पर्व आपके जीवन में नया आत्मविश्वास, साहस, सम्मान और हर क्षेत्र में शानदार सफलता लेकर आए। ✨🔥 दशहरा और विजयदशमी की हार्दिक शुभकामनाएँ!",
  },
  "karwa-chauth": {
    English:
      "🌙 Beneath the silver glow of the moon, may your bond of love, trust, and lifelong companionship grow deeper, sweeter, and endlessly blessed. Wishing you a serene and joyful evening! ❤️✨ Happy Karwa Chauth!",
    Hindi:
      "🌙 चांद की शीतल चांदनी की तरह आपके रिश्ते में सदा प्यार, विश्वास, सम्मान और मिठास बनी रहे। यह पावन व्रत आपके जीवन को सुख-सौभाग्य से सजा दे। ❤️✨ करवा चौथ की हार्दिक शुभकामनाएँ!",
  },
  dhanteras: {
    English:
      "🪙 On this sparkling eve of Diwali, may Maa Lakshmi and Lord Dhanvantari bless your home with glowing health, wise prosperity, calm hearts, and lasting abundance. 🪔✨ Happy Dhanteras!",
    Hindi:
      "🪙 धन और आरोग्य के इस शुभ पर्व पर माँ लक्ष्मी व भगवान धन्वंतरि आपके घर में उत्तम स्वास्थ्य, सुख, शांति और दिन-दूनी रात-चौगुनी समृद्धि का वास करें। 🪔✨ धनतेरस की हार्दिक शुभकामनाएँ!",
  },
  "choti-diwali": {
    English:
      "✨ As gentle diyas begin to twinkle across the courtyard, may Naraka Chaturdashi clear away every shadow and welcome bright smiles, harmony, and festive magic into your home! 🪔💛 Happy Choti Diwali!",
    Hindi:
      "✨ दिवाली से पहले जगमगाती इस सुंदर शाम में जीवन के हर अंधेरे का अंत हो और घर-आंगन खुशियों, उमंग व अपनों के प्यार की रोशनी से खिल उठे। 🪔💛 छोटी दिवाली की हार्दिक शुभकामनाएँ!",
  },
  diwali: {
    English:
      "✨ May the beautiful lights of Diwali brighten your life with happiness, success, and endless prosperity. May every diya bring new hope and every moment fill your home with love. 🪔🙏 Happy Diwali! 🎆",
    Hindi:
      "✨ दीपों की यह जगमगाती रौनक आपके जीवन को सुख, समृद्धि, उत्तम स्वास्थ्य और अनगिनत खुशियों से रोशन कर दे। हर दिया नई उम्मीद जगाए और घर में सदा प्रेम बना रहे। 🪔🙏 शुभ दिवाली! 🎆",
  },
  "govardhan-puja": {
    English:
      "⛰️ Celebrating gratitude, protection, and nature's generosity! May Lord Krishna shelter your family under his gentle grace and bless every day with nourishment and cheer. 🙏🌼 Happy Govardhan Puja!",
    Hindi:
      "⛰️ प्रकृति के प्रति आभार और श्री कृष्ण की असीम रक्षा का यह पावन पर्व आपके परिवार के लिए अन्न, धन, शांति और निरंतर उन्नति के द्वार खोले। 🙏🌼 गोवर्धन पूजा की हार्दिक शुभकामनाएँ!",
  },
  "bhai-dooj": {
    English:
      "💖 Honouring the priceless warmth, shared secrets, and unconditional loyalty between brother and sister. May laughter always echo whenever your paths meet! 🙏🌟 Happy Bhai Dooj!",
    Hindi:
      "💖 भाई-बहन के अटूट विश्वास, प्यार भरे तकरार और जीवनभर के साथ को समर्पित इस खूबसूरत दिन की ढेरों शुभकामनाएँ! आपका रिश्ता सदा यूं ही खिलखिलाता रहे। 🙏🌟 भाई दूज की हार्दिक शुभकामनाएँ!",
  },
  "chhath-puja": {
    English:
      "🌅 Offering deep prayers to Surya Dev and Chhathi Maiya beside tranquil waters. May their radiant blessings fill your family with pure health, harmony, and boundless grace. 🙏🪔 Happy Chhath Puja!",
    Hindi:
      "🌅 उगते और डूबते सूर्य को अर्घ्य के इस महापर्व पर छठी मैया आपके जीवन में उत्तम स्वास्थ्य, सुख-शांति, संपन्नता और हर मनोकामना की सिद्धि प्रदान करें। 🙏🪔 छठ पूजा की हार्दिक शुभकामनाएँ!",
  },
  "tulsi-vivah": {
    English:
      "🌿 Celebrating sacred union, devotion, and the opening of a joyful festive season! May Lord Vishnu and Maa Tulsi grace your home with enduring peace, purity, and auspicious harmony. 🙏✨ Happy Tulsi Vivah!",
    Hindi:
      "🌿 श्रद्धा, पवित्रता और मांगलिक शुरुआत के इस पावन पर्व पर माँ तुलसी व भगवान विष्णु आपके घर में सुख-शांति, आपसी प्रेम और मंगलमयी समृद्धि का वरदान दें। 🙏✨ तुलसी विवाह की हार्दिक शुभकामनाएँ!",
  },
  "dev-diwali": {
    English:
      "🪔 Thousands of glowing lamps reflect on sacred waters tonight. May this divine festival awaken serenity, luminous hope, and heavenly grace across every corner of your life! ✨🌊 Happy Dev Diwali!",
    Hindi:
      "🪔 घाटों पर जगमगाते अनगिनत दीपों की तरह आपका जीवन भी दिव्यता, सुकून, आशा और सुख-समृद्धि की पावन रोशनी से सदा आलोकित रहे। ✨🌊 देव दिवाली की हार्दिक शुभकामनाएँ!",
  },

  // ==================== SIKH FESTIVALS ====================
  "guru-gobind-singh-jayanti": {
    English:
      "⚔️ Remembering the fearless courage, selfless sacrifice, and soaring spirit of Guru Gobind Singh Ji. May his teachings inspire truth, compassion, and steadfast strength in your heart. 🙏✨ Happy Gurpurab!",
    Hindi:
      "⚔️ दसमेश पिता गुरु गोबिंद सिंह जी के अदम्य साहस, सेवा भाव और उच्च आदर्शों को कोटि-कोटि नमन। उनकी शिक्षाएँ हमें सत्य, न्याय और परोपकार के पथ पर सदा प्रेरित करें। 🙏✨ प्रकाश पर्व की लख-लख बधाइयाँ!",
  },
  "hola-mohalla": {
    English:
      "🚩 Celebrating valor, community spirit, vibrant colors, and joyful fellowship! May Hola Mohalla bless you with radiant strength, unity, laughter, and proud traditions. 🙏🎨 Happy Hola Mohalla!",
    Hindi:
      "🚩 शौर्य, भाईचारे और उमंग से भरे इस पावन उत्सव पर आपके जीवन में असीम ऊर्जा, आपसी स्नेह, सुख-शांति और रंगीन खुशियाँ हमेशा बनी रहें। 🙏🎨 होला मोहल्ला की हार्दिक शुभकामनाएँ!",
  },
  baisakhi: {
    English:
      "🌾 Dancing with gratitude under golden harvest skies! May Baisakhi bless your efforts with rich rewards, vibrant energy, open hearts, and boundless prosperity. 🥁☀️ Happy Baisakhi!",
    Hindi:
      "🌾 सुनहरी फसलों की महक और भांगड़े की मस्ती आपके जीवन में भरपूर समृद्धि, सेहत, नई शुरुआत और ढेर सारी खुशियाँ लेकर आए। 🥁☀️ बैसाखी की लख-लख बधाइयाँ!",
  },
  "guru-nanak-jayanti": {
    English:
      "🙏 May Guru Nanak Dev Ji's timeless message of equality, honest work, kindness, and selfless sharing bring serene peace and radiant purpose to your entire family. ✨ Waheguru Ji! Happy Gurpurab!",
    Hindi:
      "🙏 श्री गुरु नानक देव जी की वाणी आपके जीवन में सेवा, सिमरन, ईमानदारी और सबके प्रति प्रेम का उजाला भर दे। आप पर सदा वाहेगुरु जी की मेहर बनी रहे। ✨ गुरु नानक जयंती की लख-लख बधाइयाँ!",
  },

  // ==================== MUSLIM FESTIVALS ====================
  "eid-al-fitr": {
    English:
      "🌙 May this blessed occasion bring peace, happiness, prosperity, and countless blessings to you and your family. May your prayers be answered and your heart always remain joyful. 🤲✨ Eid Mubarak!",
    Hindi:
      "🌙 मीठी ईद की सेवइयों जैसी मिठास, अपनों की मोहब्बत और दिल को छू जाने वाला सुकून आपकी ज़िंदगी में हमेशा बना रहे। आपकी हर नेक दुआ कुबूल हो! 🤲✨ ईद मुबारक!",
  },
  "eid-al-adha": {
    English:
      "🐑 May the spirit of sacrifice, generosity, and gratitude fill your home with lasting harmony, good health, and abundant grace. Wishing your family a truly blessed celebration! 🤲🌙 Eid-ul-Adha Mubarak!",
    Hindi:
      "🐑 कुर्बानी, एहतराम और इंसानियत के इस मुबारक मौके पर आपके घर में अमन, बरकत और खुशहाली हमेशा बनी रहे। अल्लाह आपकी हर दुआ पूरी फरमाए! 🤲🌙 ईद-उल-अज़हा मुबारक!",
  },
  muharram: {
    English:
      "🕊️ Wishing you quiet reflection, inner peace, patience, and steadfast strength for justice and compassion in the Islamic New Year. May goodness guide every step ahead. 🙏🌙",
    Hindi:
      "🕊️ हिजरी नव वर्ष और इस पावन अवसर पर हम सभी सब्र, करुणा, इंसाफ और सच्चाई की राह को याद रखें। आपका दिल शांति, सुकून और नेकी से सदा भरा रहे। 🙏🌙",
  },
  "milad-un-nabi": {
    English:
      "🌙 Celebrating timeless mercy, humility, and kindness toward all beings. May this serene occasion illuminate your heart with faith, peace, and compassionate goodwill. 🤲✨ Eid Milad-un-Nabi Mubarak!",
    Hindi:
      "🌙 रहमत, मोहब्बत और इंसानियत के पैगाम से भरा यह पाक दिन आपके और आपके अपनों के दिलों में सुकून, बरकत और खुशहाली की रोशनी फैलाए। 🤲✨ ईद मिलाद-उन-नबी मुबारक!",
  },

  // ==================== CHRISTIAN FESTIVALS ====================
  christmas: {
    English:
      "🎅 May this Christmas fill your heart with love, your home with laughter, and your life with peace and happiness. May your dreams come true! 🎄✨ Merry Christmas!",
    Hindi:
      "🎅 क्रिसमस की सुनहरी शाम आपके दिल में प्यार, घर में हंसी की गूंज और जीवन में सुकून व नई उम्मीदों की चमक भर दे। आपका हर सपना सच हो! 🎄✨ क्रिसमस की हार्दिक शुभकामनाएँ!",
  },
  "good-friday": {
    English:
      "✝️ Pausing in quiet gratitude for timeless grace, forgiveness, and unconditional love. May today bring gentle comfort, healing, and abiding peace to you and your loved ones. 🕊️🙏",
    Hindi:
      "✝️ आज के शांत और पावन दिन पर हम क्षमा, त्याग और निस्वार्थ प्रेम के महत्व को नमन करते हैं। ईश्वर आपको और आपके परिवार को आत्मिक शांति और संबल प्रदान करें। 🕊️🙏",
  },
  easter: {
    English:
      "🌸 Rejoicing in renewed hope, bright beginnings, and the triumph of light! May this cheerful Easter spring forward with warmth, laughter, and blossoming blessings. 🐣🌷 Happy Easter!",
    Hindi:
      "🌸 नई उम्मीदों, ताज़ी शुरुआत और खुशियों के उजाले का यह सुंदर पर्व आपके जीवन में प्रेम, उत्तम स्वास्थ्य और नई उमंग की बहार लेकर आए। 🐣🌷 ईस्टर की हार्दिक शुभकामनाएँ!",
  },

  // ==================== JAIN FESTIVALS ====================
  "mahavir-jayanti": {
    English:
      "🙏 Honoring Bhagwan Mahavir's noble teachings of Ahimsa, truth, simplicity, and gentle compassion. May peace and mindful harmony brighten every path you take. 🕊️🌼 Happy Mahavir Jayanti!",
    Hindi:
      "🙏 भगवान महावीर के अहिंसा, सत्य, अपरिग्रह और करुणा के अमूल्य उपदेश आपके जीवन में आत्मिक शांति, विवेक और सुख-समृद्धि का प्रकाश फैलाएँ। 🕊️🌼 महावीर जयंती की हार्दिक शुभकामनाएँ!",
  },
  paryushan: {
    English:
      "🪷 Wishing you a deeply serene Paryushan filled with quiet introspection, self-restraint, humility, and genuine goodwill toward every living soul. 🙏✨ Warm Paryushan wishes!",
    Hindi:
      "🪷 आत्मशुद्धि, संयम, क्षमा और अहिंसा के इस पावन पर्व पर आपका अंतर्मन शांति, पवित्रता और हर जीव के प्रति करुणा से भर उठे। 🙏✨ पर्युषण पर्व की मंगलमय शुभकामनाएँ!",
  },
  samvatsari: {
    English:
      "🙏 With folded hands and an open heart, I ask for forgiveness for any hurt caused knowingly or unknowingly. Let peace and gentle friendship guide us forward. 🪷 Michhami Dukkadam!",
    Hindi:
      "🙏 मन, वचन या काया से जाने-अनजाने में हुई किसी भी भूल के लिए मैं हृदय से क्षमा प्रार्थी हूँ। आइए, प्रेम और सौहार्द के साथ आगे बढ़ें। 🪷 मिच्छामि दुक्कडम!",
  },

  // ==================== BUDDHIST FESTIVALS ====================
  "buddha-purnima": {
    English:
      "🪷 Under the calm glow of the full moon, may Lord Buddha's path of mindfulness, kindness, and inner stillness bring clarity and gentle joy to your everyday life. 🌕🕊️ Happy Buddha Purnima!",
    Hindi:
      "🪷 पूर्णिमा की शीतल चांदनी में भगवान बुद्ध का करुणा, संयम और शांति का मार्ग आपके मन को गहरा सुकून और जीवन को सच्चा उजाला प्रदान करे। 🌕🕊️ बुद्ध पूर्णिमा की हार्दिक शुभकामनाएँ!",
  },

  // ==================== REGIONAL & SPECIAL OCCASIONS ====================
  "rajasthan-foundation-day": {
    English:
      "🏰 Saluting the royal heritage, vibrant folk melodies, timeless valor, and warm hospitality of Rajasthan! May our colourful land keep flourishing with pride and unity. 🐪✨ Happy Rajasthan Day!",
    Hindi:
      "🏰 शौर्य, गौरवशाली इतिहास, लोक संस्कृति और 'पधारो म्हारे देश' की मीठी परंपरा वाले राजस्थान को शत-शत नमन! हमारा प्रदेश सदा समृद्ध और खुशहाल रहे। 🐪✨ राजस्थान दिवस की हार्दिक शुभकामनाएँ!",
  },
  gangaur: {
    English:
      "🌺 Celebrating grace, vibrant colours, and timeless Rajasthani devotion! May Maa Gauri and Lord Shiva bless every home with joy, warmth, and lifelong harmony. 💃✨ Happy Gangaur!",
    Hindi:
      "🌺 लोकगीतों की मिठास और राजस्थानी रंगों से सजा यह पावन पर्व आपके घर-परिवार में अखंड सौभाग्य, प्रेम, सुख-शांति और आनंद की वर्षा करे। 💃✨ गणगौर की हार्दिक शुभकामनाएँ!",
  },
  bihu: {
    English:
      "🌾 Greeting the blooming season with joyful folk rhythms, fragrant feasts, and loving warmth from Assam! May Bihu bring thriving harvests, good health, and cheerful memories. 🎶☀️ Happy Bihu!",
    Hindi:
      "🌾 असम की लोक-धुनों की मिठास और फसलों की खुशहाली के साथ यह बिहू आपके घर में नई ऊर्जा, उत्तम स्वास्थ्य और ढेर सारी खुशियाँ लेकर आए। 🎶☀️ बिहू की हार्दिक शुभकामनाएँ!",
  },
  vishu: {
    English:
      "🌼 Opening your eyes to the golden promise of Vishukkani! May this radiant Malayali New Year bring abundance, serenity, sparkling smiles, and hopeful beginnings. 🪔✨ Happy Vishu!",
    Hindi:
      "🌼 विशुकानी की सुनहरी चमक की तरह यह नया साल आपके जीवन में नई आशा, सुख-समृद्धि, उत्तम स्वास्थ्य और ढेरों खुशियों की सौगात लेकर आए। 🪔✨ विशु की हार्दिक शुभकामनाएँ!",
  },
  "thrissur-pooram": {
    English:
      "🐘 Amidst majestic caparisoned elephants, vibrant parasols, and electrifying percussion beats, may your life celebrate culture, unity, courage, and unforgettable joy! 🥁✨ Happy Thrissur Pooram!",
    Hindi:
      "🐘 रंगीन छतरियों, ढोल-नगाड़ों और केरल की भव्य संस्कृति के इस अद्भुत उत्सव की तरह आपका जीवन भी उमंग, एकता और खुशियों की गूंज से भरा रहे। 🥁✨ त्रिशूर पूरम की शुभकामनाएँ!",
  },
  teej: {
    English:
      "🌧️ Welcoming the refreshing monsoon breeze, gentle swings, vibrant mehendi, and joyful folk songs! May your heart bloom with endless love, laughter, and serenity. 💚🌿 Happy Teej!",
    Hindi:
      "🌧️ सावन की फुहारों, झूले की पेंगों, मेहंदी की महक और लोकगीतों के बीच आपका जीवन सदा हरियाली-सी खुशियों, प्यार और सौभाग्य से महकता रहे। 💚🌿 तीज की हार्दिक शुभकामनाएँ!",
  },
  "mysuru-dasara": {
    English:
      "🏰 As illuminated palaces and royal processions light up the night sky, may Mysuru Dasara bring majesty, righteous courage, cultural pride, and radiant prosperity! 🐘✨ Happy Mysuru Dasara!",
    Hindi:
      "🏰 जगमगाते राजमहल और भव्य परंपराओं की छटा के बीच मैसूर दशहरा आपके जीवन में यश, गौरव, सकारात्मक ऊर्जा और अपार सफलता का प्रकाश फैलाए। 🐘✨ मैसूर दशहरा की शुभकामनाएँ!",
  },
  "hornbill-festival": {
    English:
      "🪶 Celebrating the vibrant heritage, rhythmic dances, crafts, and proud unity of Nagaland's tribes! May your journey be rich with culture, friendship, and adventure. 🎶🌄 Happy Hornbill Festival!",
    Hindi:
      "🪶 नागालैंड की रंगारंग परंपराओं, लोक-नृत्य, कला और अटूट एकता के इस भव्य उत्सव की तरह आपका जीवन भी नई ऊर्जा, दोस्ती और अनमोल अनुभवों से समृद्ध हो। 🎶🌄 हॉर्नबिल महोत्सव की शुभकामनाएँ!",
  },
  "valentines-day": {
    English:
      "💖 Here is to gentle smiles, honest conversations, tiny thoughtful moments, and a heart overflowing with genuine affection. Wishing you a day wrapped in warmth and love! 🌹✨ Happy Valentine's Day!",
    Hindi:
      "💖 सच्चे एहसास, मीठी बातों और बिना कहे समझ जाने वाले प्यार के नाम यह खूबसूरत दिन! आपकी ज़िंदगी सदा अपनापन, गर्माहट और मुस्कुराहटों से सजी रहे। 🌹✨ वैलेंटाइन डे की हार्दिक शुभकामनाएँ!",
  },
  "mothers-day": {
    English:
      "💐 To the purest love, tireless care, and softest sanctuary we will ever know—thank you for making life brighter every single day. Wishing endless health and happiness! ❤️🤱 Happy Mother's Day!",
    Hindi:
      "💐 माँ के आंचल की छांव, निस्वार्थ प्यार और हर दुआ की कीमत कोई शब्द नहीं चुका सकता। आपका हर दिन सेहत, सुकून और ढेर सारी मुस्कुराहटों से भरा रहे। ❤️🤱 मदर्स डे की हार्दिक शुभकामनाएँ!",
  },
  "fathers-day": {
    English:
      "👔 Saluting quiet strength, steady wisdom, and the unwavering shelter behind every big dream. Thank you for always lighting the path with love and patience! 💙🌟 Happy Father's Day!",
    Hindi:
      "👔 हर मुश्किल में मज़बूत ढाल बनकर खड़े रहने वाले और बिना जताए अथाह प्यार देने वाले पिता जी को दिल से नमन। आप सदा स्वस्थ, प्रसन्न और मुस्कुराते रहें। 💙🌟 फादर्स डे की हार्दिक शुभकामनाएँ!",
  },
  "friendship-day": {
    English:
      "🤝 Cheers to crazy adventures, midnight talks, loyal shoulders, and friends who feel like family! May our bond keep growing funnier, stronger, and closer every year. 😄🎉 Happy Friendship Day!",
    Hindi:
      "🤝 हर सुख-दुख के साथी, बेमतलब की हंसी और ज़िंदगी की सबसे खूबसूरत पूँजी यानी सच्ची दोस्ती के नाम यह दिन! हमारी यारी यूं ही सदा जवान और अटूट बनी रहे। 😄🎉 फ्रेंडशिप डे की हार्दिक शुभकामनाएँ!",
  },
  birthday: {
    English:
      "🎂 Another golden chapter begins today! May your birthday overflow with genuine laughter, delightful surprises, glowing health, and dreams turning magically into reality. 🎉🎁 Happy Birthday! ✨",
    Hindi:
      "🎂 आपका यह खास दिन ढेर सारी मुस्कुराहटों, प्यारे सरप्राइज़ और अपनों के प्यार से सजा रहे! आने वाला साल नई सफलताएँ, अच्छी सेहत और अनगिनत खुशियाँ लेकर आए। 🎉🎁 जन्मदिन की हार्दिक शुभकामनाएँ! ✨",
  },
  anniversary: {
    English:
      "💍 Celebrating two hearts choosing each other with kindness, patience, and laughter year after year. May your love story keep growing sweeter with every passing milestone! 🥂❤️ Happy Anniversary!",
    Hindi:
      "💍 प्यार, समझ और अटूट विश्वास से सजा आपका साथ यूं ही हर साल और भी खूबसूरत होता रहे। जीवन की हर मंज़िल पर आपकी जोड़ी सदा मुस्कुराती रहे। 🥂❤️ सालगिरह की हार्दिक शुभकामनाएँ!",
  },
  "us-independence-day": {
    English:
      "🎆 Wishing you dazzling fireworks, warm summer gatherings, and joyful memories with family and friends under starry skies. Celebrate freedom and unity with pride! 🇺🇸✨ Happy 4th of July!",
    Hindi:
      "🎆 चमकती आतिशबाज़ी, खुशहाल मुलाकातों और अपनों के साथ यादगार पलों से भरा आपका अमेरिकी स्वतंत्रता दिवस मंगलमय हो! एकता और आज़ादी का यह पर्व ढेर सारी खुशियाँ लाए। 🇺🇸✨ हैप्पी फोर्थ ऑफ जुलाई!",
  },
  halloween: {
    English:
      "🎃 Glow bright like a smiling jack-o'-lantern tonight! Wishing you playful costumes, spooky-cute surprises, cozy autumn treats, and lots of laughter with friends! 👻🍬 Happy Halloween!",
    Hindi:
      "🎃 चमकते कद्दू की रोशनी, मज़ेदार वेशभूषा और मीठी सौगातों के साथ यह हैलोवीन आपके लिए हँसी और रोमांच से भरी रात लेकर आए! 👻🍬 हैप्पी हैलोवीन!",
  },
  "us-thanksgiving": {
    English:
      "🦃 Gather close with grateful hearts, warm laughter, and a table brimming with love and comfort. May blessings surround your home today and all year long! 🍂🧡 Happy Thanksgiving!",
    Hindi:
      "🦃 कृतज्ञ दिलों, प्यारी मुस्कान और अपनों के स्नेह से भरी दावत के साथ यह थैंक्सगिविंग आपके घर में शांति और समृद्धि लेकर आए! 🍂🧡 हैप्पी थैंक्सगिविंग!",
  },
  "bonfire-night": {
    English:
      "🔥 Bundle up warm under sparkling autumn skies! Wishing you crackling bonfires, glowing sparklers, sweet toffee treats, and cheerful company tonight! 🎆✨ Happy Bonfire Night!",
    Hindi:
      "🔥 नवंबर की ठंडी रात में झिलमिलाती आतिशबाज़ी, चमकते स्पार्कलर और अपनों की प्यारी संगत के साथ यह शाम खुशनुमा और यादगार रहे! 🎆✨ हैप्पी बॉनफायर नाइट!",
  },
  "boxing-day": {
    English:
      "🎁 Let the warmth and cheer of the season continue today! Wishing you cozy relaxation, generous hearts, and wonderful smiles with the people who mean the most! 🎄✨ Happy Boxing Day!",
    Hindi:
      "🎁 त्योहारों की गर्माहट और मुस्कान आज भी यूँ ही बनी रहे! अपनों के साथ सुकून, उदारता और खुशियों से भरे पल बिताने की शुभकामनाएँ। 🎄✨ हैप्पी बॉक्सिंग डे!",
  },
  "canada-day": {
    English:
      "🍁 Raising a cheer under red-and-white skies to kindness, community, and breathtaking horizons across Canada! Wishing you joyful fireworks and sunny celebrations! 🎆❤️ Happy Canada Day!",
    Hindi:
      "🍁 एकता, विविधता और खूबसूरत प्रकृति के इस उत्सव पर चमकती आतिशबाज़ी और ढेर सारी खुशियों के साथ आपको कनाडा दिवस की हार्दिक शुभकामनाएँ! 🎆❤️ हैप्पी कनाडा डे!",
  },
  "ca-thanksgiving": {
    English:
      "🍂 Amid golden autumn leaves and crisp harvest air, wishing you thankful hearts, delicious meals, and treasured moments surrounded by loved ones! 🦃❤️ Happy Canadian Thanksgiving!",
    Hindi:
      "🍂 सुनहरी पत्तियों और शरद ऋतु की ताज़गी के बीच कृतज्ञता, मीठी यादों और पारिवारिक स्नेह से भरा कनाडाई थैंक्सगिविंग आपके लिए शुभ हो! 🦃❤️ हैप्पी थैंक्सगिविंग!",
  },
  "australia-day": {
    English:
      "🇦🇺 Sending sunny summer wishes filled with mate-ship, gratitude, and joyful community spirit under the Southern Cross! Have a wonderful and bright day! ☀️🌊 Happy Australia Day!",
    Hindi:
      "🇦🇺 सुनहरी धूप, आपसी भाईचारे और खुशियों से भरे इस सुंदर दिन पर आपको ऑस्ट्रेलिया दिवस की हार्दिक शुभकामनाएँ! ☀️🌊 हैप्पी ऑस्ट्रेलिया डे!",
  },
  "anzac-day": {
    English:
      "🌺 Standing together in quiet remembrance and deep gratitude for the bravery, loyalty, and sacrifice of all who served. May their spirit of peace always guide us. 🕊️ Lest we forget.",
    Hindi:
      "🌺 उन सभी जाँबाज़ सैनिकों के साहस, निष्ठा और सर्वोच्च बलिदान को विनम्र श्रद्धांजलि जिन्होंने शांति और कर्तव्य के लिए अपना जीवन समर्पित किया। 🕊️ शत्-शत् नमन।",
  },
  "memorial-day": {
    English:
      "🇺🇸 Pausing today with deep gratitude to honour the brave men and women who made the ultimate sacrifice in service of freedom. Their courage lives on forever. 🌺🕊️",
    Hindi:
      "🇺🇸 आज़ादी और कर्तव्य की रक्षा में सर्वोच्च बलिदान देने वाले सभी वीर सैनिकों को हृदय से नमन और विनम्र श्रद्धांजलि। 🌺🕊️ मेमोरियल डे पर कृतज्ञता।",
  },
  "labor-day-us": {
    English:
      "☀️ Celebrating every hardworking hand, creative mind, and helping heart that keeps our world moving forward! Wishing you a sunny, restful, and joyful Labor Day weekend! 🎉✨",
    Hindi:
      "☀️ समाज को आगे बढ़ाने वाली हर मेहनत, लगन और योगदान को सलाम! आपको सुकून, मुस्कान और खुशियों से भरे लेबर डे की शुभकामनाएँ। 🎉✨",
  },
  "veterans-day": {
    English:
      "⭐ Thank you to every veteran for your unwavering courage, loyalty, and selfless service. May peace, pride, and heartfelt gratitude surround you today and always! 🇺🇸🕊️",
    Hindi:
      "⭐ हर पूर्व सैनिक के अदम्य साहस, निष्ठा और निस्वार्थ सेवा के लिए दिल से आभार। आपके जीवन में सदा सम्मान, शांति और खुशियाँ बनी रहें। 🇺🇸🕊️",
  },
  "remembrance-day": {
    English:
      "🌺 Wearing the crimson poppy with quiet respect for those who gave their tomorrows so we could live in peace today. Honouring their courage always. 🕊️ Lest we forget.",
    Hindi:
      "🌺 शांति की रक्षा के लिए अपने कल का बलिदान देने वाले सभी वीरों को लाल पॉपी और मौन श्रद्धांजलि के साथ सादर नमन। 🕊️ रिमेम्ब्रेंस डे।",
  },
  "victoria-day": {
    English:
      "👑 Welcoming bright spring skies, blooming gardens, and sparkling evening fireworks across Canada! Wishing you a cheerful and relaxing Victoria Day long weekend! 🎆🌸",
    Hindi:
      "👑 वसंत की खिली धूप, सुंदर फूलों और शाम की चमकती आतिशबाज़ी के साथ आपको खुशहाल विक्टोरिया डे की हार्दिक शुभकामनाएँ! 🎆🌸",
  },
  "family-day-ca": {
    English:
      "❤️ Today is all about warm hugs, cozy laughter, shared meals, and treasuring the people who make a house feel like home. Wishing your loved ones a joyful Family Day! 🏡✨",
    Hindi:
      "❤️ आज का दिन अपनों की प्यारी हँसी, गर्माहट भरे आलिंगन और साथ बिताए मीठे पलों के नाम है। आपको और आपके परिवार को फैमिली डे की ढेरों शुभकामनाएँ! 🏡✨",
  },
  "kings-birthday-au": {
    English:
      "👑 Enjoy a bright and relaxing holiday weekend filled with warm gatherings, fresh air, and joyful smiles across Australia! Wishing you a wonderful King's Birthday! 🎉🇦🇺",
    Hindi:
      "👑 ऑस्ट्रेलिया के इस सुनहरे अवकाश पर आपको अपनों की संगत, सुकून और खुशियों से भरे किंग्स बर्थडे की हार्दिक शुभकामनाएँ! 🎉🇦🇺",
  },
  "labour-day-au": {
    English:
      "🌿 Here's to every worker, maker, and community builder whose dedication shines every day! May your Labour Day bring sunshine, rest, and cheerful memories! ☀️🇦🇺",
    Hindi:
      "🌿 हर मेहनतकश हाथ और समर्पित दिल के सम्मान में, आपको धूप सी उजली और आरामदायक लेबर डे छुट्टी की हार्दिक शुभकामनाएँ! ☀️🇦🇺",
  },
  "waitangi-day": {
    English:
      "🌊 Celebrating the rich heritage, unity, and natural beauty of Aotearoa New Zealand. Wishing you a meaningful and peaceful Waitangi Day filled with respect and warmth! 🇳🇿✨",
    Hindi:
      "🌊 न्यूज़ीलैंड की साझा विरासत, एकता और अनुपम सौंदर्य के इस अवसर पर आपको शांति और सौहार्द से भरे वैटांगी दिवस की शुभकामनाएँ! 🇳🇿✨",
  },
  "st-patricks-day": {
    English:
      "☘️ May your pockets stay lucky, your heart stay light, and joyful music follow every step you take today! Wishing you bright emerald cheer and a Happy St. Patrick's Day! 💚🌈",
    Hindi:
      "☘️ आज आपका दिन सौभाग्य, हरियाली, संगीत और मीठी मुस्कान से भरा रहे! आपको सेंट पैट्रिक डे की हार्दिक शुभकामनाएँ! 💚🌈",
  },
  "bastille-day": {
    English:
      "🇫🇷 Vive la liberté! Raising a sparkling toast under tricolor fireworks to friendship, joy, and timeless spirit. Wishing you a magnificent Bastille Day! 🎆✨",
    Hindi:
      "🇫🇷 आज़ादी, समानता और मित्रता के इस रंगारंग उत्सव पर झिलमिलाती आतिशबाज़ी के साथ आपको बैस्टिल दिवस की हार्दिक शुभकामनाएँ! 🎆✨",
  },
  "german-unity-day": {
    English:
      "🇩🇪 Celebrating the strength of unity, open hearts, and peaceful bridges that bring people closer together. Warm wishes to you on German Unity Day! 🕊️✨",
    Hindi:
      "🇩🇪 आपसी एकता, खुले दिलों और शांति के पुलों का जश्न मनाते हुए आपको जर्मन एकता दिवस की हार्दिक शुभकामनाएँ! 🕊️✨",
  },
  "lunar-new-year": {
    English:
      "🏮 May glowing crimson lanterns welcome boundless health, sweet harmony, bright luck, and flourishing success into every corner of your home! 🧧✨ Happy Lunar New Year!",
    Hindi:
      "🏮 चमकती लाल लालटेन आपके घर में उत्तम स्वास्थ्य, मधुर सद्भाव, सौभाग्य और भरपूर समृद्धि लेकर आएँ! 🧧✨ शुभ चंद्र नव वर्ष!",
  },
  "dia-de-los-muertos": {
    English:
      "🌼 Among bright golden marigolds, sweet songs, and candlelight, we celebrate love that shines beyond time. Wishing you warm remembrance on Día de los Muertos! 🕯️💜",
    Hindi:
      "🌼 सुनहरे गेंदे के फूलों, दीपों और मीठी यादों के बीच उस प्रेम का सम्मान जो समय से परे है। दिया दे लॉस मुएर्तोस की हार्दिक शुभकामनाएँ! 🕯️💜",
  },
  "uae-national-day": {
    English:
      "🇦🇪 Celebrating vision, heritage, unity, and bright horizons shining across the Emirates! Wishing you sparkling festivities and joy on UAE National Day! 🎆✨",
    Hindi:
      "🇦🇪 एकता, समृद्ध विरासत और सुनहरे भविष्य के इस भव्य उत्सव पर आपको यूएई राष्ट्रीय दिवस की ढेर सारी शुभकामनाएँ! 🎆✨",
  },
  "singapore-national-day": {
    English:
      "🇸🇬 Cheers to unity, resilience, and sparkling harbour lights across Singapore! Wishing every family warmth, pride, and happiness this National Day! 🎆❤️",
    Hindi:
      "🇸🇬 सिंगापुर की एकता, प्रगति और जगमगाती आतिशबाज़ी के इस खास दिन पर आपको राष्ट्रीय दिवस की हार्दिक शुभकामनाएँ! 🎆❤️",
  },
  "south-africa-heritage-day": {
    English:
      "🇿🇦 Celebrating the dazzling mosaic of cultures, rhythms, flavours, and friendships that make South Africa shine! Wishing you a proud and joyful Heritage Day! 🌈✨",
    Hindi:
      "🇿🇦 दक्षिण अफ्रीका की विविध संस्कृति, संगीत और अपनत्व के इस इंद्रधनुषी उत्सव पर आपको हेरिटेज डे की हार्दिक शुभकामनाएँ! 🌈✨",
  },
  "childrens-day-jp": {
    English:
      "🎏 As colourful streamers dance across the May breeze, wishing every child boundless curiosity, strong wings, bright health, and endless laughter! 🌞✨ Happy Children's Day!",
    Hindi:
      "🎏 मई की ताज़ी हवा में लहराती रंग-बिरंगी पताकाओं के साथ हर बच्चे के अच्छे स्वास्थ्य, साहस और उज्ज्वल मुस्कान की शुभकामनाएँ! 🌞✨ बाल दिवस मुबारक!",
  },
};

export function getDefaultFestivalMessage(festivalKey, language = "English") {
  const fest = findFestival(festivalKey);
  const entry = FESTIVAL_MESSAGES[fest.id];
  if (entry) {
    return language === "Hindi" ? entry.Hindi : entry.English;
  }
  return language === "Hindi" ? fest.defaultMessageHi : fest.defaultMessageEn;
}

export function getSenderSignOff({
  message = "",
  senderName = "",
  isHindi = false,
}) {
  const cleanSender = (senderName || "").trim();
  if (!cleanSender) return "";
  if (message && message.toLowerCase().includes(cleanSender.toLowerCase())) {
    return "";
  }
  return isHindi
    ? `सप्रेम शुभकामनाओं सहित, ${cleanSender}`
    : `With love and best wishes, ${cleanSender}`;
}

export function buildShareMessage({
  message = "",
  senderName = "",
  isHindi = false,
  url = "",
}) {
  const cleanMsg = message.trim();
  const signOff = getSenderSignOff({
    message: cleanMsg,
    senderName,
    isHindi,
  });
  const parts = [];
  if (cleanMsg) parts.push(cleanMsg);
  if (signOff) parts.push(signOff);
  if (url.trim()) parts.push(url.trim());
  return parts.join("\n\n");
}
