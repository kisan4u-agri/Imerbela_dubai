/**
 * Starting catalogue for the Dubai store. Prices are in AED and are PLACEHOLDERS until the
 * real UAE price list is set (Admin > Products). Dealer packs are kept apart from customer packs.
 */
import type { ProductAudience, ProductStatus } from "@prisma/client";

export type SeedVariant = { sku: string; title: string; price: number; was?: number; stock: number; units?: number; min?: number; image?: string; grams?: number; hidden?: boolean; contains?: [sku: string, qty: number, free?: boolean][] };
export type SeedProduct = {
  slug: string; title: string; titleAr: string; tagline: string; taglineAr: string;
  categories: string[]; audience: ProductAudience; status?: ProductStatus; option?: string; tags: string[];
  intro: string; introAr: string; points: string[]; pointsAr: string[]; howTo?: string; howToAr?: string;
  images: string[]; customer: SeedVariant[]; dealer: SeedVariant[];
};

export const CATEGORIES = [
  { slug: "hair-care", name: "Hair Care", nameAr: "العناية بالشعر" },
  { slug: "pain-relief", name: "Pain Relief", nameAr: "تخفيف الآلام" },
  { slug: "wellness", name: "Wellness", nameAr: "العافية" },
  { slug: "skin-care", name: "Skin Care", nameAr: "العناية بالبشرة" },
];

const RED_HEAT = {
  intro: "A warming ayurvedic oil for tired joints and muscles: back, neck, shoulders, knees and calves.",
  introAr: "زيت أيورفيدي دافئ للمفاصل والعضلات المتعبة: الظهر والرقبة والكتفين والركبتين والساقين.",
  points: ["Warming blend of ayurvedic herbs", "For joint and muscular aches", "Eases a stiff back, neck and shoulders", "For external use only"],
  pointsAr: ["مزيج دافئ من الأعشاب الأيورفيدية", "لآلام المفاصل والعضلات", "يريح تيبّس الظهر والرقبة والكتفين", "للاستعمال الخارجي فقط"],
  howTo: "Massage a small amount onto the sore area until absorbed. Keep away from eyes and broken skin.",
  howToAr: "دلّك كمية صغيرة على موضع الألم حتى يمتصها الجلد. تجنّب العينين والجلد المجروح.",
};

const organicShampoo = (slug: string, sku: string, title: string, titleAr: string, tagline: string, taglineAr: string, intro: string, introAr: string, points: string[], pointsAr: string[]): SeedProduct => ({
  slug, title, titleAr, tagline, taglineAr, intro, introAr, points, pointsAr,
  categories: ["hair-care"], audience: "BOTH", status: "DRAFT", option: "Pack", tags: ["organic", "shampoo"], images: [`${slug}-cut`],
  customer: [{ sku: `${sku}-C1`, title: "Single bottle", price: 49, stock: 0, grams: 350 }],
  dealer: [{ sku: `${sku}-D12`, title: "Case of 12", price: 348, stock: 0, units: 12 }],
});

export const PRODUCTS: SeedProduct[] = [
  {
    slug: "neem-hair-care-kit", title: "Neem Seed Kernel Hair Care Kit", titleAr: "طقم العناية بالشعر ببذور النيم",
    tagline: "Shampoo, conditioner and serum", taglineAr: "شامبو وبلسم وسيروم",
    categories: ["hair-care"], audience: "CUSTOMER_ONLY", tags: ["neem", "kit", "dandruff", "hair fall"],
    intro: "The full neem routine in one box: cleanse, condition, then feed the roots.", introAr: "روتين النيم الكامل في علبة واحدة: تنظيف، ثم ترطيب، ثم تغذية الجذور.",
    points: ["150 ml shampoo, 150 ml conditioner and 30 ml serum", "Helps with dandruff and hair fall", "Boxed and ready to gift"],
    pointsAr: ["شامبو 150 مل وبلسم 150 مل وسيروم 30 مل", "يساعد على التخلص من القشرة وتقليل تساقط الشعر", "علبة جاهزة للإهداء"],
    howTo: "Shampoo and condition two or three times a week. Use the serum on a clean, dry scalp.", howToAr: "استخدم الشامبو والبلسم مرتين أو ثلاث مرات أسبوعيًا، والسيروم على فروة رأس نظيفة وجافة.",
    images: ["neem-kit-1", "neem-kit-2", "neem-kit-3"],
    customer: [{ sku: "KIT-NEEM", title: "Default", price: 119, was: 132, stock: 0, grams: 450, contains: [["NSH-150", 1], ["NCO-150", 1], ["NSE-30", 1]] }],
    dealer: [],
  },
  {
    slug: "neem-shampoo", title: "Neem Seed Kernel Shampoo", titleAr: "شامبو بذور النيم",
    tagline: "For dandruff and hair fall", taglineAr: "للقشرة وتساقط الشعر",
    categories: ["hair-care"], audience: "BOTH", option: "Size", tags: ["neem", "shampoo", "dandruff", "hair fall"],
    intro: "A daily-gentle shampoo built on neem seed kernel extract, for a cleaner and calmer scalp.", introAr: "شامبو لطيف بخلاصة لب بذور النيم، لفروة رأس أنظف وأكثر راحة.",
    points: ["Helps reduce dandruff and flakes", "Supports stronger roots", "Leaves hair soft, not stripped"], pointsAr: ["يساعد على تقليل القشرة", "يدعم جذورًا أقوى", "يترك الشعر ناعمًا دون جفاف"],
    howTo: "Massage into wet hair and scalp, leave for a minute, then rinse well.", howToAr: "دلّك الشعر وفروة الرأس المبللين، واتركه دقيقة، ثم اشطف جيدًا.",
    images: ["neem-shampoo-300", "neem-shampoo-150", "neem-shampoo-benefits", "neem-shampoo-howto"],
    customer: [{ sku: "NSH-300", title: "300 ml", price: 59, stock: 80, grams: 350, image: "neem-shampoo-300" }, { sku: "NSH-150", title: "150 ml", price: 35, stock: 120, grams: 200, image: "neem-shampoo-150" }],
    dealer: [
      { sku: "NSH-150-D12", title: "150 ml, case of 12", price: 252, stock: 40, units: 12, image: "neem-shampoo-150" },
      { sku: "NSH-300-D12", title: "300 ml, case of 12", price: 432, stock: 40, units: 12, image: "neem-shampoo-300" },
      { sku: "NSH-300-D24", title: "300 ml, case of 24", price: 816, stock: 25, units: 24, image: "neem-shampoo-300" },
    ],
  },
  {
    slug: "neem-conditioner", title: "Neem Seed Kernel Conditioner", titleAr: "بلسم بذور النيم",
    tagline: "Softer, smoother lengths", taglineAr: "شعر أنعم وأكثر سلاسة",
    categories: ["hair-care"], audience: "BOTH", option: "Size", tags: ["neem", "conditioner", "frizz"],
    intro: "A herbal conditioner that smooths frizz and strengthens dry lengths after every wash.", introAr: "بلسم عشبي يهدّئ التجعد ويقوّي الأطراف الجافة بعد كل غسلة.",
    points: ["Smooths frizz", "Helps strengthen dry hair", "Rinses clean without weight"], pointsAr: ["يهدّئ التجعد", "يساعد على تقوية الشعر الجاف", "يُشطف بسهولة دون أن يثقل الشعر"],
    howTo: "After shampoo, spread through the lengths, wait two minutes and rinse.", howToAr: "بعد الشامبو، وزّعه على أطراف الشعر، وانتظر دقيقتين ثم اشطف.",
    images: ["neem-conditioner-300", "neem-conditioner-150", "neem-conditioner-back"],
    customer: [{ sku: "NCO-300", title: "300 ml", price: 55, stock: 80, grams: 350, image: "neem-conditioner-300" }, { sku: "NCO-150", title: "150 ml", price: 32, stock: 120, grams: 200, image: "neem-conditioner-150" }],
    dealer: [
      { sku: "NCO-150-D12", title: "150 ml, case of 12", price: 228, stock: 40, units: 12, image: "neem-conditioner-150" },
      { sku: "NCO-300-D12", title: "300 ml, case of 12", price: 396, stock: 40, units: 12, image: "neem-conditioner-300" },
      { sku: "NCO-300-D24", title: "300 ml, case of 24", price: 744, stock: 25, units: 24, image: "neem-conditioner-300" },
    ],
  },
  {
    slug: "neem-hair-serum", title: "Neem Hair Growth Serum with Ginseng & B5", titleAr: "سيروم نمو الشعر بالنيم والجنسنغ وفيتامين B5",
    tagline: "Leave-in care for the roots", taglineAr: "عناية يومية للجذور",
    categories: ["hair-care"], audience: "BOTH", option: "Size", tags: ["neem", "serum", "hair fall", "ginseng"],
    intro: "A light leave-in serum with neem seed kernel, ginseng and vitamin B5 for thinning areas.", introAr: "سيروم خفيف يُترك على الفروة، بخلاصة النيم والجنسنغ وفيتامين B5 للمناطق الخفيفة.",
    points: ["Neem seed kernel, ginseng and vitamin B5", "Absorbs without grease", "Dropper bottle for exact use"], pointsAr: ["بذور النيم والجنسنغ وفيتامين B5", "يُمتص دون أثر دهني", "قطّارة لاستخدام دقيق"],
    howTo: "Apply a few drops to a clean, dry scalp and massage in. Do not rinse.", howToAr: "ضع بضع قطرات على فروة رأس نظيفة وجافة ودلّك. لا تشطف.",
    images: ["neem-serum-1", "neem-serum-2", "neem-serum-3", "neem-serum-4"],
    customer: [{ sku: "NSE-30", title: "30 ml", price: 65, stock: 100, grams: 60 }],
    dealer: [{ sku: "NSE-30-D12", title: "30 ml, box of 12", price: 468, stock: 30, units: 12 }, { sku: "NSE-30-D48", title: "30 ml, carton of 48", price: 1728, stock: 12, units: 48 }],
  },
  {
    slug: "red-heat-60ml", title: "Red Heat Pain Relief Oil 60 ml", titleAr: "زيت ريد هيت لتخفيف الآلام 60 مل",
    tagline: "Warming oil for joints and muscles", taglineAr: "زيت دافئ للمفاصل والعضلات",
    categories: ["pain-relief"], audience: "BOTH", option: "Pack", tags: ["pain", "joint", "muscle", "back", "oil"], ...RED_HEAT,
    images: ["red-heat-60-cut", "red-heat-60-x3-cut", "red-heat-uses", "red-heat-60-box"],
    customer: [{ sku: "RH60-1", title: "Single", price: 39, stock: 150, grams: 120, image: "red-heat-60-cut" }, { sku: "RH60-3", title: "Pack of 3", price: 105, was: 117, stock: 50, grams: 360, image: "red-heat-60-x3-cut" }],
    dealer: [{ sku: "RH60-D12", title: "Box of 12", price: 276, stock: 60, units: 12, image: "red-heat-60-x3-cut" }, { sku: "RH60-D48", title: "Carton of 48", price: 1008, stock: 20, units: 48, image: "red-heat-60-x3-cut" }],
  },
  {
    slug: "red-heat-with-free-nabuz", title: "Red Heat 60 ml + Free Nabuz", titleAr: "ريد هيت 60 مل + نابوز مجانًا",
    tagline: "Relief for body and nose", taglineAr: "راحة للجسم والأنف",
    categories: ["pain-relief", "wellness"], audience: "CUSTOMER_ONLY", tags: ["pain", "offer", "cold"], ...RED_HEAT,
    intro: "Our 60 ml pain relief oil with a 6 ml Nabuz inhaler oil at no extra cost.", introAr: "زيت تخفيف الآلام 60 مل مع زيت نابوز للاستنشاق 6 مل دون تكلفة إضافية.",
    images: ["red-heat-60-cut", "nabuz-1-cut"],
    customer: [{ sku: "RH60-NBZ", title: "Default", price: 39, stock: 0, grams: 140, contains: [["RH60-1", 1], ["NBZ-1", 1, true]] }],
    dealer: [],
  },
  {
    slug: "red-heat-20ml", title: "Red Heat Pain Relief Oil 20 ml", titleAr: "زيت ريد هيت لتخفيف الآلام 20 مل",
    tagline: "Travel size for the counter", taglineAr: "حجم السفر لواجهة المتجر",
    categories: ["pain-relief"], audience: "DEALER_ONLY", option: "Pack", tags: ["pain", "travel", "counter"], ...RED_HEAT,
    images: ["red-heat-20-x2-cut", "red-heat-20-x6-cut", "red-heat-20-bottle-cut", "red-heat-20-box"],
    customer: [],
    dealer: [{ sku: "RH20-D24", title: "Counter box of 24", price: 264, stock: 50, units: 24, image: "red-heat-20-x6-cut" }, { sku: "RH20-D96", title: "Carton of 96", price: 960, stock: 15, units: 96, image: "red-heat-20-x6-cut" }],
  },
  {
    slug: "nabuz", title: "Nabuz Herbal Inhaler Oil", titleAr: "زيت نابوز العشبي للاستنشاق",
    tagline: "For a stuffy nose and headache", taglineAr: "لانسداد الأنف والصداع",
    categories: ["wellness"], audience: "BOTH", option: "Pack", tags: ["cold", "headache", "sleep", "nose"],
    intro: "A pocket-size ayurvedic oil you breathe in for a stuffy nose, a cold, headache or a stressful day.", introAr: "زيت أيورفيدي بحجم الجيب تستنشقه عند انسداد الأنف أو الزكام أو الصداع أو في يوم مرهق.",
    points: ["6 ml bottles that fit any pocket", "Fresh, pleasant scent", "For external use only, from 2 years of age"], pointsAr: ["عبوات 6 مل تناسب الجيب", "رائحة منعشة ولطيفة", "للاستعمال الخارجي فقط، من عمر سنتين"],
    howTo: "Rub a drop between thumb and finger and breathe in, or rub onto the chest. Avoid the eyes.", howToAr: "افرك قطرة بين الإبهام والسبابة واستنشق، أو دلّك بها الصدر. تجنّب العينين.",
    images: ["nabuz-1-cut", "nabuz-x4-cut", "nabuz-x12-cut", "nabuz-2", "nabuz-3"],
    customer: [
      { sku: "NBZ-4", title: "Pack of 4", price: 35, stock: 90, grams: 60, image: "nabuz-x4-cut" }, { sku: "NBZ-12", title: "Pack of 12", price: 89, was: 105, stock: 60, grams: 180, image: "nabuz-x12-cut" },
      { sku: "NBZ-1", title: "Single 6 ml (free gift)", price: 0, stock: 200, hidden: true },
    ],
    dealer: [{ sku: "NBZ-D48", title: "Box of 48", price: 240, stock: 40, units: 48, image: "nabuz-x12-cut" }, { sku: "NBZ-D144", title: "Carton of 144", price: 648, stock: 15, units: 144, image: "nabuz-x12-cut" }],
  },
  // Products that are drafts on imerbela.com too. Set them Active in the admin to start selling.
  organicShampoo("moringa-shampoo", "MOR", "Moringa Shampoo", "شامبو المورينجا", "Strength and shine", "قوة ولمعان", "Moringa seed extract, rich in amino acids, for stronger and shinier hair.", "خلاصة بذور المورينجا الغنية بالأحماض الأمينية لشعر أقوى وأكثر لمعانًا.", ["Moringa seed extract", "Adds shine and softness"], ["خلاصة بذور المورينجا", "يضيف لمعانًا ونعومة"]),
  organicShampoo("hibiscus-shampoo", "HIB", "Hibiscus Shampoo", "شامبو الكركديه", "Conditioning wash", "غسول مرطّب", "Hibiscus flower extract conditions while it cleans, for a velvety feel.", "خلاصة زهرة الكركديه ترطّب الشعر أثناء التنظيف لملمس مخملي.", ["Hibiscus flower extract", "Soft, conditioned feel"], ["خلاصة زهرة الكركديه", "ملمس ناعم ومرطّب"]),
  organicShampoo("curry-leaf-shampoo", "CUR", "Curry Leaf Shampoo", "شامبو أوراق الكاري", "For hair fall", "لتساقط الشعر", "Curry leaf extract with antioxidants that care for the scalp and roots.", "خلاصة أوراق الكاري بمضادات الأكسدة للعناية بالفروة والجذور.", ["Curry leaf extract", "Cares for weak roots"], ["خلاصة أوراق الكاري", "عناية بالجذور الضعيفة"]),
  organicShampoo("fenugreek-shampoo", "FEN", "Fenugreek Shampoo", "شامبو الحلبة", "For dandruff", "للقشرة", "Fenugreek and black seed extracts for flakes, itch and a dry scalp.", "خلاصة الحلبة والحبة السوداء للقشرة والحكة وجفاف الفروة.", ["Fenugreek and black seed", "For a flaky, dry scalp"], ["الحلبة والحبة السوداء", "لفروة جافة ومتقشّرة"]),
  organicShampoo("argania-conditioner", "ARG", "Argania Conditioner", "بلسم الأركان", "Repair and nourishment", "ترميم وتغذية", "Argan kernel oil and keratin protein to smooth and repair damaged hair.", "زيت الأركان وبروتين الكيراتين لتنعيم الشعر التالف وترميمه.", ["Argan oil and keratin protein", "Smooths damaged lengths"], ["زيت الأركان وبروتين الكيراتين", "ينعّم الأطراف التالفة"]),
  { ...organicShampoo("sandalwood-facewash", "SAN", "Sandalwood Face Wash", "غسول الوجه بالصندل", "Gentle daily cleanse", "تنظيف يومي لطيف", "Sandalwood extract lifts oil and dirt without drying the skin.", "خلاصة الصندل تزيل الدهون والأوساخ دون تجفيف البشرة.", ["Sandalwood extract", "For daily use"], ["خلاصة الصندل", "للاستخدام اليومي"]), categories: ["skin-care"], tags: ["organic", "face"] },
];

/** Stand-ins so the home page section can be seen. Replace them in the admin under Stores. */
export const SAMPLE_STORES = [
  { name: "Sample pharmacy", nameAr: "صيدلية تجريبية", emirateCode: "DXB", area: "Deira" },
  { name: "Sample salon", nameAr: "صالون تجريبي", emirateCode: "DXB", area: "Jumeirah" },
  { name: "Sample beauty store", nameAr: "متجر تجميل تجريبي", emirateCode: "AUH", area: "Al Reem Island" },
  { name: "Sample supermarket", nameAr: "سوبرماركت تجريبي", emirateCode: "SHJ", area: "Al Majaz" },
];
