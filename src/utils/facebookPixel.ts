/**
 * Type définitions pour le SDK Facebook Pixel
 */
declare global {
  interface Window {
    fbq: {
      (command: string, pixelId: string): void;
      (command: string, eventName: string, params?: Record<string, unknown>, options?: { eventID?: string }): void;
      (command: string, pixelId: string, eventName: string, params?: Record<string, unknown>): void;
      callMethod?: (...args: unknown[]) => void;
      queue: unknown[];
      push: typeof Array.prototype.push;
      loaded: boolean;
      version: string;
    };
    _fbq?: Window['fbq'];
  }
}

/**
 * ID du dataset Facebook (« Yummeal – associé »), partagé avec le CAPI serveur
 * (api-deno) afin que pixel navigateur et Conversions API alimentent le MÊME
 * dataset et puissent être dédupliqués par event_id.
 * Ancien pixel web isolé : 860752789503495 (n'était pas le dataset des campagnes).
 */
const FB_PIXEL_ID = '1635942027116574';

/**
 * Pixel dédié au recrutement créateurs (« Kroaze - YML », créé le 29/11/2026
 * dans le business Agbocorp). Les pages /creators et /ambassadeur l'utilisent
 * À LA PLACE du pixel de l'app, pour ne pas mélanger audiences et events
 * (« Lead » voulait dire à la fois « clic télécharger l'app » et « clic
 * s'inscrire créateur »). Le même ID est configuré dans la marque Yummeal sur
 * Kroaze (page /candidater/yummeal). Détail :
 * documentation/marketing/TRACKING_FUNNEL_CREATEURS_2026-11-29.md
 */
export const RECRUITMENT_PIXEL_ID = '1443574244109587';

/** Pages du recrutement créateurs (avec ou sans préfixe de langue). */
export const isRecruitmentPath = (pathname: string): boolean =>
  /^(\/[a-z]{2})?\/(creators|ambassadeur)(\/|$)/.test(pathname);

const initializedPixels = new Set<string>();

/**
 * Vérifie si le pixel Facebook est déjà chargé
 */
const isPixelLoaded = (): boolean => {
  return typeof window !== 'undefined' && typeof window.fbq === 'function';
};

/**
 * Initialise le SDK Facebook Pixel
 */
export const initFacebookPixel = (): void => {
  // Sécurité pour les environnements non-navigateur
  if (typeof window === 'undefined') {
    return;
  }

  // Éviter la double initialisation
  if (isPixelLoaded()) {
    console.log('[Facebook Pixel] Déjà initialisé');
    return;
  }

  // Stub officiel Meta. Une fois fbevents.js chargé, il pose fbq.callMethod :
  // les appels suivants DOIVENT passer par lui. L'ancien stub maison mettait
  // tout en file pour toujours : seuls les events tirés avant le chargement
  // partaient (PageView, ViewContent) ; Lead au clic, SubmitApplication après
  // envoi du formulaire, etc. étaient perdus (constaté le 29/11/2026).
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const fbq: any = function(...args: unknown[]): void {
    if (fbq.callMethod) {
      // eslint-disable-next-line prefer-spread -- this = fbq, comme le snippet officiel
      fbq.callMethod.apply(fbq, args);
    } else {
      fbq.queue.push(args);
    }
  };

  fbq.queue = [] as unknown[];
  fbq.loaded = true;
  fbq.version = '2.0';
  fbq.push = fbq;

  // Assignation à window
  window.fbq = fbq;
  window._fbq = fbq;

  // Création du script
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://connect.facebook.net/en_US/fbevents.js';

  // Insertion du script dans le document
  const firstScript = document.getElementsByTagName('script')[0];
  if (firstScript && firstScript.parentNode) {
    firstScript.parentNode.insertBefore(script, firstScript);
  } else {
    document.head.appendChild(script);
  }

  // Initialisation avec l'ID de pixel : pixel recrutement sur les pages
  // créateurs, pixel de l'app partout ailleurs (jamais les deux à l'arrivée).
  const pixelId = isRecruitmentPath(window.location.pathname)
    ? RECRUITMENT_PIXEL_ID
    : FB_PIXEL_ID;
  fbq('init', pixelId);
  initializedPixels.add(pixelId);
  
  console.log('[Facebook Pixel] Initialisé avec succès');
};

/**
 * Envoie un événement au Facebook Pixel
 * @param eventName Nom de l'événement à tracker
 * @param data Données supplémentaires pour l'événement
 * @param eventId Identifiant d'événement partagé avec le CAPI serveur pour la
 *   déduplication Meta (pixel ↔ Conversions API). Si fourni, transmis via
 *   l'option `eventID` du 4e argument de fbq.
 */
export const trackFacebookEvent = (
  eventName: string,
  data?: Record<string, unknown>,
  eventId?: string,
): void => {
  // Sécurité pour les environnements non-navigateur
  if (typeof window === 'undefined') {
    return;
  }

  const options = eventId ? { eventID: eventId } : undefined;

  // Initialisation automatique si nécessaire
  if (!isPixelLoaded()) {
    console.warn('[Facebook Pixel] Tentative de tracking sans initialisation du pixel. Initialisation automatique...');
    initFacebookPixel();

    // Attendre un court instant pour que le pixel soit chargé
    setTimeout(() => {
      if (isPixelLoaded()) {
        window.fbq('track', eventName, data, options);
        console.log(`[Facebook Pixel] Événement tracké après initialisation: ${eventName}`, data, options);
      } else {
        console.error(`[Facebook Pixel] Échec de l'initialisation du pixel pour l'événement: ${eventName}`);
      }
    }, 500);
    return;
  }

  // Envoi de l'événement
  try {
    window.fbq('track', eventName, data, options);
    console.log(`[Facebook Pixel] Événement tracké: ${eventName}`, data, options);
  } catch (error) {
    console.error(`[Facebook Pixel] Erreur lors du tracking de l'événement ${eventName}:`, error);
  }
};

/**
 * Envoie un event du funnel créateurs au SEUL pixel recrutement
 * (trackSingle), même si le visiteur est arrivé par une autre page du site.
 * @param custom true pour un event personnalisé (ex. ClickApply).
 */
export const trackRecruitmentEvent = (
  eventName: string,
  data?: Record<string, unknown>,
  custom = false,
): void => {
  if (typeof window === 'undefined') return;
  if (!isPixelLoaded()) initFacebookPixel();
  try {
    if (!initializedPixels.has(RECRUITMENT_PIXEL_ID)) {
      window.fbq('init', RECRUITMENT_PIXEL_ID);
      initializedPixels.add(RECRUITMENT_PIXEL_ID);
    }
    window.fbq(custom ? 'trackSingleCustom' : 'trackSingle', RECRUITMENT_PIXEL_ID, eventName, data);
  } catch (error) {
    console.error(`[Facebook Pixel] Erreur event recrutement ${eventName}:`, error);
  }
};

/**
 * Vérifie l'état du pixel Facebook
 * @returns État du pixel Facebook
 */
export const checkPixelStatus = (): { loaded: boolean; initialized: boolean; details: string } => {
  const status = {
    loaded: false,
    initialized: false,
    details: ''
  };
  
  if (typeof window === 'undefined') {
    status.details = 'Environnement non-navigateur';
    return status;
  }
  
  status.loaded = typeof window.fbq === 'function';
  
  if (!status.loaded) {
    status.details = 'Le pixel Facebook n\'est pas chargé (window.fbq n\'est pas une fonction)';
    return status;
  }
  
  // Vérifier si le pixel est initialisé avec notre ID
  if (window.fbq.queue) {
    try {
      const queue = window.fbq.queue as unknown[][];
      status.initialized = queue.some(item => 
        Array.isArray(item) && 
        item[0] === 'init' && 
        item[1] === FB_PIXEL_ID
      );
      
      if (status.initialized) {
        status.details = `Pixel Facebook chargé et initialisé avec l'ID ${FB_PIXEL_ID}`;
      } else {
        status.details = `Pixel Facebook chargé mais non initialisé avec l'ID ${FB_PIXEL_ID}`;
      }
    } catch (error) {
      status.details = `Erreur lors de la vérification de l'initialisation: ${error}`;
    }
  } else {
    status.details = 'Pixel Facebook chargé mais la queue n\'est pas disponible';
  }
  
  return status;
}

/**
 * Fonction de débogage pour le pixel Facebook
 * Affiche des informations détaillées dans la console
 */
export const debugFacebookPixel = (): void => {
  console.group('%c Facebook Pixel Débogage', 'color: #4267B2; font-weight: bold; font-size: 14px;');
  
  const status = checkPixelStatus();
  console.log(`%cÉtat: ${status.loaded ? '✅ Chargé' : '❌ Non chargé'}`, 'font-weight: bold');
  console.log(`%cInitialisé: ${status.initialized ? '✅ Oui' : '❌ Non'}`, 'font-weight: bold');
  console.log(`%cDétails: ${status.details}`, 'color: #666');
  
  if (typeof window !== 'undefined') {
    console.log('%cObjet window.fbq:', 'font-weight: bold');
    console.dir(window.fbq);
    
    if (window.fbq && window.fbq.queue) {
      console.log('%cContenu de la queue:', 'font-weight: bold');
      console.table(window.fbq.queue);
    }
    
    console.log('%cScripts Facebook chargés:', 'font-weight: bold');
    const scripts = document.querySelectorAll('script[src*="facebook"]');
    if (scripts.length > 0) {
      scripts.forEach(script => {
        // Cast vers HTMLScriptElement pour accéder à la propriété src
        const scriptElement = script as HTMLScriptElement;
        console.log(scriptElement.src);
      });
    } else {
      console.log('Aucun script Facebook trouvé dans le DOM');
    }
  }
  
  console.groupEnd();
}
