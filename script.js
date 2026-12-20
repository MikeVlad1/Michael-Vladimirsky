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




// Letter and portrait animation on the home page: play the full spin once per mouse-over,
// even if the cursor leaves the letter before the animation finishes.
document.querySelectorAll(".column img, .text-content img").forEach(function(letter) {
  letter.addEventListener("pointerenter", function() {
    if (!letter.classList.contains("spin")) {
      letter.classList.add("spin");
    }
  });
  letter.addEventListener("animationend", function() {
    letter.classList.remove("spin");
  });
});
