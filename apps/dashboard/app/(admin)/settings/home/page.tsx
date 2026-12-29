import { getHome } from "@imerbela/orders";
import { Flash } from "@/components/Flash";
import { MediaField } from "@/components/MediaField";
import { SettingsTabs } from "@/components/SettingsTabs";
import { saveHomeAction } from "@/lib/actions/home";

export const metadata = { title: "Home page" };

/** English and Arabic side by side. An empty Arabic field shows the English text. */
function Pair({ prefix, name, label, values, long }: { prefix: string; name: string; label: string; values: Record<string, string>; long?: boolean }) {
  const input = (k: string, ar: boolean) => {
    const p = { name: `${prefix}-${k}`, defaultValue: values[k], dir: ar ? "rtl" : undefined };
    return <label className="field"><span>{label}{ar ? " in Arabic" : ""}</span>{long ? <textarea rows={3} {...p} /> : <input {...p} />}</label>;
  };
  return <div className="row">{input(name, false)}{input(`${name}Ar`, true)}</div>;
}

export default async function HomeSettings({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const [sp, { hero, cards, about }] = await Promise.all([searchParams, getHome()]);
  const link = (name: string, value: string) => <label className="field"><span>Link</span><input name={name} defaultValue={value} placeholder="/products" /></label>;
  return (
    <>
      <h1>Settings</h1>
      <SettingsTabs active="home" />
      <Flash saved={sp.saved} error={sp.error} />
      <form action={saveHomeAction} className="home-form">
        <section className="panel">
          <h2>Video</h2>
          <div className="media-row">
            <MediaField name="video" kind="video" label="Video for desktop" current={hero.video} hint="1920 × 1080, mp4, best under 10 MB" />
            <MediaField name="videoMobile" kind="video" label="Video for phones" current={hero.videoMobile} hint="1080 × 1920, mp4, best under 10 MB" />
            <MediaField name="poster" kind="image" label="Still for desktop" current={hero.poster} hint="Shown while the video loads" />
            <MediaField name="posterMobile" kind="image" label="Still for phones" current={hero.posterMobile} hint="Shown while the video loads" />
          </div>
          <Pair prefix="hero" name="eyebrow" label="Small line above" values={hero} />
          <Pair prefix="hero" name="title" label="Headline" values={hero} />
          <Pair prefix="hero" name="text" label="Text" values={hero} long />
          <Pair prefix="hero" name="button" label="Button" values={hero} />
          {link("hero-href", hero.href)}
        </section>
        <section className="panel">
          <h2>Cards under the video</h2>
          <div className="card-forms">
            {cards.map((c, i) => (
              <fieldset key={i} className="field">
                <MediaField name={`card${i}`} kind="image" label={`Card ${i + 1} picture`} hint="Portrait, 900 × 1200 or larger" current={c.image} />
                <Pair prefix={`card${i}`} name="title" label="Title" values={c} />
                {link(`card${i}-href`, c.href)}
              </fieldset>
            ))}
          </div>
        </section>
        <section className="panel">
          <h2>How we started</h2>
          <div className="media-row"><MediaField name="aboutImage" kind="image" label="Picture" current={about.image} /></div>
          <Pair prefix="about" name="title" label="Title" values={about} />
          <Pair prefix="about" name="text" label="Text" values={about} long />
          <Pair prefix="about" name="goalTitle" label="Goal title" values={about} />
          <Pair prefix="about" name="goal" label="Goal" values={about} long />
        </section>
        <div className="save-bar"><button className="btn">Save home page</button></div>
      </form>
    </>
  );
}
