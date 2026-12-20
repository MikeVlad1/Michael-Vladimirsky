function openTab(tabName, elmnt, color) {
  var i, tabcontent, tablinks;

  // Hide all tab content
  tabcontent = document.getElementsByClassName("tabcontent");
  for (i = 0; i < tabcontent.length; i++) {
    tabcontent[i].style.display = "none";
  }

  // Reset all tab button colors
  tablinks = document.getElementsByClassName("tablink");
  for (i = 0; i < tablinks.length; i++) {
    tablinks[i].style.backgroundColor = "";
  }

  // Show selected tab and color the button
  document.getElementById(tabName).style.display = "block";
  elmnt.style.backgroundColor = color;
}

// Open default tab on page load (only on pages that actually have one)
window.addEventListener("load", function() {
  var defaultTab = document.getElementById("defaultOpen");
  if (defaultTab) {
    defaultTab.click();
  }
});




// Letter animation on the home page: play the full spin once per mouse-over,
// even if the cursor leaves the letter before the animation finishes.
document.querySelectorAll(".column img").forEach(function(letter) {
  letter.addEventListener("pointerenter", function() {
    if (!letter.classList.contains("spin")) {
      letter.classList.add("spin");
    }
  });
  letter.addEventListener("animationend", function() {
    letter.classList.remove("spin");
  });
});

// Talking head, like the Canadians on South Park: the top half of the head
// flaps on a hinge at the back, snapping fully open and fully shut (never
// partway). It talks on its own in bursts. Press and drag it (any direction)
// to make it talk continuously while the pointer moves; faster drag talks a
// little faster. Arrow keys / space hold the mouth open.
(function() {
  var head = document.getElementById("talkingHead");
  if (!head) { return; }

  var reduceMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var IDLE_MS = 160;                   // drag talking stops this long after the pointer stops
  var FLAP_OPEN_MS = 170;              // auto-talk: time held open per flap
  var FLAP_SHUT_MS = 130;              // auto-talk: time held shut between flaps
  var BURST_FLAPS = [3, 6];            // auto-talk: flaps per burst (min, max)
  var PAUSE_MS = [1100, 2300];         // auto-talk: pause between bursts (min, max)

  var open = 0, speed = 0, lastX = 0, lastY = 0, lastMove = 0;
  var dragging = false, keyHeld = false;
  var autoTimer = null, dragTimer = null;

  function rand(range) { return range[0] + Math.random() * (range[1] - range[0]); }
  function setOpen(v) {
    open = v ? 1 : 0;
    head.style.setProperty("--open", open);
  }

  // ---- Auto-talk: bursts of snap-open / snap-shut flaps, then a pause ----
  function stopAuto() { clearTimeout(autoTimer); autoTimer = null; setOpen(0); }

  function startAuto() {
    if (reduceMotion || dragging || keyHeld) { return; }
    clearTimeout(autoTimer);
    var flaps = Math.round(rand(BURST_FLAPS));
    (function flap() {
      if (dragging || keyHeld) { return; }
      if (flaps-- <= 0) {
        setOpen(0);
        autoTimer = setTimeout(startAuto, rand(PAUSE_MS));
        return;
      }
      setOpen(1);
      autoTimer = setTimeout(function() {
        setOpen(0);
        autoTimer = setTimeout(flap, FLAP_SHUT_MS);
      }, FLAP_OPEN_MS);
    })();
  }

  // ---- Drag-talk: flap for as long as the pointer keeps moving ----
  function dragFlap() {
    if (!dragging) { return; }
    if (performance.now() - lastMove < IDLE_MS) {
      setOpen(open ? 0 : 1);
      var half = Math.max(140, 250 - speed * 70); // ms per open or shut
      dragTimer = setTimeout(dragFlap, half);
    } else {
      setOpen(0);
      dragTimer = null; // pointermove restarts it
    }
  }

  function release() {
    dragging = false;
    clearTimeout(dragTimer); dragTimer = null;
    head.classList.remove("dragging");
    setOpen(0);
    autoTimer = setTimeout(startAuto, 900);
  }

  head.addEventListener("pointerdown", function(e) {
    dragging = true;
    stopAuto();
    lastX = e.clientX; lastY = e.clientY; lastMove = 0; speed = 0;
    head.classList.add("dragging");
    head.setPointerCapture(e.pointerId);
    e.preventDefault();
  });

  head.addEventListener("pointermove", function(e) {
    if (!dragging) { return; }
    var now = performance.now();
    var dist = Math.abs(e.clientX - lastX) + Math.abs(e.clientY - lastY);
    if (dist > 0) {
      var dt = Math.min(50, Math.max(1, now - lastMove));
      speed = 0.7 * speed + 0.3 * Math.min(3, dist / dt); // px/ms, smoothed
      lastMove = now;
      if (!dragTimer) { setOpen(1); dragTimer = setTimeout(dragFlap, 200); }
    }
    lastX = e.clientX; lastY = e.clientY;
  });

  head.addEventListener("pointerup", release);
  head.addEventListener("pointercancel", release);

  head.addEventListener("keydown", function(e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === " ") {
      keyHeld = true;
      stopAuto();
      setOpen(1);
      e.preventDefault();
    }
  });
  head.addEventListener("keyup", function(e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === " ") {
      keyHeld = false;
      setOpen(0);
      autoTimer = setTimeout(startAuto, 900);
    }
  });

  // Pause the idle talking while the tab is hidden
  document.addEventListener("visibilitychange", function() {
    if (document.hidden) { if (!dragging && !keyHeld) { stopAuto(); } }
    else if (!dragging && !keyHeld) { startAuto(); }
  });

  autoTimer = setTimeout(startAuto, 800);
})();
