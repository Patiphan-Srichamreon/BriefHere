/**
 * BRIEF KEYWORD DATABASE
 * สำหรับโปรเจค Moodboard Generator
 *
 * โครงสร้าง:
 * - briefKeywords: map คำ TH/EN → Unsplash search terms
 * - moodCategories: จัดกลุ่ม mood
 * - translateBrief(text): ฟังก์ชันแปล brief → keywords พร้อมใช้
 */

// ============================================================
// SECTION 1: MOOD / FEELING (อารมณ์ / ความรู้สึก)
// ============================================================
const moodMap = {
  // Warm / Cozy
  "อบอุ่น": "warm cozy",
  "อ้อยอิ่ง": "cozy intimate",
  "สบาย": "comfortable relaxed",
  "นุ่มนวล": "soft gentle",
  "ผ่อนคลาย": "calm relaxing serene",
  "สงบ": "peaceful quiet minimal",
  "เงียบ": "silent stillness calm",
  "เรียบง่าย": "simple minimal clean",
  "ธรรมดา": "everyday simple plain",

  // Cool / Moody
  "เย็นชา": "cold distant moody",
  "มืด": "dark moody shadow",
  "หม่น": "gloomy overcast melancholy",
  "เศร้า": "sad melancholy solitude",
  "โดดเดี่ยว": "lonely solitude isolation",
  "ลึกลับ": "mysterious dark enigmatic",
  "ลึก": "deep dramatic contrast",
  "ดุ": "bold strong powerful",
  "เข้มข้น": "intense dramatic bold",

  // Energetic / Fun
  "สนุก": "fun playful colorful",
  "ร่าเริง": "joyful cheerful vibrant",
  "มีชีวิตชีวา": "lively energetic vivid",
  "ตื่นเต้น": "exciting dynamic energetic",
  "หวาน": "sweet pastel cute",
  "น่ารัก": "cute adorable pastel kawaii",
  "เด็กๆ": "playful childlike colorful fun",

  // Luxury / High-end
  "หรูหรา": "luxury elegant premium",
  "โก้": "sophisticated chic upscale",
  "มีระดับ": "high-end luxury refined",
  "คลาสสิก": "classic timeless elegant",
  "วินเทจ": "vintage retro aged",
  "ย้อนยุค": "retro nostalgic vintage",
  "โบราณ": "antique classical ancient",
  "สง่างาม": "elegant graceful stately",
  "ทรงพลัง": "powerful bold commanding",

  // Natural / Organic
  "ธรรมชาติ": "nature organic natural",
  "สดชื่น": "fresh green vibrant",
  "เป็นมิตรกับธรรมชาติ": "eco green sustainable",
  "ดิน": "earthy natural texture soil",
  "ป่า": "forest woodland nature",
  "ทะเล": "ocean sea coastal",
  "ภูเขา": "mountain landscape highland",
  "ฟาร์ม": "farm countryside rustic",

  // English mood words
  "warm": "warm cozy golden",
  "cool": "cool blue cold minimal",
  "dark": "dark moody shadow contrast",
  "bright": "bright light airy white",
  "moody": "moody atmospheric dramatic",
  "soft": "soft pastel gentle light",
  "bold": "bold vivid strong graphic",
  "minimal": "minimal clean white space",
  "cozy": "cozy warm intimate",
  "elegant": "elegant refined luxury",
  "playful": "playful colorful fun",
  "mysterious": "mysterious dark enigmatic",
  "romantic": "romantic soft warm intimate",
  "edgy": "edgy urban street gritty",
  "luxurious": "luxury gold opulent rich",
  "rustic": "rustic wood natural texture",
};

// ============================================================
// SECTION 2: STYLE / AESTHETIC (สไตล์ / aesthetic)
// ============================================================
const styleMap = {
  // Design styles
  "มินิมอล": "minimal clean white space",
  "มินิมัลลิสต์": "minimalist simple monochrome",
  "โมเดิร์น": "modern contemporary sleek",
  "ทันสมัย": "modern trendy contemporary",
  "ฟิวเจอริสติก": "futuristic tech neon sci-fi",
  "ไซไฟ": "sci-fi futuristic technology",
  "เทค": "technology digital modern",

  // Art movements
  "อาร์ตเดโค": "art deco geometric gold",
  "โบฮีเมียน": "bohemian eclectic colorful boho",
  "โบโฮ": "boho natural earthy texture",
  "สแกนดิเนเวีย": "scandinavian nordic minimal white",
  "ญี่ปุ่น": "japanese minimal zen wabi-sabi",
  "วาบิซาบิ": "wabi-sabi imperfect natural japanese",
  "บรูทัลลิสต์": "brutalist raw concrete minimal",

  // Cultural styles
  "ไทย": "thai traditional golden ornate",
  "เอเชีย": "asian oriental traditional",
  "ตะวันออก": "oriental east asia traditional",
  "ตะวันตก": "western cowboy ranch rustic",
  "ยุโรป": "european classic architecture",
  "โอเรียนทัล": "oriental traditional asia",

  // Photography styles
  "ฟิล์ม": "film grain analog vintage",
  "อนาล็อก": "analog film grain nostalgic",
  "โลไฟ": "lo-fi grain nostalgic muted",
  "โปลารอยด์": "polaroid vintage photo instant",
  "ขาวดำ": "black and white monochrome contrast",
  "มอนโทน": "monochrome single color tonal",
  "พาสเทล": "pastel soft light color",
  "โทนดิน": "earth tones brown beige natural",

  // English style words
  "minimalist": "minimal clean simple white",
  "modern": "modern sleek contemporary",
  "vintage": "vintage retro aged nostalgic",
  "retro": "retro vintage 70s 80s",
  "futuristic": "futuristic neon cyber tech",
  "japanese": "japanese zen minimal wabi-sabi",
  "nordic": "nordic scandinavian minimal white",
  "boho": "bohemian eclectic natural",
  "editorial": "editorial fashion magazine",
  "streetwear": "street urban graffiti raw",
  "cottagecore": "cottage floral soft green nature",
  "dark academia": "dark academia book library moody",
  "y2k": "y2k 2000s chrome silver pop",
};

// ============================================================
// SECTION 3: COLOR / PALETTE (สี)
// ============================================================
const colorMap = {
  // Thai color words
  "แดง": "red bold warm",
  "ส้ม": "orange warm vibrant",
  "เหลือง": "yellow golden bright",
  "เขียว": "green nature fresh",
  "น้ำเงิน": "blue calm ocean",
  "ฟ้า": "sky blue light airy",
  "ม่วง": "purple mysterious",
  "ชมพู": "pink soft feminine",
  "ขาว": "white clean minimal",
  "ดำ": "black dark elegant",
  "น้ำตาล": "brown earth warm wood",
  "ทอง": "gold luxury premium",
  "เงิน": "silver metallic chrome",
  "ครีม": "cream beige soft warm",
  "เทา": "gray neutral modern",
  "เบจ": "beige neutral warm",

  // Color moods
  "โทนร้อน": "warm tones orange red yellow",
  "โทนเย็น": "cool tones blue green purple",
  "โทนดิน": "earth tones brown beige terracotta",
  "โทนพาสเทล": "pastel soft pink blue mint",
  "โทนมืด": "dark tones charcoal navy deep",
  "โทนสว่าง": "light bright airy white",
  "โทนนีออน": "neon bright vivid electric",
  "สีจัดจ้าน": "vivid bold saturated colorful",
  "สีอ่อน": "muted soft desaturated light",

  // English
  "pastel": "pastel soft light color",
  "neon": "neon bright electric vivid",
  "muted": "muted desaturated soft tones",
  "monochrome": "monochrome single tone black white",
  "colorful": "colorful vibrant multicolor",
  "earthy": "earthy brown beige terracotta",
  "golden": "golden warm yellow luxury",
};

// ============================================================
// SECTION 4: PLACE / CONTEXT (สถานที่ / บริบท)
// ============================================================
const placeMap = {
  // Spaces
  "คาเฟ่": "cafe coffee shop cozy interior",
  "ร้านกาแฟ": "coffee shop cafe warm",
  "ออฟฟิศ": "office workspace modern desk",
  "บ้าน": "home interior cozy living",
  "ห้องนั่งเล่น": "living room interior cozy",
  "ห้องนอน": "bedroom cozy intimate soft",
  "ครัว": "kitchen cooking interior",
  "สวน": "garden outdoor nature green",
  "ริมทะเล": "beach coastal ocean",
  "ป่า": "forest woodland trees nature",
  "เมือง": "city urban street architecture",
  "ชนบท": "countryside rural rustic",
  "สตูดิโอ": "studio creative workspace",
  "ห้องสมุด": "library books academic",
  "พิพิธภัณฑ์": "museum art gallery minimal",
  "ตลาด": "market street food colorful",
  "วัด": "temple traditional thai spiritual",

  // Cities / Countries
  "โตเกียว": "tokyo japan neon city",
  "ปารีส": "paris france romantic elegant",
  "นิวยอร์ก": "new york city urban street",
  "ลอนดอน": "london architecture moody",
  "บาหลี": "bali tropical lush nature",
  "กรุงเทพ": "bangkok thailand street urban",

  // English
  "cafe": "cafe coffee cozy warm",
  "office": "office workspace modern",
  "studio": "studio creative workspace",
  "outdoor": "outdoor nature fresh air",
  "urban": "urban city street gritty",
  "beach": "beach coastal ocean sand",
  "forest": "forest nature woodland",
  "mountain": "mountain landscape view",
};

// ============================================================
// SECTION 5: INDUSTRY / PROJECT TYPE (ประเภทงาน)
// ============================================================
const industryMap = {
  // Design industries
  "แฟชั่น": "fashion clothing style editorial",
  "อาหาร": "food culinary restaurant",
  "เครื่องสำอาง": "beauty cosmetics skincare",
  "เทคโนโลยี": "technology digital modern",
  "สถาปัตยกรรม": "architecture building space",
  "การแพทย์": "medical health clean white",
  "การศึกษา": "education learning academic",
  "ดนตรี": "music concert performance",
  "กีฬา": "sport athletic energy",
  "การเดินทาง": "travel journey adventure",
  "งานแต่งงาน": "wedding romantic floral",
  "ไลฟ์สไตล์": "lifestyle everyday modern",
  "ความยั่งยืน": "sustainable eco green nature",
  "สุขภาพ": "wellness health calm",
  "ฟิตเนส": "fitness gym sport energy",

  // English
  "fashion": "fashion editorial style",
  "food": "food culinary delicious",
  "beauty": "beauty cosmetics skincare soft",
  "tech": "technology digital futuristic",
  "wellness": "wellness calm nature health",
  "sport": "sport energy dynamic athletic",
  "luxury": "luxury premium elegant gold",
  "startup": "startup modern minimal office",
};

// ============================================================
// SECTION 6: VAGUE BRIEF PATTERNS (brief ที่ฟังดูคลุมเครือ)
// รวบรวมจาก real designer pain points
// ============================================================
const vagueBriefMap = {
  // Classic "client speak" - Thai
  "โดดเด่น": "bold striking standout graphic",
  "ดูดี": "beautiful aesthetic visual",
  "สวยงาม": "beautiful elegant aesthetic",
  "น่าสนใจ": "interesting captivating visual",
  "ทันสมัย": "modern trendy contemporary",
  "เป็นมืออาชีพ": "professional corporate clean",
  "ดูแพง": "luxury premium upscale",
  "ดูถูก": "affordable friendly approachable",
  "เรียบหรู": "understated luxury minimal elegant",
  "มีพลัง": "energetic powerful dynamic",
  "อ่อนโยน": "gentle soft warm feminine",
  "เป็นเอกลักษณ์": "unique distinctive original",
  "แตกต่าง": "different unique unconventional",
  "สดใส": "bright cheerful vibrant colorful",
  "คึกคัก": "lively dynamic energetic crowd",
  "เงียบสงบ": "peaceful quiet minimal calm",
  "มีเสน่ห์": "charming attractive appealing",
  "ลงตัว": "balanced harmonious composed",
  "กลมกลืน": "cohesive harmonious balanced",
  "สะอาดตา": "clean clear uncluttered white",

  // Classic "client speak" - English
  "make it pop": "bold vivid contrast striking",
  "more professional": "professional corporate clean minimal",
  "i'll know it when i see it": "various concepts mood exploration",
  "just make it look good": "aesthetic beautiful clean design",
  "modern but classic": "timeless modern elegant",
  "simple but not boring": "minimal interesting unique",
  "fun but professional": "approachable energetic clean",
  "edgy but safe": "bold modern clean conservative",
  "luxury but affordable": "premium accessible friendly",
  "something different": "unique unconventional original creative",
  "more dynamic": "dynamic motion energy flow",
  "clean and simple": "minimal white clean simple",
  "bold and impactful": "bold graphic high contrast striking",
  "young and fresh": "youthful fresh energetic modern",
  "timeless": "classic timeless elegant refined",
  "trustworthy": "reliable professional stable calm",
  "innovative": "innovative tech futuristic creative",
  "approachable": "friendly warm inviting human",
  "premium": "premium luxury high-end elegant",
  "organic": "organic natural earthy texture",
  "artisanal": "handcrafted artisan texture craft",
  "corporate": "corporate professional office formal",

  // Emotion-based (Wong Kar-wai style briefs)
  "หนัง wong kar-wai": "neon rain melancholy hong kong nostalgic",
  "หนังยุค 90": "90s film grain nostalgic warm analog",
  "vibe โตเกียว": "tokyo neon street night rain",
  "vibe ปารีส": "paris cafe romantic moody",
  "vibe บาหลี": "bali tropical lush green spiritual",
  "ความทรงจำวัยเด็ก": "childhood nostalgic warm soft memory",
  "ฝนตก": "rain moody wet dark atmospheric",
  "พระอาทิตย์ตก": "sunset golden hour warm glow",
  "พระอาทิตย์ขึ้น": "sunrise morning fresh golden soft",
  "กลางคืน": "night dark moody city lights",
  "กลางวัน": "daylight bright airy outdoor",
  "เช้าตรู่": "early morning fog soft light",

  // Sensory / abstract
  "ร้อน": "warm heat summer desert",
  "เย็น": "cool cold winter minimal blue",
  "นุ่ม": "soft texture gentle light",
  "แข็ง": "hard sharp structured geometric",
  "หนัก": "heavy dark dense dramatic",
  "เบา": "light airy minimal white",
  "เร็ว": "fast speed motion dynamic",
  "ช้า": "slow calm peaceful minimal",
  "ใหม่": "fresh new modern clean",
  "เก่า": "aged vintage worn nostalgic",
};

// ============================================================
// SECTION 7: THAI GEN Z SLANG (ศัพท์คนไทยยุคใหม่)
// ============================================================
const genZMap = {
  // กลุ่ม "ดีมาก / สวยมาก / โดดเด่น"
  "ปัง":           "bold striking stunning impactful",
  "ปังมาก":        "very bold striking vivid",
  "ปังโปรย":       "maximalist bold colorful striking",
  "สุดปัง":        "ultimate bold dramatic stunning",
  "ต๊าซ":          "stunning dramatic wow factor",
  "จึ้ง":          "captivating gripping intense",
  "เวิร์ค":        "clean effective functional aesthetic",
  "โอเว่อร์":      "maximalist over-the-top dramatic",
  "ห้าดาว":        "premium polished refined luxury",
  "ทำได้ยังไง":    "extraordinary remarkable stunning detail",
  "ปู้ยี้ปู้ยำ":   "eclectic maximalist layered busy",
  "เกินไป":        "bold dramatic maximalist vivid",
  "ว้าว":          "wow striking impactful vivid",
  "โคตรดี":        "very good bold striking clean",
  "เทพ":           "masterful refined detailed premium",
  "สุดยอด":        "excellent refined polished premium",
  "เลิศ":          "elegant refined sophisticated luxury",
  "เริ่ด":         "fabulous bold dramatic chic",

  // กลุ่ม "บรรยากาศ / vibe / ฟีล"
  "วิบ":           "vibe atmospheric mood aesthetic",
  "vibe ดี":       "good vibes warm inviting pleasant",
  "ฟีล":           "feeling atmosphere mood tone",
  "ฟีลดี":         "feel-good warm positive uplifting",
  "ฟีลดาร์ค":      "dark moody atmospheric shadow",
  "ฟีลอาร์ต":      "artistic creative gallery aesthetic",
  "ชิลล์":         "chill relaxed calm laid-back",
  "ชิล":           "chill casual relaxed soft",
  "อินดี้":        "indie alternative raw authentic",
  "ไฮบาเออ":       "high vibes energetic euphoric bright",
  "โลว์คีย์":      "low-key subtle understated quiet",
  "ไฮคีย์":        "high-key bold expressive vivid",
  "อาร์ตๆ":        "artistic creative unconventional gallery",
  "เก๋":           "stylish chic clever unique",
  "เนี้ยบ":        "neat precise clean polished",
  "ปราณีต":        "meticulous detailed refined crafted",
  "ลีน":           "lean clean minimal refined",
  "สมูธ":          "smooth fluid clean polished",
  "ซึ้ง":          "touching emotional heartfelt warm",
  "กินใจ":         "touching emotional resonant warm",
  "โดนใจ":         "resonant appealing striking relatable",

  // กลุ่ม "เท่ / ดาร์ค / มีสไตล์"
  "เท่":           "cool stylish composed effortless",
  "แบด":           "badass bold edgy raw",
  "เดือด":         "intense fiery energetic dynamic",
  "ดิบ":           "raw gritty rough authentic",
  "ดาร์ค":         "dark moody shadow contrast",
  "แซ่บ":          "bold spicy vibrant striking",
  "เผ็ด":          "fierce bold sharp vivid",
  "แรง":           "powerful strong bold impactful",
  "ร้อนแรง":       "hot intense passionate dynamic",
  "โหด":           "fierce intense raw powerful",
  "มึน":           "dazed dreamy hazy blur soft",
  "เก๋ไก๋":        "charming quirky unique playful",
  "สตรองมาก":      "very strong bold commanding powerful",
  "คูล":           "cool calm composed stylish",
  "สวยแบบเจ็บ":    "painfully beautiful dramatic stunning contrast",
  "โหดมาก":        "very fierce intense dark dramatic",
  "คมมาก":         "sharp precise clean striking",
  "คม":            "sharp clean precise minimal",

  // กลุ่ม "หวาน / น่ารัก / อ่อนหวาน"
  "คิ้วท์":        "cute kawaii soft pastel adorable",
  "แบ๊ว":          "cute sweet soft pastel girly",
  "หวานแหวว":      "very sweet soft romantic pastel",
  "แบบเด็กๆ":      "childlike playful colorful innocent",
  "มอเตะ":         "moe cute soft kawaii pastel",
  "โมเอะ":         "moe anime soft cute kawaii",
  "บิ้วตี้":       "beauty soft glow feminine elegant",
  "เกิร์ลลี่":     "girly feminine soft pink floral",
  "บับเบิ้ล":      "bubbly light fun pastel playful",
  "น่ารักมาก":     "very cute adorable soft pastel",
  "เมะ":           "cute informal casual soft",
  "ออ่อน":         "soft gentle delicate light",

  // กลุ่ม "ฮีลลิ่ง / ชาร์จพลัง / รีเซ็ต"
  "ฮีลลิ่ง":       "healing calm peaceful serene nature",
  "ชาร์จพลัง":     "energizing refreshing uplifting nature",
  "รีแล็กซ์":      "relaxing calm soft peaceful",
  "ดีท็อกซ์":      "detox clean minimal nature green",
  "เติมพลัง":      "recharge fresh energizing uplifting",
  "หายใจหายคอ":    "breathe open space peaceful minimal",
  "หลุดโลก":       "escapism dreamlike surreal fantasy",
  "รีเซ็ต":        "reset clean minimal white fresh",
  "เยียวยา":       "healing soothing calm warm soft",
  "อ่อนพลัง":      "gentle soft calm quiet",

  // กลุ่ม "ใหม่ / เก๋ / ทันยุค"
  "เฟี้ยว":        "flashy eye-catching vivid bold",
  "เก๋มาก":        "very stylish clever unique chic",
  "เอาอยู่":       "effortless composed calm confident",
  "กวนๆ":          "quirky playful fun irreverent",
  "แซ่บนั้ว":      "bold intense vivid striking",
  "จัดเต็ม":       "full-on maximalist bold detailed",
  "สุดๆ":          "extreme intense vivid dramatic",
  "ขั้นสุด":       "ultimate extreme maximal bold",
  "อลังการ":       "grand spectacular ornate elaborate",
  "อลังการงานสร้าง": "grand epic spectacular elaborate",
  "เบิ้ม":         "big bold large impactful grand",
  "ยิ่งใหญ่":      "grand epic powerful commanding",
  "ไม่ธรรมดา":     "extraordinary unique unconventional remarkable",
  "เหนือระดับ":    "above average premium refined upscale",
};

// ============================================================
// COMBINED DATABASE
// ============================================================
const briefDatabase = {
  ...moodMap,
  ...styleMap,
  ...colorMap,
  ...placeMap,
  ...industryMap,
  ...vagueBriefMap,
  ...genZMap,
};

// ============================================================
// TRANSLATE FUNCTION
// รับ brief text → คืน array ของ Unsplash search terms
// ============================================================
function translateBrief(text) {
  if (!text || text.trim() === '') return { keyword: '', unknownWords: [] };

  const input     = text.toLowerCase().trim();
  const foundTerms  = new Set();
  const matchedKeys = new Set();

  // Step 1: substring-match each database key against the full input
  for (const [key, value] of Object.entries(briefDatabase)) {
    if (input.includes(key.toLowerCase())) {
      matchedKeys.add(key.toLowerCase());
      value.split(' ').forEach(term => foundTerms.add(term));
    }
  }

  // Step 2: detect unknown tokens (space-separated words not covered by any match)
  const unknownWords = input
    .split(/\s+/)
    .filter(word => word.length > 1)
    .filter(word => ![...matchedKeys].some(key => key.includes(word) || word.includes(key)));

  // Step 3: fallback — if nothing matched, use raw words as the keyword
  if (foundTerms.size === 0) {
    input.split(/\s+/).forEach(word => {
      if (word.length > 2) foundTerms.add(word);
    });
  }

  const keyword = [...foundTerms].slice(0, 5).join(' ');
  return { keyword, unknownWords };
}

// ============================================================
// BUILD UNSPLASH QUERY
// รับ brief text → คืน query string สำหรับส่งไป Unsplash
// ============================================================
function buildUnsplashQuery(briefText, maxTerms = 4) {
  const { keyword } = translateBrief(briefText);
  return keyword.split(' ').slice(0, maxTerms).join(' ');
}

// ============================================================
// GET MOOD TAGS (แสดงให้ user เห็นว่าระบบตีความว่าอะไร)
// ============================================================
function getMoodTags(briefText) {
  const input = briefText.toLowerCase().trim();
  const tags = [];

  for (const [key, value] of Object.entries(briefDatabase)) {
    if (input.includes(key.toLowerCase())) {
      tags.push(key); // แสดง original keyword ที่ match ให้ user เห็น
    }
  }

  return tags.slice(0, 6); // max 6 tags
}

