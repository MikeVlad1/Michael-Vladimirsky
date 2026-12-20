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

// Talking head: drag the portrait up or down to make it talk (like the
// Canadians on South Park). A tiny drag opens the mouth fully; dragging back
// closes it, so wiggling the mouse up and down quickly makes it talk fast.
// It eases shut on release. Arrow-down / space also work.
(function() {
  var head = document.getElementById("talkingHead");
  if (!head) { return; }

  var GAIN = 8;           // px of drag for a full open/close
  var JIGGLE_MS = 5000;   // reminder jiggle interval

  var open = 0, lastY = 0, offset = 0, dragging = false, animFrame = null;

  function setOpen(v) {
    open = Math.max(0, Math.min(1, v));
    head.style.setProperty("--open", open);
  }

  // Ease the mouth shut
  function closeSmoothly() {
    cancelAnimationFrame(animFrame);
    (function step() {
      if (dragging) { return; }
      var next = open * 0.7;
      setOpen(next < 0.01 ? 0 : next);
      if (open > 0) { animFrame = requestAnimationFrame(step); }
    })();
  }

  function release() {
    dragging = false;
    head.classList.remove("dragging");
    closeSmoothly();
  }

  head.addEventListener("pointerdown", function(e) {
    dragging = true;
    lastY = e.clientY;
    offset = 0;
    head.classList.add("dragging");
    head.classList.remove("jiggle");
    cancelAnimationFrame(animFrame);
    head.setPointerCapture(e.pointerId);
    e.preventDefault();
  });

  // The jaw follows a leash GAIN px long: the mouth is open in proportion to
  // how far the pointer is from the leash's anchor, in either direction.
  // Reversing direction therefore closes it after GAIN px and opens it again
  // after another GAIN px, so drag speed sets talking speed.
  head.addEventListener("pointermove", function(e) {
    if (!dragging) { return; }
    offset += e.clientY - lastY;
    lastY = e.clientY;
    offset = Math.max(-GAIN, Math.min(GAIN, offset));
    setOpen(Math.abs(offset) / GAIN);
  });

  head.addEventListener("pointerup", release);
  head.addEventListener("pointercancel", release);

  head.addEventListener("keydown", function(e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === " ") {
      cancelAnimationFrame(animFrame);
      setOpen(1);
      e.preventDefault();
    }
  });

  head.addEventListener("keyup", function(e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === " ") {
      closeSmoothly();
    }
  });

  // Jiggle left and right every 5 seconds to hint that the head is clickable
  head.addEventListener("animationend", function() {
    head.classList.remove("jiggle");
  });
  setInterval(function() {
    if (!dragging && open === 0 && !document.hidden) {
      head.classList.remove("jiggle");
      void head.offsetWidth; // restart the animation
      head.classList.add("jiggle");
    }
  }, JIGGLE_MS);
})();
