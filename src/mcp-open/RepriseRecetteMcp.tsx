import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUpRight, ChefHat, Clock3, Play, Users, X } from 'lucide-react';
import { resolveMcpLocale } from './locale.mjs';

type Recipe = {
  title: string; image_url: string | null; video_url: string | null;
  prep_time_minutes: number | null; servings: number | null; content_locale: string | null;
  instructions: unknown[];
  ingredients: { name: string | null; amount: string | null; unit: string | null; optional: boolean }[];
};
const TEXT = {
  fr: { loading: 'On prépare ta recette…', error: 'Cette recette est indisponible.', home: 'Accueil', eyebrow: 'À TABLE AVEC YUMMEAL', ingredients: 'Ingrédients', steps: 'Préparation', video: 'Voir la vidéo', imageSource: 'Image source : YouTube', app: 'Ouvrir dans Yummeal', ifInstalled: 'si l’app est installée', servings: 'personnes', translation: 'Cette recette est affichée dans une autre langue.', noSteps: 'Les étapes ne sont pas disponibles.', optional: 'facultatif', ctaTitle: 'Continuer avec cette recette', ctaDetail: 'Ouvre cette recette dans l’application Yummeal si elle est installée.', close: 'Réduire le bandeau', recipe: 'Voir la recette' },
  en: { loading: 'Getting your recipe ready…', error: 'This recipe is unavailable.', home: 'Home', eyebrow: 'COOK WITH YUMMEAL', ingredients: 'Ingredients', steps: 'Preparation', video: 'Watch video', imageSource: 'Image source: YouTube', app: 'Open in Yummeal', ifInstalled: 'if installed', servings: 'servings', translation: 'This recipe is displayed in another language.', noSteps: 'Instructions are not available.', optional: 'optional', ctaTitle: 'Continue with this recipe', ctaDetail: 'Open this recipe in the Yummeal app if it is installed.', close: 'Minimize banner', recipe: 'See the recipe' },
  pl: { loading: 'Przygotowujemy Twój przepis…', error: 'Ten przepis jest niedostępny.', home: 'Strona główna', eyebrow: 'GOTUJ Z YUMMEAL', ingredients: 'Składniki', steps: 'Przygotowanie', video: 'Obejrzyj film', imageSource: 'Źródło obrazu: YouTube', app: 'Otwórz w Yummeal', ifInstalled: 'jeśli aplikacja jest zainstalowana', servings: 'porcje', translation: 'Ten przepis jest wyświetlany w innym języku.', noSteps: 'Instrukcje są niedostępne.', optional: 'opcjonalnie', ctaTitle: 'Kontynuuj z tym przepisem', ctaDetail: 'Otwórz ten przepis w aplikacji Yummeal, jeśli jest zainstalowana.', close: 'Zminimalizuj baner', recipe: 'Zobacz przepis' },
  zh: { loading: '正在准备食谱…', error: '无法找到此食谱。', home: '首页', eyebrow: '和 YUMMEAL 一起做饭', ingredients: '食材', steps: '做法', video: '观看视频', imageSource: '图片来源：YouTube', app: '在 Yummeal 中打开', ifInstalled: '需已安装应用', servings: '份', translation: '此食谱暂未提供所选语言版本。', noSteps: '暂无烹饪步骤。', optional: '可选', ctaTitle: '继续查看此食谱', ctaDetail: '仅在已安装 Yummeal 应用时可打开此食谱；网页食谱仍可继续查看。', close: '收起横幅', recipe: '查看食谱' },
};
function https(value: string | null): string | undefined { try { const url = new URL(value ?? ''); return url.protocol === 'https:' ? url.href : undefined; } catch { return undefined; } }
function isYouTubeThumbnail(value: string | undefined): boolean {
  if (!value) return false;
  try { const url = new URL(value); return url.protocol === 'https:' && url.hostname.toLowerCase() === 'i.ytimg.com'; } catch { return false; }
}
function youtubeEmbed(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const url = new URL(value); const host = url.hostname.toLowerCase();
  const id = host === 'youtu.be' ? url.pathname.slice(1) : ['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(host) ? url.searchParams.get('v') : null;
  return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : undefined;
}
function stepText(step: unknown): string { if (typeof step === 'string') return step; if (step && typeof step === 'object') { const x = step as Record<string, unknown>; const value = x.description ?? x.text ?? x.instruction; return typeof value === 'string' ? value : ''; } return ''; }

export default function RepriseRecetteMcp() {
  const lang = useMemo(() => resolveMcpLocale(
    navigator.languages ?? [],
    navigator.language,
    new URLSearchParams(window.location.search).get('lang'),
  ), []);
  const t = TEXT[lang];
  const id = useMemo(() => { try { return decodeURIComponent(window.location.pathname.split('/')[3] ?? ''); } catch { return ''; } }, []);
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [bannerOpen, setBannerOpen] = useState(true);
  useEffect(() => {
    document.documentElement.lang = lang;
    if (!/^[A-Za-z0-9_-]{1,64}$/.test(id)) { setError(true); return; }
    const controller = new AbortController();
    fetch(`/mcp/recipe/${encodeURIComponent(id)}?lang=${lang}`, { signal: controller.signal })
      .then(r => { if (!r.ok) throw new Error('unavailable'); return r.json(); })
      .then(data => { setImageLoaded(false); setRecipe(data); document.title = `${data.title} — Yummeal`; })
      .catch(e => { if (e.name !== 'AbortError') setError(true); });
    return () => controller.abort();
  }, [id, lang]);
  const image = https(recipe?.image_url ?? null); const video = https(recipe?.video_url ?? null);
  const steps = recipe?.instructions?.map(stepText).filter(Boolean) ?? []; const embed = youtubeEmbed(video);
  const appLink = `yummeal://recipe/${encodeURIComponent(id)}`;
  return (
    <main className="min-h-screen bg-[#FFFAF0] pb-44 text-[#333333] sm:pb-40">
      <header className="border-b border-orange-100/70 bg-white/90">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-5 sm:px-8">
          <a href="/" className="flex items-center gap-2.5" aria-label={`${t.home} Yummeal`}>
            <img src="/images/favicon.png" alt="" className="h-10 w-10 rounded-xl" />
            <span className="font-heading text-2xl font-bold tracking-tight text-[#FF8C42]">Yummeal</span>
          </a>
          {recipe && <a href="#recette" className="hidden items-center gap-2 text-sm font-semibold text-[#815c46] hover:text-[#ce6425] sm:flex">{t.recipe}<ArrowDown size={16} aria-hidden="true" /></a>}
        </div>
      </header>
      {error ? <p role="alert" className="mx-auto max-w-6xl px-6 py-20">{t.error}</p> : !recipe ? <p role="status" className="mx-auto max-w-6xl px-6 py-20">{t.loading}</p> : <>
        <section className="mx-auto grid max-w-6xl gap-8 px-5 pb-10 pt-9 sm:px-8 sm:pt-14 md:grid-cols-2 md:items-center md:gap-14 md:pb-16">
          <div className="md:order-2">
            {image ? <><img src={image} alt={recipe.title} onLoad={() => setImageLoaded(true)} onError={() => setImageLoaded(false)} className="aspect-[4/3] w-full rounded-[2rem] object-cover shadow-[0_16px_45px_rgba(114,76,45,0.14)]" />{isYouTubeThumbnail(image) && <p aria-hidden={!imageLoaded} style={{ visibility: imageLoaded ? 'visible' : 'hidden' }} className="mt-2 text-xs text-[#786a60]">{t.imageSource}</p>}</> : <div className="flex aspect-[4/3] items-center justify-center rounded-[2rem] bg-[#ffead9]"><ChefHat size={54} className="text-[#e57b3b]" aria-hidden="true" /></div>}
          </div>
          <div className="md:order-1">
            <p className="mb-4 text-xs font-bold tracking-[0.18em] text-[#c96b32]">{t.eyebrow}</p>
            <h1 className="font-heading text-3xl font-bold leading-tight tracking-tight text-[#2d2926] sm:text-4xl lg:text-5xl">{recipe.title}</h1>
            <div className="mt-6 flex flex-wrap gap-3 text-sm font-medium text-[#695c53]">
              {recipe.prep_time_minutes != null && <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 shadow-sm"><Clock3 size={17} className="text-[#e87c3d]" aria-hidden="true" />{recipe.prep_time_minutes} min</span>}
              {recipe.servings != null && <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 shadow-sm"><Users size={17} className="text-[#e87c3d]" aria-hidden="true" />{recipe.servings} {t.servings}</span>}
            </div>
            {recipe.content_locale && recipe.content_locale !== lang && <p className="mt-4 text-sm text-[#786a60]">{t.translation}</p>}
            <a href="#recette" className="mt-7 inline-flex items-center gap-2 font-semibold text-[#a94814] underline decoration-[#f5b38a] underline-offset-4">{t.recipe}<ArrowDown size={16} aria-hidden="true" /></a>
          </div>
        </section>
        <div id="recette" className="mx-auto grid max-w-6xl scroll-mt-5 gap-6 px-5 sm:px-8 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:gap-8">
          <section className="h-fit rounded-[2rem] bg-white p-6 shadow-[0_12px_35px_rgba(114,76,45,0.07)] sm:p-8">
            <h2 className="font-heading text-2xl font-bold">{t.ingredients}</h2>
            <ul className="mt-6 space-y-4">{recipe.ingredients.map((item, index) => <li key={index} className="flex items-start gap-3 leading-relaxed"><span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#FF8C42]" aria-hidden="true" /><span>{[item.amount, item.unit, item.name].filter(Boolean).join(' ')}{item.optional ? ` (${t.optional})` : ''}</span></li>)}</ul>
          </section>
          <div className="space-y-6">
            <section className="rounded-[2rem] bg-white p-6 shadow-[0_12px_35px_rgba(114,76,45,0.07)] sm:p-8">
              <h2 className="font-heading text-2xl font-bold">{t.steps}</h2>
              {steps.length ? <ol className="mt-6 space-y-6">{steps.map((step, index) => <li key={index} className="flex items-start gap-4"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#fff0e4] text-sm font-bold text-[#c75d25]">{index + 1}</span><p className="pt-1.5 leading-relaxed text-[#514a45]">{step}</p></li>)}</ol> : <p className="mt-4 text-[#786a60]">{t.noSteps}</p>}
            </section>
            {video && <section className="rounded-[2rem] bg-white p-6 shadow-[0_12px_35px_rgba(114,76,45,0.07)] sm:p-8"><h2 className="flex items-center gap-2 font-heading text-xl font-bold"><Play size={20} className="text-[#e87c3d]" aria-hidden="true" />{t.video}</h2>{embed && <iframe className="mt-5 aspect-video w-full rounded-2xl" src={embed} title={t.video} referrerPolicy="origin" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />}<a className="mt-5 inline-flex items-center gap-1 font-semibold text-[#a94814] underline underline-offset-4" href={video} target="_blank" rel="noopener noreferrer">{t.video}<ArrowUpRight size={16} aria-hidden="true" /></a></section>}
          </div>
        </div>
        <aside aria-label={t.app} className="fixed inset-x-0 bottom-0 z-50 border-t border-orange-100 bg-[#fffdf9]/95 px-4 pt-3 shadow-[0_-8px_30px_rgba(65,40,25,0.12)] backdrop-blur-md" style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}>
          <div className="mx-auto flex max-w-6xl items-center gap-3 sm:gap-5">
            {bannerOpen && <><img src="/images/favicon.png" alt="" className="hidden h-12 w-12 shrink-0 rounded-2xl sm:block" /><div className="min-w-0 flex-1"><p className="font-heading text-sm font-bold leading-tight sm:text-base">{t.ctaTitle}</p><p className="mt-1 hidden text-sm text-[#786a60] sm:block">{t.ctaDetail}</p></div></>}
            <a href={appLink} aria-label={`${t.app} (${t.ifInstalled})`} className={`${bannerOpen ? '' : 'mx-auto'} inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[#e46b27] px-4 py-2.5 text-sm font-bold text-white shadow-[0_6px_18px_rgba(205,96,39,0.25)] transition hover:bg-[#c9591c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b44d1a] sm:px-7 sm:py-3`}><span className="flex flex-col text-left leading-tight"><span>{t.app}</span><span className="text-[10px] font-medium opacity-90">{t.ifInstalled}</span></span><ArrowUpRight size={16} aria-hidden="true" /></a>
            {bannerOpen && <button type="button" onClick={() => setBannerOpen(false)} aria-label={t.close} className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#776c64] hover:bg-orange-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#b44d1a]"><X size={20} aria-hidden="true" /></button>}
          </div>
        </aside>
      </>}
    </main>
  );
}
