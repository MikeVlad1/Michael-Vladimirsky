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

// Talking head: drag the portrait down to open its mouth (like the Canadians
// on South Park); it snaps shut when released. Arrow-down key works too.
(function() {
  var head = document.getElementById("talkingHead");
  if (!head) { return; }

  var open = 0, startY = 0, startOpen = 0, dragging = false;

  var MAX_ANGLE = 38; // degrees; keep in sync with the CSS rotate(); top half lifts counterclockwise
  var wedge = document.getElementById("mouthWedge");
  var HINGE = [138, 216]; // image px (505 x 494): back of the head (left edge) on the cut line
  var CUT_START = [326, 305]; // image px: front of the face (right edge) on the cut line
  var animFrame = null;

  // The dark mouth interior is the gap between the cut line and the lifted top half
  function drawWedge(angleDeg) {
    var a = -angleDeg * Math.PI / 180;
    var dx = CUT_START[0] - HINGE[0], dy = CUT_START[1] - HINGE[1];
    var x = HINGE[0] + dx * Math.cos(a) - dy * Math.sin(a);
    var y = HINGE[1] + dx * Math.sin(a) + dy * Math.cos(a);
    wedge.setAttribute("points", HINGE.join(",") + " " + CUT_START.join(",") + " " + x.toFixed(1) + "," + y.toFixed(1));
  }

  function setOpen(v) {
    open = Math.max(0, Math.min(1, v));
    head.style.setProperty("--open", open);
    drawWedge(open * MAX_ANGLE);
  }

  // Ease the mouth shut (keeps the wedge in step with the CSS-rotated top half)
  function closeSmoothly() {
    cancelAnimationFrame(animFrame);
    (function step() {
      if (dragging) { return; }
      var next = open * 0.7;
      setOpen(next < 0.01 ? 0 : next);
      if (open > 0) { animFrame = requestAnimationFrame(step); }
    })();
  }

  function stopNudging() {
    head.classList.remove("nudge");
  }

  function release() {
    dragging = false;
    head.classList.remove("dragging");
    closeSmoothly();
  }

  head.classList.add("nudge");

  head.addEventListener("pointerdown", function(e) {
    dragging = true;
    startY = e.clientY;
    startOpen = open;
    head.classList.add("dragging");
    cancelAnimationFrame(animFrame);
    stopNudging();
    head.setPointerCapture(e.pointerId);
    e.preventDefault();
  });

  head.addEventListener("pointermove", function(e) {
    if (dragging) {
      setOpen(startOpen + (e.clientY - startY) / 120);
    }
  });

  head.addEventListener("pointerup", release);
  head.addEventListener("pointercancel", release);

  head.addEventListener("keydown", function(e) {
    if (e.key === "ArrowDown" || e.key === " ") {
      stopNudging();
      cancelAnimationFrame(animFrame);
      setOpen(1);
      e.preventDefault();
    }
  });

  head.addEventListener("keyup", function(e) {
    if (e.key === "ArrowDown" || e.key === " ") {
      closeSmoothly();
    }
  });
})();
