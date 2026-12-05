// Opening sequence, index page only: type the name in the middle of an empty
// page, hold for a beat, then fade the intro away and reveal the site.

(function () {
  var intro = document.getElementById("introScreen");
  var target = document.getElementById("typed");
  if (!intro || !target) return;

  // Each page can set its own typed line with data-text; the home page falls
  // back to the name.
  var NAME = intro.dataset.text || "estelle lee";
  var DURATION = intro.dataset.text ? Math.max(900, NAME.length * 90) : 1500;
  var HOLD = 620; // ms the finished line stays before the fade

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function reveal() {
    intro.classList.add("is-hidden");
    intro.setAttribute("aria-hidden", "true");
    window.setTimeout(function () {
      intro.hidden = true;
    }, 620);
  }

  if (reduced) {
    target.textContent = NAME;
    reveal();
    return;
  }

  var perChar = DURATION / NAME.length;
  var i = 0;

  function step() {
    i += 1;
    target.textContent = NAME.slice(0, i);
    if (i < NAME.length) {
      window.setTimeout(step, perChar);
    } else {
      window.setTimeout(reveal, HOLD);
    }
  }

  requestAnimationFrame(function () {
    window.setTimeout(step, perChar);
  });
})();

// Keep the footer year current.
(function () {
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
