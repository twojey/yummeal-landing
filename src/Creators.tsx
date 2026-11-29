import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Camera,
  ChefHat,
  Check,
  ListChecks,
  PlayCircle,
  Smartphone,
  Sparkles,
  UserPlus,
  Video,
  Wallet,
  BadgeCheck,
  Gem,
  Coins,
  TrendingUp,
  Users,
  Sprout,
  GraduationCap,
  UserRound,
  Flame,
  Mic,
  Loader2,
} from 'lucide-react';
import RecCuisine from './assets-amb/rec-cuisine.webp';
import EcranLivre from './assets-creators/ecran-livre-recettes.webp';
import DishFrigo from './assets-amb/dish-frigo.webp';
import FormatCuisine from './assets-creators/format-cuisine.webp';
import FormatFaceCamera from './assets-creators/format-face-camera.webp';
import FormatAppli from './assets-creators/format-appli.webp';
import { trackRecruitmentEvent } from './utils/facebookPixel';
import YummealLogo from './loveshot_logo.png';
import { trackTikTokEvent } from './utils/tiktokPixel';

/*
 * Page /creators : programme créateurs Yummeal, géré avec Kroaze.
 *
 * Copy : réécriture du 29/11/2026 après le panel de personas
 * (documentation/marketing/PANEL_PAGE_CREATORS_TOUR1_2026-11-29.md), phrases courtes
 * et mots simples (consigne de l'utilisateur).
 * Design : d'après documentation/marketing/AUDIT_VISUEL_PAGE_CREATORS_2026-11-29.md, puis retour de
 * l'utilisateur (29/11) : pas d'encadrés génériques, des éléments visuels variés (simulateur de
 * gains avec graphique, compteurs, bulles de message animées), des animations et des icônes.
 * Animations en CSS + IntersectionObserver : sans JS, tout le contenu reste visible
 * (la classe `cr-anim` n'est posée qu'au montage côté client). prefers-reduced-motion respecté.
 * Le style est propre à cette page : les classes clay-* restent intactes ailleurs.
 *
 * Sources des faits affichés :
 * - offre Yummeal dans la base Kroaze (projet rxeyhbeojubpgyrlhfht, table offers,
 *   « premiere offre », statut draft au 29/11) : avance 5 €, CPM 1 € / 1 000 vues,
 *   plafond 500 € par vidéo, 7 jours pour poster, vues suivies 14 jours, hashtag #yummeal ;
 * - ~/development/kroaze_general/CONTEXT.md : gain par vidéo = min(avance + vues/1000 × CPM, plafond),
 *   le créateur poste lui-même, la marque confirme après, virement dès 50 € (IBAN ou PayPal),
 *   recrutement par email + compte IG/TikTok ;
 * - CGU Kroaze Creator : 16 ans minimum, pièce d'identité et RIB possibles, aucun prélèvement,
 *   éditeur YIDLA SAS (Coignières) ;
 * - ADR 0005 Kroaze : part sur les vidéos qui reprennent une idée relayée.
 * Si l'offre publiée change, mettre à jour ADVANCE, CPM et CAP ci-dessous.
 * Tutoiement, sans écriture inclusive (décision du 21/09).
 */

const APPLY_URL = 'https://kroaze.com/candidater/yummeal';

/** Offre Yummeal (Kroaze). */
const ADVANCE = 5; // € par vidéo validée
const CPM = 1; // € par 1 000 vues
const CAP = 500; // € max par vidéo
const gainFor = (views: number) => Math.min(ADVANCE + (views / 1000) * CPM, CAP);

/** Titres du hero choisis par `?v=` : la page reprend la phrase de la pub d'où vient la visite. */
const VARIANTS: Record<string, [string, string]> = {
  createur: ['Filme-toi,', 'on te paie.'],
  demarcher: ['Arrête de démarcher,', 'rejoins notre programme créateur rémunéré.'],
  marques: ["Arrête d'attendre les marques,", 'rejoins notre programme créateur rémunéré.'],
  abonnes: ['Deviens créateur rémunéré,', 'même avec zéro abonné.'],
  famille: ['Filme ta recette de famille,', 'deviens créateur rémunéré.'],
  maison: ['Cuisine comme à la maison,', 'deviens créateur rémunéré.'],
  deja: ['Si tu cuisines déjà,', 'on te rémunère pour ce contenu.'],
  ugc: ['On cherche des créateurs UGC,', 'même débutants.'],
};
const DEFAULT_VARIANT = 'createur';

function heroTitle(): [string, string] {
  if (typeof window === 'undefined') return VARIANTS[DEFAULT_VARIANT];
  const v = new URLSearchParams(window.location.search).get('v') ?? '';
  return VARIANTS[v] ?? VARIANTS[DEFAULT_VARIANT];
}

// Propage fbclid/ttclid (et les UTM) vers la page Kroaze : les pixels officiels les
// capturent automatiquement au chargement (cookies _fbc / _ttp), ce qui
// permet à Meta/TikTok de relier cette étape à l'event ViewContent puis
// CompleteRegistration côté Kroaze, malgré le changement de domaine.
function buildApplyUrl(): string {
  if (typeof window === 'undefined') return APPLY_URL;
  const current = new URLSearchParams(window.location.search);
  const forwarded = new URLSearchParams();
  const fbclid = current.get('fbclid');
  const ttclid = current.get('ttclid');
  if (fbclid) forwarded.set('fbclid', fbclid);
  if (ttclid) forwarded.set('ttclid', ttclid);
  // UTM aussi : Kroaze les enregistre avec la candidature (quelle pub l'a amenée).
  for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) {
    const v = current.get(k);
    if (v) forwarded.set(k, v);
  }
  const qs = forwarded.toString();
  return qs ? `${APPLY_URL}?${qs}` : APPLY_URL;
}

function trackApply() {
  // Events standard seulement (Lead : pixel recrutement dédié, aucun mélange avec l'app).
  trackRecruitmentEvent('Lead', { content_name: 'creators_apply' });
  trackTikTokEvent('Lead', { content_name: 'creators_apply' });
}

/* ---------- Animations (CSS propre à la page) ---------- */
const PAGE_CSS = `
.cr-anim .cr-reveal{opacity:0;transform:translateY(24px);transition:opacity .7s ease,transform .7s cubic-bezier(.2,.8,.2,1)}
.cr-anim .cr-reveal.is-in{opacity:1;transform:none}
.cr-anim .cr-bubble{opacity:0;transform:translateY(10px) scale(.96);transition:opacity .45s ease,transform .45s cubic-bezier(.2,.8,.2,1)}
.cr-anim .is-in .cr-bubble{opacity:1;transform:none}
@keyframes cr-float{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-12px) rotate(-2deg)}}
@keyframes cr-float2{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
@keyframes cr-pulse{0%{box-shadow:0 0 0 0 rgba(255,140,66,.55)}100%{box-shadow:0 0 0 14px rgba(255,140,66,0)}}
@keyframes cr-shine{0%{background-position:-200% 0}100%{background-position:200% 0}}
@keyframes cr-dots{0%,80%,100%{opacity:.25}40%{opacity:1}}
.cr-float{animation:cr-float 6s ease-in-out infinite}
.cr-float2{animation:cr-float2 5s ease-in-out infinite}
.cr-pulse{animation:cr-pulse 1.8s ease-out infinite}
.cr-shine{background:linear-gradient(110deg,#FF8C42 0%,#FF5733 40%,#FFB27A 50%,#FF5733 60%,#FF8C42 100%);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:cr-shine 5s linear infinite}
.cr-dot{animation:cr-dots 1.2s infinite}
.cr-range{-webkit-appearance:none;appearance:none;height:8px;border-radius:999px;background:linear-gradient(90deg,#FF8C42 var(--p),rgba(255,255,255,.18) var(--p))}
.cr-range::-webkit-slider-thumb{-webkit-appearance:none;width:28px;height:28px;border-radius:999px;background:#fff;border:4px solid #FF8C42;box-shadow:0 4px 14px rgba(0,0,0,.35);cursor:pointer}
.cr-range::-moz-range-thumb{width:22px;height:22px;border-radius:999px;background:#fff;border:4px solid #FF8C42;cursor:pointer}
@media (prefers-reduced-motion:reduce){
  .cr-float,.cr-float2,.cr-pulse,.cr-shine,.cr-dot{animation:none}
  .cr-shine{color:#FF8C42;background:none}
  .cr-anim .cr-reveal,.cr-anim .cr-bubble{opacity:1;transform:none;transition:none}
}
`;

/** Révèle les éléments `.cr-reveal` à l'entrée dans l'écran. */
function useReveal(root: React.RefObject<HTMLElement>) {
  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    el.classList.add('cr-anim');
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.15 },
    );
    el.querySelectorAll('.cr-reveal').forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [root]);
}

/** Nombre qui monte quand il entre dans l'écran. Rendu final direct sans JS. */
function CountUp({ to, suffix = '', className = '' }: { to: number; suffix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [val, setVal] = useState(to);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    setVal(0);
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (t: number) => {
        const k = Math.min(1, (t - t0) / 1400);
        setVal(Math.round(to * (1 - Math.pow(1 - k, 3))));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [to]);
  return (
    <span ref={ref} className={className}>
      {val.toLocaleString('fr-FR')}
      {suffix}
    </span>
  );
}

/** Bouton d'inscription : magenta foncé uni (#B0005F), pour trancher sur l'orange et le crème de la page. Large partout. */
const BTN =
  'inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#B0005F] hover:bg-[#9A0053] px-10 py-5 text-xl font-extrabold text-white shadow-[0_10px_28px_rgba(176,0,95,.35)] transition-transform hover:-translate-y-0.5 active:scale-[.98] sm:w-auto sm:min-w-[380px]';

/**
 * Le formulaire Kroaze s'ouvre dans un nouvel onglet et met un moment à charger :
 * au clic, le bouton passe en attente (spinner) pour montrer que ça part.
 * Il revient à l'état normal quand l'utilisateur revient sur la page, ou après 8 s.
 */
function ApplyButton({ className = '', label = "Je m'inscris" }: { className?: string; label?: string }) {
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!loading) return;
    const reset = () => setLoading(false);
    const onVisible = () => document.visibilityState === 'visible' && reset();
    const t = window.setTimeout(reset, 8000);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('pageshow', reset);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('pageshow', reset);
    };
  }, [loading]);
  return (
    <a
      href={buildApplyUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-busy={loading}
      onClick={() => {
        trackApply();
        setLoading(true);
      }}
      className={`${BTN} ${loading ? 'pointer-events-none opacity-90' : ''} ${className}`}
    >
      {loading ? (
        <>
          <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" /> Ouverture du formulaire…
        </>
      ) : (
        <>
          {label} <span aria-hidden="true">→</span>
        </>
      )}
    </a>
  );
}

/** Pastille d'icône : carré arrondi en dégradé, icône blanche. */
function IconTile({ icon: Icon, className = '' }: { icon: React.ElementType; className?: string }) {
  return (
    <span className={`inline-flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF8C42] to-[#FF5733] text-white shadow-[0_6px_16px_rgba(255,87,51,.30)] ${className}`}>
      <Icon className="h-6 w-6" strokeWidth={2.2} />
    </span>
  );
}

const INK = 'text-[#1F1A17]';
const SOFT = 'text-[#5B524B]';
const KICKER = 'mb-3 text-xs font-bold uppercase tracking-[0.14em] text-[#E06A1B]';
const H2 = `font-heading text-[28px] leading-[1.15] md:text-[44px] font-bold tracking-[-0.02em] ${INK}`;
const SECTION = 'px-5 py-16 md:px-8 md:py-28';
const WRAP = 'mx-auto max-w-6xl';

const PAINS = [
  'Tu écris aux marques. Personne ne répond.',
  'On te paie avec des cadeaux, pas avec de l’argent.',
  'On te dit : « Il faut 10 000 abonnés. »',
  'Tu fais des vidéos. Personne ne les voit.',
];

const APP_FACTS: [React.ElementType, string][] = [
  [BookOpen, 'C’est une appli de recettes.'],
  [Camera, 'Tu prends ton frigo en photo.'],
  [ChefHat, 'L’appli te dit quoi cuisiner avec ce que tu as.'],
  [PlayCircle, 'Chaque recette a sa vidéo.'],
];

const FILM = [
  { img: FormatFaceCamera, alt: 'Une femme parle face caméra', title: 'Face caméra', text: 'Tu parles de l’appli : ton avis, une astuce, ta réaction. Pas besoin de cuisiner.' },
  { img: FormatAppli, alt: 'Une main utilise l’appli Yummeal sur un téléphone posé dans la cuisine', title: 'Avec l’appli', text: 'Tu montres l’appli : photo du frigo, recette, vidéo.' },
  { img: FormatCuisine, alt: 'Une femme cuisine, son téléphone sur un trépied la filme', title: 'En cuisine', text: 'Tu cuisines une recette de l’appli. Tu filmes le plat.' },
];

const PROFILES: { icon: React.ElementType; who: string; line: string }[] = [
  { icon: Users, who: 'Tu es parent', line: 'Tu cuisines tous les soirs. Tes amis veulent tes recettes.' },
  { icon: Sprout, who: 'Tu débutes', line: 'Tu veux faire des vidéos. Tu n’as jamais travaillé avec une marque.' },
  { icon: GraduationCap, who: 'Tu es étudiant', line: 'Tu as appris à cuisiner seul. Montre-le.' },
  { icon: UserRound, who: 'Tu as un petit compte', line: 'Tu postes déjà. Aucune marque ne t’a jamais payé.' },
  { icon: Mic, who: 'Tu parles face caméra', line: 'Tu n’aimes pas cuisiner ? Pas grave. Tu parles de l’appli.' },
  { icon: Flame, who: 'Tu as déjà des vues', line: 'Tant mieux. Plus tu as de vues, plus tu gagnes.' },
];

const STEPS: [React.ElementType, string, string][] = [
  [UserPlus, 'Tu t’inscris', 'Ton email et ton compte Instagram ou TikTok. Ça prend quelques secondes.'],
  [BadgeCheck, 'On regarde ton profil', 'On ne prend pas tout le monde. Si c’est oui, tu reçois un code.'],
  [ListChecks, 'Tu choisis une offre', 'Avec ton code, tu entres dans l’appli Kroaze Creator. Tu vois les offres de Yummeal. Chacune dit ce qu’il faut filmer et combien elle paie.'],
  [Video, 'Tu postes. Tu es payé.', 'Tu postes ta vidéo sur ton compte. On la valide. Tes vues comptent pendant 14 jours.'],
];

const FAQ_GROUPS: { icon: React.ElementType; title: string; items: { q: string; a: string }[] }[] = [
  {
    icon: Wallet,
    title: 'L’argent',
    items: [
      { q: 'Si ma vidéo ne marche pas, je dois rendre l’argent ?', a: 'Non. Jamais. Les 5 € sont à toi dès que ta vidéo est validée. Personne ne peut prendre d’argent sur ton compte.' },
      { q: 'Comment vous comptez les vues ?', a: 'On suit les vues de ta vidéo pendant 14 jours. Ensuite, le chiffre ne bouge plus. Tu vois tes gains dans l’appli Kroaze Creator.' },
      { q: 'Quand est-ce que je suis payé ?', a: 'Tes gains s’ajoutent sur ton compte. Dès 50 €, tu demandes un virement. Sur ton compte en banque ou sur PayPal.' },
    ],
  },
  {
    icon: UserPlus,
    title: 'Ta situation',
    items: [
      { q: 'Il faut avoir quel âge ?', a: '16 ans ou plus.' },
      { q: 'J’ai déjà un travail. Ou je suis étudiant. J’ai le droit ?', a: 'Oui. On peut te demander une pièce d’identité et un RIB pour te payer. L’argent gagné est un revenu : tu dois le déclarer.' },
    ],
  },
  {
    icon: Video,
    title: 'Ta vidéo',
    items: [
      { q: 'Je dois forcément cuisiner ?', a: 'Non. Tu peux aussi parler de l’appli face caméra : ton avis, une astuce, ta réaction. Chaque offre dit quel format elle attend.' },
      { q: 'Qui poste la vidéo ?', a: 'Toi, sur ton compte TikTok ou Instagram. Tu as 7 jours pour la poster après avoir pris une offre.' },
      { q: 'Et si ma vidéo n’est pas validée ?', a: 'On te dit pourquoi. Tu peux en poster une autre.' },
      { q: 'Il faut faire combien de vidéos ?', a: 'Il n’y a pas de minimum. Tu choisis les offres que tu prends. Tu fais une pause quand tu veux.' },
      { q: 'Je dois dire que je suis payé ?', a: 'Oui. C’est la loi pour toutes les vidéos payées. Chaque offre te dit aussi quoi ajouter, comme le hashtag #yummeal.' },
    ],
  },
  {
    icon: BadgeCheck,
    title: 'L’inscription',
    items: [
      { q: 'J’ai très peu d’abonnés. Je peux m’inscrire ?', a: 'Oui. Il te faut juste un compte Instagram ou TikTok. On regarde ton profil, même s’il est petit.' },
      { q: 'Qui est derrière Yummeal ?', a: 'YIDLA, une entreprise française basée à Coignières, dans les Yvelines. On travaille avec Kroaze, notre appli pour payer les créateurs.' },
      { q: 'Je dois payer quelque chose ?', a: 'Non. Jamais. Si quelqu’un te demande de l’argent pour Yummeal, ce n’est pas nous.' },
    ],
  },
];

/** Cadre de téléphone en CSS autour d'un vrai écran de l'app (FR). */
function Phone({ className = '', priority = false }: { className?: string; priority?: boolean }) {
  return (
    <div className={`rounded-[34px] bg-[#1F1A17] p-[7px] shadow-[0_24px_60px_rgba(45,26,14,.40)] ${className}`}>
      <img
        src={EcranLivre}
        alt="L’appli Yummeal : le livre de recettes, en français"
        width={600}
        height={1304}
        className="block w-full rounded-[28px]"
        {...(priority ? { fetchPriority: 'high' as const } : { loading: 'lazy' as const, decoding: 'async' as const })}
      />
    </div>
  );
}

/* ---------- Simulateur de gains : curseur + graphique ---------- */
const X_MAX = 500000;

function EarningsSimulator() {
  const [views, setViews] = useState(50000);
  const gain = gainFor(views);
  const p = (views / X_MAX) * 100;

  // Courbe : 0 → X_MAX vues, 0 → CAP €. Axe linéaire : les gains montent de façon régulière jusqu'au plafond.
  const W = 560;
  const H = 260;
  const P = 36;
  const sx = (v: number) => P + (v / X_MAX) * (W - P * 2);
  const sy = (g: number) => H - P - (g / CAP) * (H - P * 2);
  const pts: string[] = [];
  for (const v of [0, (CAP - ADVANCE) * (1000 / CPM), X_MAX]) {
    pts.push(`${sx(v).toFixed(1)},${sy(gainFor(v)).toFixed(1)}`);
  }
  const line = `M${pts.join(' L')}`;
  const area = `${line} L${sx(X_MAX)},${sy(0)} L${sx(0)},${sy(0)} Z`;
  const mx = sx(views);
  const my = sy(gain);

  return (
    <div className="rounded-3xl bg-white/[0.06] p-5 ring-1 ring-white/10 md:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-sm font-semibold text-white/70">Si ta vidéo fait</div>
          <div className="font-heading text-3xl font-extrabold tabular-nums md:text-4xl">
            {views.toLocaleString('fr-FR')} <span className="text-white/60 text-xl md:text-2xl">vues</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-sm font-semibold text-white/70">tu gagnes</div>
          <div className="cr-shine font-heading text-5xl font-extrabold tabular-nums md:text-6xl">
            {gain.toLocaleString('fr-FR', { maximumFractionDigits: 0 })} €
          </div>
        </div>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="mt-6 w-full" role="img" aria-label={`Graphique : ${views} vues donnent ${Math.round(gain)} euros`}>
        <defs>
          <linearGradient id="crArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FF8C42" stopOpacity=".45" />
            <stop offset="100%" stopColor="#FF8C42" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 100, 200, 300, 400, 500].map((g) => (
          <g key={g}>
            <line x1={P} x2={W - P} y1={sy(g)} y2={sy(g)} stroke="rgba(255,255,255,.08)" />
            <text x={P - 8} y={sy(g) + 4} textAnchor="end" fontSize="11" fill="rgba(255,255,255,.5)">{g}€</text>
          </g>
        ))}
        {[0, 100000, 200000, 300000, 400000, 500000].map((v) => (
          <text key={v} x={sx(v)} y={H - 10} textAnchor="middle" fontSize="11" fill="rgba(255,255,255,.5)">
            {v === 0 ? '0' : v >= 1000 ? `${v / 1000}k` : v}
          </text>
        ))}
        <path d={area} fill="url(#crArea)" />
        <path d={line} fill="none" stroke="#FF8C42" strokeWidth="3" strokeLinecap="round" />
        <line x1={mx} x2={mx} y1={my} y2={sy(0)} stroke="rgba(255,255,255,.35)" strokeDasharray="4 4" />
        <circle cx={mx} cy={my} r="8" fill="#fff" stroke="#FF8C42" strokeWidth="4" style={{ transition: 'cx .3s, cy .3s' }} />
      </svg>

      <label className="mt-4 block">
        <span className="sr-only">Nombre de vues</span>
        <input
          type="range"
          min={0}
          max={X_MAX}
          step={1000}
          value={views}
          onChange={(e) => setViews(Number(e.target.value))}
          className="cr-range w-full"
          style={{ ['--p' as string]: `${p}%` }}
        />
      </label>
      <p className="mt-3 text-sm text-white/60">
        Bouge le curseur pour voir ce que rapporte une vidéo.
      </p>
    </div>
  );
}

const Creators: React.FC = () => {
  const [line1, line2] = heroTitle();
  const rootRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const endRef = useRef<HTMLElement>(null);
  const [showSticky, setShowSticky] = useState(false);
  useReveal(rootRef);

  // Funnel créateurs : arrivée sur la page de vente (pixel recrutement seul).
  useEffect(() => {
    trackRecruitmentEvent('ViewContent', { content_name: 'creators_lp' });
    trackTikTokEvent('ViewContent', { content_name: 'creators_lp' });
  }, []);

  // Bouton fixe sur mobile : visible après le hero, masqué sur le dernier appel.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const seen = { hero: true, end: false };
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === heroRef.current) seen.hero = e.isIntersecting;
        if (e.target === endRef.current) seen.end = e.isIntersecting;
      }
      setShowSticky(!seen.hero && !seen.end);
    });
    if (heroRef.current) io.observe(heroRef.current);
    if (endRef.current) io.observe(endRef.current);
    return () => io.disconnect();
  }, []);

  return (
    // Le layout du site ajoute px-4 / md:px-8 : on les annule pour des sections pleine largeur.
    <div ref={rootRef} className={`relative -mx-4 md:-mx-8 overflow-x-hidden ${INK}`}>
      <style>{PAGE_CSS}</style>

      {/* En-tête propre à la page (le menu du site est masqué sur /creators) :
          pas de lien vers le reste du site, on reste dans le funnel. */}
      <header className="absolute inset-x-0 top-0 z-20 px-5 md:px-8">
        <div className={`${WRAP} flex h-16 items-center justify-between`}>
          <span className="flex items-center gap-2">
            <img src={YummealLogo} alt="" width={32} height={32} className="h-8 w-8" />
            <span className="font-heading text-xl font-bold text-[#FF8C42]">Yummeal</span>
          </span>
          <span className="rounded-full bg-white/80 px-3 py-1 text-[12px] font-bold text-[#5B524B] ring-1 ring-[#F0E6D8]">
            Programme créateurs
          </span>
        </div>
      </header>

      {/* 1. Hero */}
      <section ref={heroRef} className="relative px-5 pb-20 pt-24 md:px-8 md:pb-28 md:pt-36">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-[#FFB27A]/25 blur-3xl" />
        <div className={`${WRAP} relative grid items-center gap-12 md:grid-cols-12`}>
          <div className="min-w-0 md:col-span-7">
            <p className={`${KICKER} inline-flex items-center gap-2`}>
              <span className="cr-pulse inline-block h-2 w-2 rounded-full bg-[#FF8C42]" />
              Yummeal cherche des créateurs
            </p>
            <h1 className="font-heading text-[38px] font-extrabold leading-[1.05] tracking-[-0.02em] md:text-[64px] [text-wrap:balance]">
              {line1}
              <br />
              <span className="cr-shine">{line2}</span>
            </h1>
            <p className={`mt-6 max-w-[34rem] text-[17px] leading-relaxed md:text-xl ${SOFT}`}>
              Yummeal est une appli de repas. Présente l’app en vidéo : en cuisine ou face caméra.{' '}
              <b className={INK}>Chaque vidéo validée est payée.</b>
            </p>
            <ul className="mt-6 flex flex-wrap gap-2 text-[13px] font-semibold">
              {['Pas besoin d’abonnés', 'Juste ton téléphone', 'Gratuit'].map((t) => (
                <li key={t} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 shadow-[0_2px_8px_rgba(45,26,14,.08)]">
                  <Check className="h-3.5 w-3.5 text-[#4CAF50]" strokeWidth={3} />
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-col items-stretch gap-3 sm:items-start">
              <ApplyButton />
              <p className={`text-sm ${SOFT}`}>Ça prend quelques secondes.</p>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[420px] md:col-span-5 md:max-w-none">
            <div className="relative aspect-[4/5] max-h-[440px] w-full overflow-hidden rounded-[28px] md:max-h-none">
              <img src={RecCuisine} alt="Une femme cuisine pendant que son téléphone la filme" width={720} height={720} fetchPriority="high" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
            </div>
            <div className="cr-float2 absolute -left-3 top-6 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-[0_12px_30px_rgba(45,26,14,.22)] md:-left-8">
              <IconTile icon={Coins} className="h-10 w-10 rounded-xl" />
              <div>
                <div className={`text-xs ${SOFT}`}>Jusqu’à</div>
                <div className="font-heading text-xl font-extrabold text-[#E06A1B]">500 € / vidéo</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Ça te parle ? — conversation qui s'écrit */}
      <section className={`${SECTION} bg-white`}>
        <div className="mx-auto grid max-w-5xl items-center gap-12 md:grid-cols-2">
          <div className="cr-reveal">
            <p className={KICKER}>Ça te parle ?</p>
            <h2 className={H2}>Tu as sûrement déjà entendu ça.</h2>
          </div>
          <div className="cr-reveal rounded-[28px] bg-[#F7F2EA] p-5 md:p-6">
            <div className="mb-4 flex items-center gap-3 border-b border-[#E9DFD0] pb-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#FF8C42] to-[#FF5733] text-sm font-bold text-white">Y</span>
              <div>
                <div className="text-sm font-bold">Yummeal</div>
                <div className="text-xs text-[#4CAF50]">en ligne</div>
              </div>
            </div>
            <div className="space-y-2.5">
              {PAINS.map((t, k) => (
                <p key={t} className="cr-bubble max-w-[88%] rounded-2xl rounded-bl-md bg-white px-4 py-2.5 text-[16px] shadow-sm" style={{ transitionDelay: `${k * 220}ms` }}>
                  {t}
                </p>
              ))}
              <div className="cr-bubble flex w-fit items-center gap-1 rounded-2xl bg-white px-4 py-3 shadow-sm" style={{ transitionDelay: '900ms' }}>
                {[0, 1, 2].map((d) => (
                  <span key={d} className="cr-dot h-2 w-2 rounded-full bg-[#5B524B]" style={{ animationDelay: `${d * 0.15}s` }} />
                ))}
              </div>
              <p className="cr-bubble ml-auto max-w-[88%] rounded-2xl rounded-br-md bg-gradient-to-r from-[#FF8C42] to-[#FF5733] px-4 py-3 text-right text-[17px] font-bold text-white" style={{ transitionDelay: '1200ms' }}>
                Ici, c’est nous qui venons te chercher.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Yummeal, c'est quoi ? */}
      <section className={SECTION}>
        <div className={`${WRAP} grid items-center gap-12 md:grid-cols-2`}>
          <div className="cr-reveal order-2 min-w-0 md:order-1">
            <p className={KICKER}>L’appli</p>
            <h2 className={H2}>Yummeal, c’est quoi ?</h2>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2">
              {APP_FACTS.map(([Icon, t]) => (
                <li key={t} className="flex items-center gap-3 text-[17px]">
                  <Icon className="h-6 w-6 flex-shrink-0 text-[#E06A1B]" strokeWidth={2.2} />
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-10 flex items-end gap-4">
              <CountUp to={18000} className="font-heading text-6xl font-extrabold leading-none tracking-[-0.03em] text-[#FF8C42] md:text-7xl" />
              <p className={`pb-1 text-[17px] leading-snug ${SOFT}`}>
                recettes, toutes
                <br />
                avec leur vidéo.
              </p>
            </div>
          </div>
          <div className="cr-reveal relative order-1 mx-auto w-full max-w-[460px] md:order-2">
            <img src={DishFrigo} alt="Une main prend un frigo en photo" width={720} height={720} loading="lazy" decoding="async" className="aspect-[4/5] w-full rounded-[28px] object-cover" />
            <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-sm font-bold shadow">
              <Camera className="h-4 w-4 text-[#E06A1B]" /> Photo du frigo
            </span>
          </div>
        </div>
      </section>

      {/* 3 bis. Pourquoi on recrute : une phrase, en grand */}
      <section className="bg-[#FF8C42] px-5 py-16 text-white md:px-8 md:py-24">
        <div className="cr-reveal mx-auto max-w-4xl text-center">
          <Sparkles className="mx-auto h-8 w-8 text-white/80" />
          <p className="mt-4 text-sm font-bold uppercase tracking-[0.14em] text-white/80">Pourquoi on cherche des créateurs ?</p>
          <p className="mt-4 font-heading text-[30px] font-extrabold leading-[1.15] tracking-[-0.02em] md:text-[52px]">
            Une vraie personne, ça parle plus qu’une pub.
          </p>
          <p className="mx-auto mt-5 max-w-xl text-[17px] text-white/90 md:text-lg">
            On veut que les gens connaissent l’appli. Plus ta vidéo est vue, plus tu gagnes.
          </p>
        </div>
      </section>

      {/* 4. Tu filmes quoi ? */}
      <section className={`${SECTION} bg-white`}>
        <div className={WRAP}>
          <div className="cr-reveal">
            <p className={KICKER}>Ta vidéo</p>
            <h2 className={H2}>Tu filmes quoi ?</h2>
            <p className={`mt-3 max-w-[640px] text-[17px] ${SOFT}`}>Choisis <b className={INK}>un seul</b> de ces formats. Pas besoin de faire les trois.</p>
          </div>
          <div className="-mx-5 mt-8 flex snap-x snap-mandatory gap-8 overflow-x-auto px-5 pb-2 pt-1 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:gap-12 md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden">
            {FILM.map(({ img, alt, title, text }, k) => (
              <div key={title} className="cr-reveal relative w-[78%] shrink-0 snap-start md:w-auto" style={{ transitionDelay: `${k * 120}ms` }}>
              {k > 0 && (
                <span className="absolute -left-[36px] top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#1F1A17] font-heading text-xs font-extrabold text-white ring-4 ring-white md:-left-[48px] md:h-12 md:w-12 md:text-sm">
                  OU
                </span>
              )}
              <figure className="relative overflow-hidden rounded-[28px]">
                <img src={img} alt={alt} width={900} height={1200} loading="lazy" decoding="async" className="aspect-[3/4] w-full object-cover" />
                <div className="absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
                <figcaption className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <h3 className="font-heading text-2xl font-bold">{title}</h3>
                  <p className="mt-1 text-[16px] leading-snug text-white/90">{text}</p>
                </figcaption>
              </figure>
              </div>
            ))}
          </div>
          <div className="cr-reveal mt-10 grid gap-6 md:grid-cols-2">
            <div>
              <p className="text-[17px]">
                <b>La vidéo sort où ?</b> <span className={SOFT}>Sur ton compte TikTok ou Instagram. C’est toi qui la postes.</span>
              </p>
            </div>
            <div>
              <p className="text-[17px]">
                <b>Pas d’idée ?</b> <span className={SOFT}>Chaque offre explique ce qu’on attend. Tu le fais à ta façon.</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Tu gagnes combien ? — simulateur */}
      <section className={`${SECTION} relative overflow-hidden bg-[#2D1A0E] text-white`}>
        <div className="pointer-events-none absolute -left-40 top-20 h-[480px] w-[480px] rounded-full bg-[#FF5733]/20 blur-3xl" />
        <div className={`${WRAP} relative`}>
          <div className="cr-reveal">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-[#FFB27A]">L’argent</p>
            <h2 className="font-heading text-[28px] font-bold leading-[1.15] tracking-[-0.02em] md:text-[44px]">Tu gagnes combien ?</h2>
            <p className="mt-3 max-w-[640px] text-[17px] text-white/75">Tu es payé en argent. Pas en cadeaux. Trois façons de gagner. Elles s’ajoutent.</p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              [Coins, '5 €', 'minimum par vidéo validée', 'Même si elle a peu de vues. Tu ne rends jamais rien.'],
              [TrendingUp, '+1 €', 'tous les 1 000 vues', 'Plus ta vidéo est vue, plus tu gagnes. Jusqu’à 500 € par vidéo.'],
              [Gem, 'Bonus', 'si d’autres refont ton idée', 'Tu touches une part de ce que leurs vidéos rapportent.'],
            ].map(([Icon, big, unit, text], k) => (
              <div key={String(big)} className="cr-reveal" style={{ transitionDelay: `${k * 120}ms` }}>
                <IconTile icon={Icon as React.ElementType} />
                <div className="mt-4 font-heading text-[48px] font-extrabold leading-none tabular-nums text-[#FFB27A] md:text-[60px]">{big as string}</div>
                <div className="mt-1 font-semibold text-white">{unit as string}</div>
                <p className="mt-2 text-[16px] leading-relaxed text-white/75">{text as string}</p>
              </div>
            ))}
          </div>

          <div className="cr-reveal mt-12">
            <EarningsSimulator />
          </div>
        </div>
      </section>

      {/* 6. On cherche qui ? — mosaïque */}
      <section className={SECTION}>
        <div className={WRAP}>
          <div className="cr-reveal">
            <p className={KICKER}>Pour qui</p>
            <h2 className={`${H2} flex flex-wrap items-center gap-x-4 gap-y-2`}>
              On cherche qui ?
              <span className="rounded-full bg-[#1F1A17] px-4 py-1.5 font-heading text-sm font-extrabold uppercase tracking-[0.08em] text-white md:text-base">Au choix</span>
            </h2>
            <p className={`mt-3 max-w-[640px] text-[17px] ${SOFT}`}>
              Tu te reconnais dans <b className={INK}>un seul</b> de ces profils ? Ça suffit. Pas besoin d’être chef. Pas besoin d’avoir déjà travaillé avec une marque.
            </p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PROFILES.map(({ icon, who, line }, k) => (
              <div key={who} className="cr-reveal rounded-[24px] bg-white p-6 shadow-[0_1px_2px_rgba(45,26,14,.06),0_8px_24px_rgba(45,26,14,.06)] transition-transform duration-300 hover:-translate-y-1" style={{ transitionDelay: `${k * 90}ms` }}>
                <IconTile icon={icon} />
                <h3 className="mt-5 font-heading text-lg font-bold leading-tight">{who}</h3>
                <p className={`mt-2 text-[16px] leading-snug ${SOFT}`}>{line}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Comment ça marche ? */}
      <section className={`${SECTION} bg-white`}>
        <div className={WRAP}>
          <div className="cr-reveal">
            <p className={KICKER}>Les étapes</p>
            <h2 className={H2}>Comment ça marche ?</h2>
          </div>
          <ol className="relative mt-12 grid gap-10 md:grid-cols-4 md:gap-6">
            <div className="absolute left-6 top-6 hidden h-[2px] w-[calc(100%-3rem)] bg-gradient-to-r from-[#FF8C42] to-[#FFD3B0] md:block" />
            <div className="absolute bottom-6 left-6 top-6 w-[2px] bg-gradient-to-b from-[#FF8C42] to-[#FFD3B0] md:hidden" />
            {STEPS.map(([Icon, t, d], k) => (
              <li key={t} className="cr-reveal relative flex gap-5 md:block" style={{ transitionDelay: `${k * 150}ms` }}>
                <span className="relative z-10 inline-flex">
                  <IconTile icon={Icon} />
                  <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#1F1A17] text-xs font-bold text-white">{k + 1}</span>
                </span>
                <div className="md:mt-5">
                  <h3 className="font-heading text-xl font-bold">{t}</h3>
                  <p className={`mt-1 text-[16px] leading-relaxed ${SOFT}`}>{d}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="cr-reveal mt-12 flex flex-col items-stretch gap-3 sm:items-start">
            <ApplyButton />
            <p className={`text-sm ${SOFT}`}>Ça prend quelques secondes.</p>
          </div>
        </div>
      </section>

      {/* 8. Tes questions */}
      <section className={SECTION}>
        <div className={WRAP}>
          <div className="cr-reveal">
            <p className={KICKER}>FAQ</p>
            <h2 className={H2}>Tes questions</h2>
          </div>
          <div className="mt-10 grid gap-x-12 gap-y-12 md:grid-cols-2">
            {FAQ_GROUPS.map(({ title: g, items }) => (
              <div key={g} className="cr-reveal">
                <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#E06A1B]">{g}</h3>
                <div className="mt-3 border-t border-[#EFE7DA]">
                  {items.map(({ q, a }) => (
                    <details key={q} className="group border-b border-[#EFE7DA]">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-[18px] text-[17px] font-semibold [&::-webkit-details-marker]:hidden">
                        {q}
                        <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-[#FFF3E2] text-lg leading-none text-[#E06A1B] transition-transform duration-300 group-open:rotate-45">+</span>
                      </summary>
                      <p className={`pb-5 text-[16px] leading-relaxed ${SOFT}`}>{a}</p>
                    </details>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Dernier appel */}
      <section ref={endRef} className="relative overflow-hidden px-5 py-24 text-white md:px-8 md:py-32">
        <div className="absolute inset-0 bg-gradient-to-br from-[#FF8C42] via-[#FF6A3D] to-[#E0452A]" />
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/15 blur-2xl" />
        <div className="cr-reveal relative mx-auto max-w-[680px] text-center">
          <h2 className="font-heading text-[34px] font-extrabold leading-[1.1] tracking-[-0.02em] md:text-[56px] [text-wrap:balance]">Ta prochaine vidéo peut être payée.</h2>
          <p className="mt-4 text-[17px] text-white/85 md:text-lg">Inscris-toi en quelques secondes. Si on te prend, ta première vidéo validée est payée.</p>
          <ApplyButton className="mt-8" />
        </div>
      </section>

      {/* Bouton fixe sur mobile */}
      <div
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-[#F0E6D8] bg-white/95 p-3 backdrop-blur transition-transform duration-300 md:hidden ${showSticky ? 'translate-y-0' : 'translate-y-full'}`}
        aria-hidden={!showSticky}
      >
        <ApplyButton className="w-full" />
      </div>
    </div>
  );
};

export default Creators;
