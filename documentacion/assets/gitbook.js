(function () {
  var btn = document.querySelector(".menu-btn");
  var side = document.querySelector(".sidebar");
  if (btn && side) {
    btn.addEventListener("click", function () {
      side.classList.toggle("open");
    });
  }
})();
