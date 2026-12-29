/** Texts, pictures and contact details of the site. Texts have an Arabic twin ending in Ar. Files live in public/media/site. */
const site = (f: string) => `/media/site/${f}`;

/** Leave a field empty to hide it. whatsapp: digits only, with the country code, such as 971501234567. */
export const CONTACT = { email: "support@imerbela.com", phone: "", whatsapp: "" };

export const HERO = {
  video: site("hero-desktop.mp4"), videoMobile: site("hero-mobile.mp4"), poster: site("hero-desktop.jpg"), posterMobile: site("hero-mobile.jpg"),
  eyebrow: "Collection Royal · No. 01", eyebrowAr: "المجموعة الملكية · رقم 01",
  title: "Where Desert Earth Meets Royal Alchemy", titleAr: "حيث تلتقي أرض الصحراء بالخيمياء الملكية",
  text: "Neem seed kernel hair care and ayurvedic oils for the homes of the Emirates.", textAr: "عناية بالشعر بلبّ بذور النيم وزيوت أيورفيدية لبيوت الإمارات.",
  button: "Explore the collection", buttonAr: "اكتشف المجموعة", href: "/products",
};

export const CARDS = [
  { image: site("card-rituals.webp"), title: "Royal botanical rituals", titleAr: "طقوس نباتية ملكية", href: "/products" },
  { image: site("card-kit.webp"), title: "Neem seed kernel hair care kit", titleAr: "طقم العناية بالشعر ببذور النيم", href: "/products/neem-hair-care-kit" },
  { image: site("card-serum.webp"), title: "Neem seed kernel serum", titleAr: "سيروم بذور النيم", href: "/products/neem-hair-serum" },
  { image: site("card-relief.webp"), title: "Red Heat relief oils", titleAr: "زيوت ريد هيت لتخفيف الآلام", href: "/products?category=pain-relief" },
];

export const ABOUT = {
  image: site("about.webp"),
  title: "How we started", titleAr: "كيف بدأنا",
  text: "Imerbela was born from a simple observation: modern hair care had forgotten the roots. So we went back to neem, and to the kernel at the heart of its seed.",
  textAr: "وُلدت إيمربيلا من ملاحظة بسيطة: العناية الحديثة بالشعر نسيت الجذور. فعدنا إلى النيم، وإلى اللبّ في قلب بذرته.",
  goalTitle: "Our goal", goalTitleAr: "هدفنا",
  goal: "To bring honest, plant-based care for hair and body to every home in the Emirates.", goalAr: "أن نقدّم عناية صادقة من النباتات للشعر والجسم إلى كل بيت في الإمارات.",
};

/** SAMPLES: replace with the real shops before the site goes public. With an empty list the section disappears. map: a Google Maps link, optional. */
export const STORES: { name: string; nameAr: string; area: string; areaAr: string; phone?: string; map?: string }[] = [
  { name: "Sample pharmacy", nameAr: "صيدلية تجريبية", area: "Deira, Dubai", areaAr: "ديرة، دبي" },
  { name: "Sample salon", nameAr: "صالون تجريبي", area: "Jumeirah, Dubai", areaAr: "جميرا، دبي" },
  { name: "Sample beauty store", nameAr: "متجر تجميل تجريبي", area: "Al Reem Island, Abu Dhabi", areaAr: "جزيرة الريم، أبوظبي" },
  { name: "Sample supermarket", nameAr: "سوبرماركت تجريبي", area: "Al Majaz, Sharjah", areaAr: "المجاز، الشارقة" },
];
