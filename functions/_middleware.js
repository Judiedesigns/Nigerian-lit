// Send visitors on old or alternate addresses to the main one, keeping the
// path and ?book= link. Preview builds (abc123.nigerian-lit.pages.dev) are left alone.
const MAIN = "nigerianlit.com";
const OLD_HOSTS = new Set(["nigerian-lit.pages.dev", "www.nigerianlit.com"]);

export async function onRequest({ request, next }) {
  const url = new URL(request.url);
  if (OLD_HOSTS.has(url.hostname) && (request.method === "GET" || request.method === "HEAD")) {
    url.hostname = MAIN;
    url.protocol = "https:";
    url.port = "";
    return Response.redirect(url.toString(), 301);
  }
  return next();
}
