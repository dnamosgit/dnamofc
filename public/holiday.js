/* DNAMO FC holiday popup with a spinning icon ring.
   This is the supplied snippet (holiday-popup.html), moved into its own file so the site's content-security
   policy accepts it. Its CSS is at the end of styles.css. The images are in /images/holiday/.
   It picks the holiday by date, shows once per visit, and closes on click, Escape, or after 3 seconds.
   Only the outer ring spins; the logo stays still.
   Additions the install notes ask for that the supplied snippet did not contain:
     - ?dnamo_holiday=<name> forces a holiday (and ignores the once-per-visit limit), for testing
     - Escape closes it
   And two for this site: on phones and tablets it waits for the logo splash screen to finish, and while it is
   up it sets window.dnamoHolidayBusy so the "Upcoming event" pop-up (popup.js) waits until it has closed. */
(function () {
  var IMG_PATH = "/images/holiday/";
  var SHOW_MS = 3000;               // how long the popup stays up (3 seconds, at the owner's request)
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

  if (!pick) return;
  if (!forced) {
    try { if (sessionStorage.getItem("dnamoHolidaySeen")) return; sessionStorage.setItem("dnamoHolidaySeen", "1"); } catch (e) {}
  }

  window.dnamoHolidayBusy = true;     // popup.js waits while this is true
  var wrap = document.createElement("div");
  wrap.id = "dnamo-holiday";
  wrap.innerHTML =
    '<div class="dh-stack">' +
      '<img class="dh-ring" alt="" src="' + IMG_PATH + 'ring_' + pick + '.png">' +
      '<img class="dh-logo" alt="DNAMO Football Club" src="' + IMG_PATH + 'logo.png">' +
    '</div>';
  function onKey(e) { if (e.key === "Escape") close(); }
  function close() {
    document.removeEventListener("keydown", onKey);
    window.dnamoHolidayBusy = false;
    wrap.classList.add("leaving");
    setTimeout(function () { wrap.remove(); }, 600);
  }
  wrap.addEventListener("click", close);

  // On phones and tablets the site opens with its logo screen; wait for it to clear first
  function afterSplash(go) {
    var tries = 0;
    (function check() {
      var s = document.querySelector(".splash");
      if (s && getComputedStyle(s).display !== "none" && getComputedStyle(s).visibility !== "hidden" && tries++ < 40) {
        setTimeout(check, 200);
        return;
      }
      go();
    })();
  }

  var logo = wrap.querySelector(".dh-logo");
  logo.onerror = function () { window.dnamoHolidayBusy = false; };   // a missing image must never hold anything up
  logo.onload = function () {
    afterSplash(function () {
      document.body.appendChild(wrap);
      document.addEventListener("keydown", onKey);
      requestAnimationFrame(function () { wrap.classList.add("show"); });
      setTimeout(close, SHOW_MS);
    });
  };
})();
