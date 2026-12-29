/**
 * The products on the site. This is the file to edit for texts, pictures and shop links.
 *
 * LINKS: paste the product page address between the quotes of amazon and noon, one per size or pack.
 * A button without a link shows "Link coming soon" and can't be clicked. `pnpm links` lists what is missing.
 */
export type Variant = { title: string; image?: string; amazon: string; noon: string };
export type Product = {
  slug: string; category: "hair-care" | "pain-relief" | "wellness"; tags: string[]; option?: "Size" | "Pack";
  title: string; titleAr: string; tagline: string; taglineAr: string; intro: string; introAr: string;
  points: string[]; pointsAr: string[]; howTo: string; howToAr: string; images: string[]; variants: Variant[];
};

export const CATEGORIES = [
  { slug: "hair-care", name: "Hair Care" },
  { slug: "pain-relief", name: "Pain Relief" },
  { slug: "wellness", name: "Wellness" },
] as const;

export const PRODUCTS: Product[] = [
  {
    slug: "neem-hair-care-kit", category: "hair-care", tags: ["neem", "kit", "dandruff", "hair fall"],
    title: "Neem Seed Kernel Hair Care Kit", titleAr: "طقم العناية بالشعر ببذور النيم",
    tagline: "Shampoo, conditioner and serum", taglineAr: "شامبو وبلسم وسيروم",
    intro: "The full neem routine in one box: cleanse, condition, then feed the roots.",
    introAr: "روتين النيم الكامل في علبة واحدة: تنظيف، ثم ترطيب، ثم تغذية الجذور.",
    points: ["150 ml shampoo, 150 ml conditioner and 30 ml serum", "Helps with dandruff and hair fall", "Boxed and ready to gift"],
    pointsAr: ["شامبو 150 مل وبلسم 150 مل وسيروم 30 مل", "يساعد على التخلص من القشرة وتقليل تساقط الشعر", "علبة جاهزة للإهداء"],
    howTo: "Shampoo and condition two or three times a week. Use the serum on a clean, dry scalp.",
    howToAr: "استخدم الشامبو والبلسم مرتين أو ثلاث مرات أسبوعيًا، والسيروم على فروة رأس نظيفة وجافة.",
    images: ["neem-kit-1", "neem-kit-2", "neem-kit-3"],
    variants: [
      { title: "", amazon: "", noon: "" },
    ],
  },
  {
    slug: "neem-shampoo", category: "hair-care", tags: ["neem", "shampoo", "dandruff", "hair fall"], option: "Size",
    title: "Neem Seed Kernel Shampoo", titleAr: "شامبو بذور النيم",
    tagline: "For dandruff and hair fall", taglineAr: "للقشرة وتساقط الشعر",
    intro: "A daily-gentle shampoo built on neem seed kernel extract, for a cleaner and calmer scalp.",
    introAr: "شامبو لطيف بخلاصة لب بذور النيم، لفروة رأس أنظف وأكثر راحة.",
    points: ["Helps reduce dandruff and flakes", "Supports stronger roots", "Leaves hair soft, not stripped"],
    pointsAr: ["يساعد على تقليل القشرة", "يدعم جذورًا أقوى", "يترك الشعر ناعمًا دون جفاف"],
    howTo: "Massage into wet hair and scalp, leave for a minute, then rinse well.",
    howToAr: "دلّك الشعر وفروة الرأس المبللين، واتركه دقيقة، ثم اشطف جيدًا.",
    images: ["neem-shampoo-300", "neem-shampoo-150", "neem-shampoo-benefits", "neem-shampoo-howto"],
    variants: [
      { title: "300 ml", image: "neem-shampoo-300", amazon: "", noon: "" },
      { title: "150 ml", image: "neem-shampoo-150", amazon: "", noon: "" },
    ],
  },
  {
    slug: "neem-conditioner", category: "hair-care", tags: ["neem", "conditioner", "frizz"], option: "Size",
    title: "Neem Seed Kernel Conditioner", titleAr: "بلسم بذور النيم",
    tagline: "Softer, smoother lengths", taglineAr: "شعر أنعم وأكثر سلاسة",
    intro: "A herbal conditioner that smooths frizz and strengthens dry lengths after every wash.",
    introAr: "بلسم عشبي يهدّئ التجعد ويقوّي الأطراف الجافة بعد كل غسلة.",
    points: ["Smooths frizz", "Helps strengthen dry hair", "Rinses clean without weight"],
    pointsAr: ["يهدّئ التجعد", "يساعد على تقوية الشعر الجاف", "يُشطف بسهولة دون أن يثقل الشعر"],
    howTo: "After shampoo, spread through the lengths, wait two minutes and rinse.",
    howToAr: "بعد الشامبو، وزّعه على أطراف الشعر، وانتظر دقيقتين ثم اشطف.",
    images: ["neem-conditioner-300", "neem-conditioner-150", "neem-conditioner-back"],
    variants: [
      { title: "300 ml", image: "neem-conditioner-300", amazon: "", noon: "" },
      { title: "150 ml", image: "neem-conditioner-150", amazon: "", noon: "" },
    ],
  },
  {
    slug: "neem-hair-serum", category: "hair-care", tags: ["neem", "serum", "hair fall", "ginseng"],
    title: "Neem Hair Growth Serum with Ginseng & B5", titleAr: "سيروم نمو الشعر بالنيم والجنسنغ وفيتامين B5",
    tagline: "Leave-in care for the roots", taglineAr: "عناية يومية للجذور",
    intro: "A light leave-in serum with neem seed kernel, ginseng and vitamin B5 for thinning areas.",
    introAr: "سيروم خفيف يُترك على الفروة، بخلاصة النيم والجنسنغ وفيتامين B5 للمناطق الخفيفة.",
    points: ["Neem seed kernel, ginseng and vitamin B5", "Absorbs without grease", "Dropper bottle for exact use"],
    pointsAr: ["بذور النيم والجنسنغ وفيتامين B5", "يُمتص دون أثر دهني", "قطّارة لاستخدام دقيق"],
    howTo: "Apply a few drops to a clean, dry scalp and massage in. Do not rinse.",
    howToAr: "ضع بضع قطرات على فروة رأس نظيفة وجافة ودلّك. لا تشطف.",
    images: ["neem-serum-1", "neem-serum-2", "neem-serum-3", "neem-serum-4"],
    variants: [
      { title: "30 ml", amazon: "", noon: "" },
    ],
  },
  {
    slug: "red-heat-60ml", category: "pain-relief", tags: ["pain", "joint", "muscle", "back", "oil"], option: "Pack",
    title: "Red Heat Pain Relief Oil 60 ml", titleAr: "زيت ريد هيت لتخفيف الآلام 60 مل",
    tagline: "Warming oil for joints and muscles", taglineAr: "زيت دافئ للمفاصل والعضلات",
    intro: "A warming ayurvedic oil for tired joints and muscles: back, neck, shoulders, knees and calves.",
    introAr: "زيت أيورفيدي دافئ للمفاصل والعضلات المتعبة: الظهر والرقبة والكتفين والركبتين والساقين.",
    points: ["Warming blend of ayurvedic herbs", "For joint and muscular aches", "Eases a stiff back, neck and shoulders", "For external use only"],
    pointsAr: ["مزيج دافئ من الأعشاب الأيورفيدية", "لآلام المفاصل والعضلات", "يريح تيبّس الظهر والرقبة والكتفين", "للاستعمال الخارجي فقط"],
    howTo: "Massage a small amount onto the sore area until absorbed. Keep away from eyes and broken skin.",
    howToAr: "دلّك كمية صغيرة على موضع الألم حتى يمتصها الجلد. تجنّب العينين والجلد المجروح.",
    images: ["red-heat-60-cut", "red-heat-60-x3-cut", "red-heat-uses", "red-heat-60-box"],
    variants: [
      { title: "Single", image: "red-heat-60-cut", amazon: "", noon: "" },
      { title: "Pack of 3", image: "red-heat-60-x3-cut", amazon: "", noon: "" },
    ],
  },
  {
    slug: "red-heat-with-free-nabuz", category: "pain-relief", tags: ["pain", "offer", "cold"],
    title: "Red Heat 60 ml + Free Nabuz", titleAr: "ريد هيت 60 مل + نابوز مجانًا",
    tagline: "Relief for body and nose", taglineAr: "راحة للجسم والأنف",
    intro: "Our 60 ml pain relief oil with a 6 ml Nabuz inhaler oil at no extra cost.",
    introAr: "زيت تخفيف الآلام 60 مل مع زيت نابوز للاستنشاق 6 مل دون تكلفة إضافية.",
    points: ["Warming blend of ayurvedic herbs", "For joint and muscular aches", "Eases a stiff back, neck and shoulders", "For external use only"],
    pointsAr: ["مزيج دافئ من الأعشاب الأيورفيدية", "لآلام المفاصل والعضلات", "يريح تيبّس الظهر والرقبة والكتفين", "للاستعمال الخارجي فقط"],
    howTo: "Massage a small amount onto the sore area until absorbed. Keep away from eyes and broken skin.",
    howToAr: "دلّك كمية صغيرة على موضع الألم حتى يمتصها الجلد. تجنّب العينين والجلد المجروح.",
    images: ["red-heat-60-cut", "nabuz-1-cut"],
    variants: [
      { title: "", amazon: "", noon: "" },
    ],
  },
  {
    slug: "nabuz", category: "wellness", tags: ["cold", "headache", "sleep", "nose"], option: "Pack",
    title: "Nabuz Herbal Inhaler Oil", titleAr: "زيت نابوز العشبي للاستنشاق",
    tagline: "For a stuffy nose and headache", taglineAr: "لانسداد الأنف والصداع",
    intro: "A pocket-size ayurvedic oil you breathe in for a stuffy nose, a cold, headache or a stressful day.",
    introAr: "زيت أيورفيدي بحجم الجيب تستنشقه عند انسداد الأنف أو الزكام أو الصداع أو في يوم مرهق.",
    points: ["6 ml bottles that fit any pocket", "Fresh, pleasant scent", "For external use only, from 2 years of age"],
    pointsAr: ["عبوات 6 مل تناسب الجيب", "رائحة منعشة ولطيفة", "للاستعمال الخارجي فقط، من عمر سنتين"],
    howTo: "Rub a drop between thumb and finger and breathe in, or rub onto the chest. Avoid the eyes.",
    howToAr: "افرك قطرة بين الإبهام والسبابة واستنشق، أو دلّك بها الصدر. تجنّب العينين.",
    images: ["nabuz-1-cut", "nabuz-x4-cut", "nabuz-x12-cut", "nabuz-2", "nabuz-3"],
    variants: [
      { title: "Pack of 4", image: "nabuz-x4-cut", amazon: "", noon: "" },
      { title: "Pack of 12", image: "nabuz-x12-cut", amazon: "", noon: "" },
    ],
  },
];
