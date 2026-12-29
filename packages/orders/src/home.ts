import { prisma, type Prisma } from "@imerbela/db";

/** Everything on the home page that the admin can change (Settings > Home page). Texts have an Arabic twin ending in Ar. */
export type HomeCard = { image: string; title: string; titleAr: string; href: string };
export type HomeContent = {
  hero: {
    video: string; videoMobile: string; poster: string; posterMobile: string;
    eyebrow: string; eyebrowAr: string; title: string; titleAr: string; text: string; textAr: string; button: string; buttonAr: string; href: string;
  };
  cards: HomeCard[];
  about: { image: string; title: string; titleAr: string; text: string; textAr: string; goalTitle: string; goalTitleAr: string; goal: string; goalAr: string };
};

const site = (f: string) => `/media/site/${f}`;

export const DEFAULT_HOME: HomeContent = {
  hero: {
    video: site("hero-desktop.mp4"), videoMobile: site("hero-mobile.mp4"), poster: site("hero-desktop.jpg"), posterMobile: site("hero-mobile.jpg"),
    eyebrow: "Collection Royal · No. 01", eyebrowAr: "المجموعة الملكية · رقم 01",
    title: "Where Desert Earth Meets Royal Alchemy", titleAr: "حيث تلتقي أرض الصحراء بالخيمياء الملكية",
    text: "Neem seed kernel hair care and ayurvedic oils for the homes of the Emirates.", textAr: "عناية بالشعر بلبّ بذور النيم وزيوت أيورفيدية لبيوت الإمارات.",
    button: "Explore the collection", buttonAr: "اكتشف المجموعة", href: "/products",
  },
  cards: [
    { image: site("card-rituals.webp"), title: "Royal botanical rituals", titleAr: "طقوس نباتية ملكية", href: "/products" },
    { image: site("card-kit.webp"), title: "Neem seed kernel hair care kit", titleAr: "طقم العناية بالشعر ببذور النيم", href: "/products/neem-hair-care-kit" },
    { image: site("card-serum.webp"), title: "Neem seed kernel serum", titleAr: "سيروم بذور النيم", href: "/products/neem-hair-serum" },
    { image: site("card-relief.webp"), title: "Red Heat relief oils", titleAr: "زيوت ريد هيت لتخفيف الآلام", href: "/products?category=pain-relief" },
  ],
  about: {
    image: site("about.webp"),
    title: "How we started", titleAr: "كيف بدأنا",
    text: "Imerbela was born from a simple observation: modern hair care had forgotten the roots. So we went back to neem, and to the kernel at the heart of its seed.",
    textAr: "وُلدت إيمربيلا من ملاحظة بسيطة: العناية الحديثة بالشعر نسيت الجذور. فعدنا إلى النيم، وإلى اللبّ في قلب بذرته.",
    goalTitle: "Our goal", goalTitleAr: "هدفنا",
    goal: "To bring honest, plant-based care for hair and body to every home in the Emirates.", goalAr: "أن نقدّم عناية صادقة من النباتات للشعر والجسم إلى كل بيت في الإمارات.",
  },
};

export async function getHome(): Promise<HomeContent> {
  const v = ((await prisma.setting.findUnique({ where: { key: "home" } }))?.value ?? {}) as Partial<HomeContent>;
  return { hero: { ...DEFAULT_HOME.hero, ...v.hero }, cards: DEFAULT_HOME.cards.map((c, i) => ({ ...c, ...v.cards?.[i] })), about: { ...DEFAULT_HOME.about, ...v.about } };
}

export async function saveHome(value: HomeContent) {
  const json = value as unknown as Prisma.InputJsonValue;
  await prisma.setting.upsert({ where: { key: "home" }, update: { value: json }, create: { key: "home", value: json } });
}
