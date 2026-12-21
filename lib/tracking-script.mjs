// Inline tracking script injected into <head> on every page (see app/layout.tsx).
// Kept as a plain JS string so test/tracking.test.mjs can execute the exact code
// that ships, in a Node vm sandbox.
//
//  - TikTok pixel: base code + PageView. Only browser event is ClickButton on a
//    service link. Lead is sent server-side by Beacon.
//  - Meta pixel: PageView, plus OfferClick (custom) on service-link clicks.
//  - Every <a data-service="..."> gets a Beacon tracking href with sub1/sub2,
//    sub3-5, UTMs, fbclid/fbp/fbc, ttclid/ttp forwarded. Clicks always use native
//    anchor navigation; analytics failures cannot block them.

export const BEACON_TRACKING_BASE = 'https://track.beaconaffiliates.com/c/-zjrXgp2CbtSmgtz';
export const META_PIXEL_ID = '1704418213974680';
export const TIKTOK_PIXEL_ID = 'DAIN273C77UES975010G';

/** Static fallback href used in server HTML before the script upgrades the link. */
export function staticBeaconHref(service) {
  return BEACON_TRACKING_BASE + '?sub1=organic&sub2=' + encodeURIComponent(service);
}

export const TRACKING_SCRIPT = String.raw`
!function (w, d, t) {
  w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js",o=n&&n.partner;ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};n=document.createElement("script");n.type="text/javascript",n.async=!0,n.src=r+"?sdkid="+e+"&lib="+t;e=document.getElementsByTagName("script")[0];e.parentNode.insertBefore(n,e)};
  ttq.load('DAIN273C77UES975010G');
  ttq.page();
}(window, document, 'ttq');

!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init','1704418213974680');
fbq('track','PageView');

var BEACON_TRACKING_BASE = 'https://track.beaconaffiliates.com/c/-zjrXgp2CbtSmgtz';
var FORWARDED_PAGE_PARAMS = [
  'sub3',
  'sub4',
  'sub5',
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  'fbclid',
  'ttclid'
];

function tqCookie(name) {
  var prefix = name + '=';
  var match = document.cookie.split(';').map(function(cookie) {
    return cookie.trim();
  }).find(function(cookie) {
    return cookie.indexOf(prefix) === 0;
  });

  if (!match) return '';

  try {
    return decodeURIComponent(match.slice(prefix.length));
  } catch (e) {
    return match.slice(prefix.length);
  }
}

function tqBeaconUrl(service) {
  var pageParams = new URLSearchParams(window.location.search);
  var beaconUrl = new URL(BEACON_TRACKING_BASE);
  var source = pageParams.get('sub1') || pageParams.get('utm_source') || 'organic';

  beaconUrl.searchParams.set('sub1', source);
  beaconUrl.searchParams.set('sub2', service);

  FORWARDED_PAGE_PARAMS.forEach(function(param) {
    var value = pageParams.get(param);
    if (value) beaconUrl.searchParams.set(param, value);
  });

  var fbclid = pageParams.get('fbclid');
  var fbp = tqCookie('_fbp') || pageParams.get('fbp');
  var fbc = tqCookie('_fbc') || pageParams.get('fbc');

  if (!fbc && fbclid) {
    fbc = 'fb.1.' + Date.now() + '.' + fbclid;
  }

  if (fbp) beaconUrl.searchParams.set('fbp', fbp);
  if (fbc) beaconUrl.searchParams.set('fbc', fbc);

  // TikTok first-party identity: forward _ttp cookie (or ttp param) to Beacon when present. Never fabricated.
  var ttp = tqCookie('_ttp') || pageParams.get('ttp');
  if (ttp) beaconUrl.searchParams.set('ttp', ttp);

  return beaconUrl.toString();
}

function tqGo(event, link, service) {
  var destination = tqBeaconUrl(service);
  link.href = destination;
  try{fbq('trackCustom','OfferClick',{content_name:service});}catch(e){}
  try{ttq.track('ClickButton',{content_name:service});}catch(e){}
  return true;
}

function tqPrepareLinks() {
  document.querySelectorAll('a[data-service]').forEach(function(link) {
    link.href = tqBeaconUrl(link.dataset.service);
  });
}

window.tqBeaconUrl = tqBeaconUrl;
window.tqGo = tqGo;
window.tqPrepareLinks = tqPrepareLinks;

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', tqPrepareLinks);
} else {
  tqPrepareLinks();
}
`;
