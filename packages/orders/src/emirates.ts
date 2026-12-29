export const EMIRATES: { code: string; name: string; nameAr: string }[] = [
  { code: "DXB", name: "Dubai", nameAr: "دبي" },
  { code: "AUH", name: "Abu Dhabi", nameAr: "أبوظبي" },
  { code: "SHJ", name: "Sharjah", nameAr: "الشارقة" },
  { code: "AJM", name: "Ajman", nameAr: "عجمان" },
  { code: "UAQ", name: "Umm Al Quwain", nameAr: "أم القيوين" },
  { code: "RAK", name: "Ras Al Khaimah", nameAr: "رأس الخيمة" },
  { code: "FUJ", name: "Fujairah", nameAr: "الفجيرة" },
];

export const isEmirate = (code: string) => EMIRATES.some((e) => e.code === code);
export const emirateName = (code: string | null | undefined, lang: string = "en") => {
  const e = EMIRATES.find((x) => x.code === code);
  return e ? (lang === "ar" ? e.nameAr : e.name) : (code ?? "");
};
