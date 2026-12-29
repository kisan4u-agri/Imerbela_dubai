import { setLangAction } from "@/lib/actions/lang";
import { getLang } from "@/lib/i18n";

export async function LangSwitch() {
  const ar = (await getLang()) === "ar";
  return (
    <form action={setLangAction}>
      <button className="lang" name="lang" value={ar ? "en" : "ar"} lang={ar ? "en" : "ar"}>{ar ? "English" : "العربية"}</button>
    </form>
  );
}
