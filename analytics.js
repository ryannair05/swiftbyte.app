// Google Analytics for the Halls Firebase project's web stream, loaded on every page except
// /download.html (which tags poster scans itself) and /meetandeat/open/ (whose CSP forbids it).
// Only the path is reported, never the query string, so details in shared links stay private.
(function () {
  var id = "G-ZE55755C93";
  var tag = document.createElement("script");
  tag.async = true;
  tag.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
  document.head.appendChild(tag);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", id, { page_location: location.origin + location.pathname });
})();
