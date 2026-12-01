import { useEffect, useMemo, useState } from 'react';
import { API_BASE_URL, STORE_URLS, STORE_URLS_DEFAUT } from '../config';

const ID_RECETTE = /^[A-Za-z0-9_-]{1,64}$/;
const CLIENTS = new Set(['chatgpt', 'claude', 'gemini', 'autre', 'inconnu']);
type Langue = 'fr' | 'en' | 'pl';

const TEXTES: Record<Langue, {
  titrePage: string;
  titreInvalide: string;
  titreReprise: string;
  titreLien: string;
  reference: string;
  intro: string;
  ouvrir: string;
  copier: string;
  copie: string;
  repriseMobile: string;
  lien: string;
  copieManuelle: string;
  installer: string;
  appStore: string;
  googlePlay: string;
  indisponible: string;
  indisponibleDetail: string;
  erreur: string;
  erreurDetail: string;
  retour: string;
}> = {
  fr: {
    titrePage: 'Reprendre cette recette — Yummeal',
    titreInvalide: 'Lien de recette invalide — Yummeal',
    titreReprise: 'Reprendre cette recette dans Yummeal',
    titreLien: 'Titre fourni avec le lien',
    reference: 'Référence',
    intro: 'Ce lien conserve la référence choisie dans le chat. Ouvrez-le sur votre téléphone pour tenter d’afficher la fiche dans l’application.',
    ouvrir: 'Ouvrir cette recette dans Yummeal',
    copier: 'Copier le lien pour le reprendre sur téléphone',
    copie: 'Lien copié',
    repriseMobile: 'Ouvrez ce lien sur le téléphone où Yummeal est installé.',
    lien: 'Votre lien de reprise',
    copieManuelle: 'Si la copie automatique est bloquée, sélectionnez ce lien et copiez-le.',
    installer: 'Si Yummeal n’est pas installé, installez l’application puis rouvrez le même lien depuis le chat ou votre note.',
    appStore: 'Installer sur l’App Store',
    googlePlay: 'Installer sur Google Play',
    indisponible: 'Cette page ne vérifie pas si la fiche est encore disponible.',
    indisponibleDetail: 'Si elle ne s’ouvre pas dans l’application, revenez au chat et demandez une autre idée à Yummeal.',
    erreur: 'Ce lien de recette n’est pas valide',
    erreurDetail: 'Revenez au chat et demandez à Yummeal de vous proposer une autre recette.',
    retour: 'Retourner sur Yummeal',
  },
  en: {
    titrePage: 'Continue with this recipe — Yummeal',
    titreInvalide: 'Invalid recipe link — Yummeal',
    titreReprise: 'Continue with this recipe in Yummeal',
    titreLien: 'Title provided with the link',
    reference: 'Reference',
    intro: 'This link keeps the recipe reference from your chat. Open it on your phone to try to view the recipe in the app.',
    ouvrir: 'Open this recipe in Yummeal',
    copier: 'Copy the link to continue on your phone',
    copie: 'Link copied',
    repriseMobile: 'Open this link on the phone where Yummeal is installed.',
    lien: 'Your continuation link',
    copieManuelle: 'If automatic copying is blocked, select this link and copy it.',
    installer: 'If Yummeal is not installed, install the app, then reopen the same link from your chat or note.',
    appStore: 'Get it on the App Store',
    googlePlay: 'Get it on Google Play',
    indisponible: 'This page does not check whether the recipe is still available.',
    indisponibleDetail: 'If it does not open in the app, return to your chat and ask Yummeal for another idea.',
    erreur: 'This recipe link is invalid',
    erreurDetail: 'Return to your chat and ask Yummeal to suggest another recipe.',
    retour: 'Back to Yummeal',
  },
  pl: {
    titrePage: 'Wróć do tego przepisu — Yummeal',
    titreInvalide: 'Nieprawidłowy link do przepisu — Yummeal',
    titreReprise: 'Wróć do tego przepisu w Yummeal',
    titreLien: 'Tytuł podany w linku',
    reference: 'Numer referencyjny',
    intro: 'Ten link zachowuje odnośnik do przepisu z rozmowy. Otwórz go na telefonie, aby spróbować wyświetlić przepis w aplikacji.',
    ouvrir: 'Otwórz ten przepis w Yummeal',
    copier: 'Skopiuj link, aby otworzyć go na telefonie',
    copie: 'Link skopiowany',
    repriseMobile: 'Otwórz ten link na telefonie z zainstalowaną aplikacją Yummeal.',
    lien: 'Link do wznowienia',
    copieManuelle: 'Jeśli automatyczne kopiowanie jest zablokowane, zaznacz link i skopiuj go.',
    installer: 'Jeśli aplikacja Yummeal nie jest zainstalowana, zainstaluj ją, a następnie otwórz ponownie ten sam link z rozmowy lub notatki.',
    appStore: 'Pobierz z App Store',
    googlePlay: 'Pobierz z Google Play',
    indisponible: 'Ta strona nie sprawdza, czy przepis jest nadal dostępny.',
    indisponibleDetail: 'Jeśli przepis nie otworzy się w aplikacji, wróć do rozmowy i poproś Yummeal o inny pomysł.',
    erreur: 'Ten link do przepisu jest nieprawidłowy',
    erreurDetail: 'Wróć do rozmowy i poproś Yummeal o inny przepis.',
    retour: 'Wróć do Yummeal',
  },
};

function detecterLangue(langues: readonly string[]): Langue {
  for (const langue of langues) {
    const base = langue.toLowerCase().split(/[-_]/)[0];
    if (base === 'fr' || base === 'en' || base === 'pl') return base;
  }
  return 'en';
}

function clientDepuisUrl(): string {
  const client = new URLSearchParams(window.location.search).get('client')?.toLowerCase();
  return client && CLIENTS.has(client) ? client : 'inconnu';
}

function idDepuisChemin(pathname: string): string {
  const segments = pathname.split('/').filter(Boolean);
  if (segments.length !== 3 || segments[0] !== 'mcp' || segments[1] !== 'open') return '';
  try {
    return decodeURIComponent(segments[2]);
  } catch {
    return '';
  }
}

function titreDepuisUrl(): string {
  const raw = new URLSearchParams(window.location.search).get('title');
  if (!raw) return '';
  return raw
    .normalize('NFC')
    .replace(/[\u0000-\u001f\u007f-\u009f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 160);
}

export default function RepriseRecetteMcp() {
  const langue = useMemo(
    () => detecterLangue(navigator.languages?.length ? navigator.languages : [navigator.language]),
    [],
  );
  const t = TEXTES[langue];
  const id = useMemo(() => idDepuisChemin(window.location.pathname), []);
  const valide = ID_RECETTE.test(id);
  const titre = useMemo(titreDepuisUrl, []);
  const client = useMemo(clientDepuisUrl, []);
  const lienHttps = useMemo(() => {
    const url = new URL(`/mcp/open/${encodeURIComponent(id)}`, window.location.origin);
    url.searchParams.set('client', client);
    if (titre) url.searchParams.set('title', titre);
    return url.toString();
  }, [client, id, titre]);
  const lienApp = `yummeal://recipe/${encodeURIComponent(id)}`;
  const [copie, setCopie] = useState(false);
  const stores = langue === 'pl' ? STORE_URLS.pl : STORE_URLS_DEFAUT;

  const ouvrirDansYummeal = () => {
    // Ce signal suit une action explicite. Le rendu de la page ou son aperçu
    // ne compte pas comme une ouverture de fiche.
    void fetch(`${API_BASE_URL}/mcp/track/open/${encodeURIComponent(id)}?client=${encodeURIComponent(client)}`, {
      method: 'POST',
      mode: 'no-cors',
      keepalive: true,
    }).catch(() => undefined);
  };

  const copierLien = async () => {
    try {
      await navigator.clipboard.writeText(lienHttps);
      setCopie(true);
    } catch {
      setCopie(false);
    }
  };

  useEffect(() => {
    document.documentElement.lang = langue;
    document.title = valide ? t.titrePage : t.titreInvalide;
  }, [langue, t.titreInvalide, t.titrePage, valide]);

  return (
    <main className="min-h-screen bg-[#FFFAF0] px-4 py-8 sm:py-14 flex items-center justify-center">
      <section className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-md sm:p-10">
        <div className="mb-8 flex items-center gap-3">
          <img src="/images/favicon.png" alt="" width={40} height={40} className="h-10 w-10" />
          <span className="text-2xl font-bold text-[#FF8C42]">Yummeal</span>
        </div>
        {valide ? (
          <>
            <h1 className="mb-4 text-2xl font-bold text-gray-900 sm:text-3xl">{t.titreReprise}</h1>
            {titre && (
              <div className="mb-4 rounded-lg bg-orange-50 px-4 py-3">
                <p className="text-xs font-medium uppercase tracking-wide text-gray-600">{t.titreLien}</p>
                <p className="mt-1 font-semibold text-gray-900">{titre}</p>
              </div>
            )}
            <p className="mb-3 text-xs text-gray-500">{t.reference}: {id}</p>
            <p className="mb-6 text-gray-700">{t.intro}</p>
            <a
              href={lienApp}
              onClick={ouvrirDansYummeal}
              className="mb-3 block w-full rounded-lg bg-[#FF8C42] px-5 py-3 text-center font-semibold text-white transition-colors hover:bg-[#f07a2c] focus:outline-none focus:ring-2 focus:ring-[#FF8C42] focus:ring-offset-2"
            >
              {t.ouvrir}
            </a>
            <button
              type="button"
              onClick={() => void copierLien()}
              className="block w-full rounded-lg border border-gray-300 px-5 py-3 text-center font-semibold text-gray-800 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#FF8C42]"
            >
              {copie ? t.copie : t.copier}
            </button>
            {copie && <p className="mt-2 text-center text-sm text-green-700" aria-live="polite">{t.repriseMobile}</p>}
            <label className="mt-4 block text-sm text-gray-700">
              <span>{t.lien}</span>
              <input
                type="url"
                readOnly
                value={lienHttps}
                onFocus={(event) => event.currentTarget.select()}
                className="mt-1 w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-800"
              />
            </label>
            {!copie && <p className="mt-2 text-xs text-gray-500">{t.copieManuelle}</p>}
            <p className="mt-6 text-sm text-gray-600">{t.installer}</p>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
              {stores.apple && <a className="text-[#a64f1b] underline" href={stores.apple}>{t.appStore}</a>}
              <a className="text-[#a64f1b] underline" href={stores.google}>{t.googlePlay}</a>
            </div>
            <p className="mt-6 border-t border-gray-100 pt-4 text-xs text-gray-500">
              {t.indisponible} {t.indisponibleDetail}
            </p>
          </>
        ) : (
          <>
            <h1 className="mb-3 text-2xl font-bold text-gray-900">{t.erreur}</h1>
            <p className="mb-6 text-gray-700">{t.erreurDetail}</p>
            <a className="font-semibold text-[#a64f1b] underline" href="https://yummeal.app/">{t.retour}</a>
          </>
        )}
      </section>
    </main>
  );
}
