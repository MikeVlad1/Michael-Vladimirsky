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

// Talking head: press and drag the portrait (any direction) and it talks,
// like the Canadians on South Park: while the pointer keeps moving, the mouth
// keeps opening and closing; faster dragging talks a little faster. It eases
// shut when you stop or let go. Arrow keys / space also work.
(function() {
  var head = document.getElementById("talkingHead");
  if (!head) { return; }

  var BASE_HZ = 2;        // talking speed at a slow drag (open-close cycles per second)
  var MAX_HZ = 3.5;       // talking speed cap at a fast drag
  var IDLE_MS = 160;      // stop talking this long after the pointer stops moving
  var JIGGLE_MS = 5000;   // reminder jiggle interval

  var open = 0, phase = 0, speed = 0, lastX = 0, lastY = 0, lastMove = 0, lastT = 0;
  var dragging = false, talking = false, animFrame = null;

  function setOpen(v) {
    open = Math.max(0, Math.min(1, v));
    head.style.setProperty("--open", open);
  }

  function stopLoop() { cancelAnimationFrame(animFrame); animFrame = null; }

  // Ease the mouth shut
  function closeSmoothly() {
    stopLoop();
    (function step() {
      if (talking) { return; }
      var next = open * 0.75;
      setOpen(next < 0.01 ? 0 : next);
      if (open > 0) { animFrame = requestAnimationFrame(step); }
    })();
  }

  // Talking loop: runs while the pointer is down. The mouth cycles smoothly
  // closed -> open -> closed for as long as the pointer is moving.
  function talkLoop(now) {
    var dt = Math.min(now - lastT, 50) / 1000;
    lastT = now;
    if (!dragging) { return; }
    var moving = now - lastMove < IDLE_MS;
    if (moving) {
      var hz = Math.min(MAX_HZ, BASE_HZ + speed * 1.5); // speed in px/ms
      phase += hz * dt;
      setOpen((1 - Math.cos(phase * 2 * Math.PI)) / 2);
    } else {
      // pointer is still: finish the current cycle by easing shut
      var next = open * 0.8;
      setOpen(next < 0.01 ? 0 : next);
      if (open === 0) { phase = 0; }
    }
    animFrame = requestAnimationFrame(talkLoop);
  }

  function release() {
    dragging = false;
    talking = false;
    head.classList.remove("dragging");
    closeSmoothly();
  }

  head.addEventListener("pointerdown", function(e) {
    dragging = true;
    talking = true;
    lastX = e.clientX; lastY = e.clientY;
    lastMove = 0; speed = 0; phase = 0;
    head.classList.add("dragging");
    head.classList.remove("jiggle");
    stopLoop();
    head.setPointerCapture(e.pointerId);
    e.preventDefault();
    lastT = performance.now();
    animFrame = requestAnimationFrame(talkLoop);
  });

  head.addEventListener("pointermove", function(e) {
    if (!dragging) { return; }
    var now = performance.now();
    var dist = Math.abs(e.clientX - lastX) + Math.abs(e.clientY - lastY);
    var dt = Math.max(1, now - lastMove);
    if (dist > 0) {
      // smoothed pointer speed in px/ms
      speed = 0.7 * speed + 0.3 * Math.min(3, dist / Math.min(dt, 50));
      lastMove = now;
    }
    lastX = e.clientX; lastY = e.clientY;
  });

  head.addEventListener("pointerup", release);
  head.addEventListener("pointercancel", release);

  head.addEventListener("keydown", function(e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === " ") {
      talking = true;
      stopLoop();
      setOpen(1);
      e.preventDefault();
    }
  });

  head.addEventListener("keyup", function(e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === " ") {
      talking = false;
      closeSmoothly();
    }
  });

  // Jiggle left and right every 5 seconds to hint that the head is clickable
  head.addEventListener("animationend", function() {
    head.classList.remove("jiggle");
  });
  setInterval(function() {
    if (!dragging && !talking && open === 0 && !document.hidden) {
      head.classList.remove("jiggle");
      void head.offsetWidth; // restart the animation
      head.classList.add("jiggle");
    }
  }, JIGGLE_MS);
})();
