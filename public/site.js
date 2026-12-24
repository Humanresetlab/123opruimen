document.documentElement.classList.add("js");
const menu = document.querySelector(".menu");
const nav = document.querySelector(".nav");
const zet = (open) => {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
  menu.textContent = open ? "Sluiten" : "Menu";
};
menu.addEventListener("click", () => zet(!nav.classList.contains("open")));
nav.addEventListener("click", (e) => e.target.closest("a") && zet(false));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) { zet(false); menu.focus(); }
});
