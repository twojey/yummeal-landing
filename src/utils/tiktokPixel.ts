declare global {
  interface Window {
    ttq?: {
      (command: string, ...args: unknown[]): void;
      track?: (event: string, params?: Record<string, unknown>, options?: Record<string, unknown>) => void;
      page?: (...args: unknown[]) => void;
    };
  }
}

import { isRecruitmentPath } from './facebookPixel';

const TIKTOK_PIXEL_ID = 'D52PA73C77U9OKD595VG';

/**
 * Pixel TikTok dédié au recrutement créateurs (« Kroaze - YML », créé le
 * 29/11/2026, compte « Yummeal ads »). Chargé À LA PLACE du pixel de l'app
 * sur /creators et /ambassadeur. Même ID dans la marque Yummeal sur Kroaze.
 */
export const RECRUITMENT_TIKTOK_PIXEL_ID = 'DC60VFRC77UDILIQK3G0';

let snippetInjected = false;

const tiktokSnippet = (pixelId: string): string => `!function (w, d, t) {
  w.TiktokAnalyticsObject = t;
  var ttq = w[t] = w[t] || [];
  ttq.methods = ["page","track","identify","instances","debug","on","off","upload"];
  ttq.setAndDefer = function (t, e) {
    t[e] = function () {
      t.push([e].concat(Array.prototype.slice.call(arguments, 0)));
    };
  };
  for (var i = 0; i < ttq.methods.length; i++) {
    ttq.setAndDefer(ttq, ttq.methods[i]);
  }
  ttq.instance = function (t) {
    var e = ttq._i[t] || [];
    if (!e.initialize) {
      e._u = "https://analytics.tiktok.com/i18n/pixel/events.js";
      e.initialize = true;
      e.page = ttq.page;
      e.track = ttq.track;
    }
    ttq._i[t] = e;
    return e;
  };
  ttq.load = function (t) {
    var e = document.createElement("script");
    e.type = "text/javascript";
    e.async = true;
    e.src = "https://analytics.tiktok.com/i18n/pixel/events.js?sdkid=" + t + "&lib=" + t;
    var n = document.getElementsByTagName("script")[0];
    n.parentNode.insertBefore(e, n);
  };
  ttq.load("${pixelId}");
}(window, document, "ttq");`;

const injectTikTokSnippet = (): void => {
  if (snippetInjected || typeof document === 'undefined') return;

  const existing = document.querySelector('script[data-tiktok-pixel]');
  if (existing) {
    snippetInjected = true;
    return;
  }

  const script = document.createElement('script');
  script.setAttribute('data-tiktok-pixel', 'true');
  script.innerHTML = tiktokSnippet(
    isRecruitmentPath(window.location.pathname)
      ? RECRUITMENT_TIKTOK_PIXEL_ID
      : TIKTOK_PIXEL_ID,
  );
  document.head.appendChild(script);
  snippetInjected = true;
};

export const initTikTokPixel = (): void => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  injectTikTokSnippet();

  // Les méthodes page/track existent immédiatement (elles pushent dans la queue)
  // page() est l'event de vue de page de TikTok ; « PageView » n'est pas un
  // event standard TikTok et faisait doublon.
  window.ttq?.page?.();
  console.log('[TikTok Pixel] Initialisé (snippet injecté)');
};

export const trackTikTokEvent = (
  eventName: string,
  properties?: Record<string, unknown>,
  options?: Record<string, unknown>,
): void => {
  if (typeof window === 'undefined' || !window.ttq?.track) {
    console.warn('[TikTok Pixel] Non initialisé, événement ignoré:', eventName);
    return;
  }

  window.ttq.track(eventName, properties || {}, options || {});
  console.log(`[TikTok Pixel] Événement envoyé: ${eventName}`, { properties, options });
};
