const toggle=document.querySelector("#navToggle");
const nav=document.querySelector("#nav");
toggle?.addEventListener("click",()=>nav.classList.toggle("open"));
nav?.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>nav.classList.remove("open")));


// Compact floating menu that stays available while exploring the café.
const floatingMenu = document.querySelector('#floatingMenu');
const menuToggle = document.querySelector('#floatingMenuToggle');
const menuPanel = document.querySelector('#floatingMenuPanel');
const menuClose = document.querySelector('#floatingMenuClose');
function setMenuOpen(open) {
  if (!floatingMenu || !menuToggle || !menuPanel) return;
  floatingMenu.classList.toggle('open', open);
  menuPanel.hidden = !open;
  menuToggle.setAttribute('aria-expanded', String(open));
}
menuToggle?.addEventListener('click', () => setMenuOpen(menuPanel.hidden));
menuClose?.addEventListener('click', () => setMenuOpen(false));
menuPanel?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenuOpen(false)));
document.addEventListener('keydown', event => { if (event.key === 'Escape') setMenuOpen(false); });
