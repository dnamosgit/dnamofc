/* DNAMO FC loading screen and holiday popup.
   Based on the supplied snippet (holiday-popup.html), moved into its own file so the site's content-security
   policy accepts it. Its CSS is in styles.css (.dh-screen). The images are in /images/holiday/.

   On phones and tablets the site opens with a loading screen, once per visit: the club crest on a plain background.
   On a holiday that same screen shows the crest inside a slowly spinning ring of holiday icons, in place of
   the plain crest. On a computer there is no loading screen; on a holiday the same screen appears as a popup.
   It picks the holiday by date, shows once per visit, and closes on click, Escape, or after 3 seconds.
   Only the outer ring spins; the logo stays still.

   Additions the install notes ask for that the supplied snippet did not contain:
     - ?dnamo_holiday=<name> forces a holiday (and ignores the once-per-visit limit), for testing
     - Escape closes it
   And for this site: while it is up it sets window.dnamoHolidayBusy so the "Upcoming event" pop-up (popup.js)
   waits until it has closed. */
(function () {
  var IMG_PATH = "/images/holiday/";
  var SHOW_MS = 3000;               // how long the screen stays up (3 seconds, at the owner's request)
  var NAMES = ["christmas", "halloween", "thanksgiving", "new-year", "valentines", "st-patricks", "4th-of-july"];
  var d = new Date(), v = (d.getMonth() + 1) * 100 + d.getDate();
  function between(a, b) { return v >= a && v <= b; }   // dates as MMDD numbers
  var pick =
    (between(1227, 1231) || between(101, 107)) ? "new-year" :
    between(207, 215)   ? "valentines" :
    between(310, 318)   ? "st-patricks" :
    between(628, 705)   ? "4th-of-july" :
    between(1015, 1031) ? "halloween" :
    between(1101, 1130) ? "thanksgiving" :
    between(1201, 1226) ? "christmas" : null;

  // Testing: ?dnamo_holiday=christmas shows that holiday whatever the date, every time
  var forced = null;
  try { forced = new URLSearchParams(window.location.search).get("dnamo_holiday"); } catch (e) {}
  if (forced && NAMES.indexOf(forced) > -1) pick = forced; else forced = null;

  // Is there a holiday screen to show? Once per visit, unless forced.
  var holiday = !!pick;
  if (holiday && !forced) {
    try { if (sessionStorage.getItem("dnamoHolidaySeen")) holiday = false; } catch (e) {}
  }

  // The loading screen is already in the page on phones and tablets (the stylesheet shows it at once)
  var splash = document.querySelector(".splash");
  var onSplash = !!splash && getComputedStyle(splash).display !== "none";

  if (!onSplash && !holiday) return;
  try {
    if (holiday && !forced) sessionStorage.setItem("dnamoHolidaySeen", "1");
    if (onSplash) sessionStorage.setItem("dnamoFcSplash", "1");
  } catch (e) {}

  window.dnamoHolidayBusy = true;     // popup.js waits while this is true

  var screen, stack, logo, ring = null;
  if (onSplash) {
    screen = splash;
    stack = splash.querySelector(".dh-stack");
    logo = splash.querySelector(".dh-logo");
    if (holiday) {                    // the holiday crest replaces the plain one
      logo.src = IMG_PATH + "logo.png";
      logo.alt = "DNAMO Football Club";
    }
  } else {
    screen = document.createElement("div");
    screen.id = "dnamo-holiday";
    screen.className = "dh-screen";
    stack = document.createElement("div");
    stack.className = "dh-stack";
    logo = document.createElement("img");
    logo.className = "dh-logo";
    logo.alt = "DNAMO Football Club";
    logo.src = IMG_PATH + "logo.png";
    stack.appendChild(logo);
    screen.appendChild(stack);
  }
  if (holiday) {                      // the ring sits behind the crest, so it comes first
    ring = document.createElement("img");
    ring.className = "dh-ring";
    ring.alt = "";
    ring.src = IMG_PATH + "ring_" + pick + ".png";
    stack.insertBefore(ring, stack.firstChild);
  }

  function onKey(e) { if (e.key === "Escape") close(); }
  function close() {
    document.removeEventListener("keydown", onKey);
    window.dnamoHolidayBusy = false;
    screen.classList.add("leaving");
    setTimeout(function () {
      if (onSplash) screen.classList.add("done"); else screen.remove();
    }, 600);
  }
  screen.addEventListener("click", close);

  // Fade in once the pictures are in, so a half-loaded crest is never seen. A missing picture on the loading
  // screen is skipped after 2.5 seconds; on a popup it simply stops the popup (it never leaves a blank screen).
  var waiting = ring ? 2 : 1, started = false;
  function start() {
    if (started) return;
    started = true;
    if (!onSplash) document.body.appendChild(screen);
    document.addEventListener("keydown", onKey);
    requestAnimationFrame(function () { screen.classList.add("show"); });
    setTimeout(close, SHOW_MS);
  }
  function loaded() { if (--waiting <= 0) start(); }
  function failed() {
    if (onSplash) loaded(); else window.dnamoHolidayBusy = false;
  }
  [logo, ring].forEach(function (img) {
    if (!img) return;
    if (img.complete && img.naturalWidth > 0) loaded();
    else { img.addEventListener("load", loaded); img.addEventListener("error", failed); }
  });
  if (onSplash) setTimeout(start, 2500);
})();
