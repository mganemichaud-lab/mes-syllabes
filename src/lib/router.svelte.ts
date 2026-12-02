// Hash routes: #/lecon/m/ecouter, #/tableau/m, #/enseignant. Hash links work on
// any static host and can be shared as-is (link or QR code).
export const route = $state({ path: [] as string[] });

function parse() {
  route.path = location.hash
    .replace(/^#\/?/, '')
    .split('/')
    .filter(Boolean)
    .map(decodeURIComponent);
}

parse();
window.addEventListener('hashchange', parse);

export const href = (...parts: string[]) => '#/' + parts.map(encodeURIComponent).join('/');

export function go(...parts: string[]) {
  location.hash = href(...parts);
}

/** Absolute URL of a route, for links and QR codes. */
export const absolute = (...parts: string[]) => location.href.split('#')[0] + href(...parts);
