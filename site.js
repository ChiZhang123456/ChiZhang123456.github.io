const theme = document.querySelector('#theme');
function applyTheme(dark) {
  document.documentElement.classList.toggle('dark', dark);
  theme.setAttribute('aria-pressed', String(dark));
}
try { applyTheme(localStorage.getItem('theme') === 'dark'); } catch {}
theme.hidden = false;
theme.onclick = () => {
  const dark = !document.documentElement.classList.contains('dark');
  applyTheme(dark);
  try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch {}
};

const deck = document.querySelector('.horizontal-deck');
if (deck) {
  const slides = [...deck.children];
  const links = [...document.querySelectorAll('header nav a[href^="#"]')];
  const dots = links.map(link => {
    const dot = link.cloneNode(false);
    dot.setAttribute('aria-label', link.textContent);
    document.querySelector('.dots').append(dot);
    return dot;
  });
  let current;
  function update() {
    const index = Math.round(deck.scrollLeft / deck.clientWidth);
    if (index === current || !slides[index]) return;
    current = index;
    links.forEach((link, i) => {
      for (const item of [link, dots[i]]) {
        if (i === index) item.setAttribute('aria-current', 'location');
        else item.removeAttribute('aria-current');
      }
    });
    for (const [selector, target] of [['.prev', index - 1], ['.next', index + 1]]) {
      const arrow = document.querySelector(selector);
      if (slides[target]) arrow.href = links[target].hash;
      else arrow.removeAttribute('href');
    }
  }
  deck.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    links[current + (event.key === 'ArrowLeft' ? -1 : 1)]?.click();
  });
}
