// Sun/moon theme toggle, and a gentle fade-in on first visit.
(function () {
  var root = document.documentElement;
  var btns = document.querySelectorAll(".toggle");

  function label() {
    var text = root.classList.contains("dark") ? "sun." : "moon.";
    btns.forEach(function (b) { b.textContent = text; });
  }
  label();

  btns.forEach(function (b) {
    b.addEventListener("click", function () {
      var dark = root.classList.toggle("dark");
      try { sessionStorage.setItem("lights", dark ? "off" : "on"); } catch (e) {}
      label();
    });
  });

  // Fade sections in one after another, only on the first page of a visit.
  var items = document.querySelectorAll(".fade");
  var seen = false;
  try { seen = sessionStorage.getItem("seen") === "1"; sessionStorage.setItem("seen", "1"); } catch (e) {}
  var step = seen ? 0 : 140;
  items.forEach(function (el, i) {
    setTimeout(function () { el.classList.add("shown"); }, 60 + i * step);
  });
})();
