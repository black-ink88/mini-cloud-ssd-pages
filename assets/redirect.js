const previousSection = window.location.hash.slice(1);
const destination = Array.from(document.querySelectorAll("[data-previous]"))
  .find((link) => link.dataset.previous === previousSection)
  ?? document.getElementById("destination");

window.location.replace(destination.href);
