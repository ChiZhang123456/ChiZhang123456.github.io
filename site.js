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

const progress = document.querySelector('.progress');
const sections = [...document.querySelectorAll('header nav a[href^="#"]')].map(link => ({
  link, section: document.querySelector(link.hash)
}));

function updateReadingPosition() {
  const distance = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${distance > 0 ? scrollY / distance : 0})`;
  if (!sections.length) return;
  const active = sections.filter(({ section }) =>
    section.getBoundingClientRect().top <= Math.max(125, innerHeight * 0.23)
  ).pop() || sections[0];
  for (const item of sections) {
    if (item === active) item.link.setAttribute('aria-current', 'location');
    else item.link.removeAttribute('aria-current');
  }
}

window.addEventListener('scroll', updateReadingPosition, { passive: true });
window.addEventListener('resize', updateReadingPosition);
window.addEventListener('load', updateReadingPosition);
updateReadingPosition();

// Decorative stippled globe, projected from a latitude and longitude grid.
const space = document.querySelector('.space');
const globe = space.querySelector('canvas').getContext('2d');
const { sin, cos, PI } = Math;
globe.translate(240, 240);
globe.rotate(-0.32);
for (let row = 1; row < 88; row++) {
  const lat = PI * (row / 88 - 0.5);
  const samples = Math.round(88 * cos(lat));
  for (let col = 0; col < samples; col++) {
    const lon = PI * (col / samples - 0.5);
    const x = cos(lat) * sin(lon);
    const y = sin(lat);
    const z = cos(lat) * cos(lon);
    const terrain = sin(10*x + 3*sin(7*y)) + cos(22*y + 3*x) + sin(37*x + 14*y);
    const shade = (1 + x - y + z) / 3;
    globe.fillStyle = Math.abs(y) > 0.93 ? '#83b7cc' : terrain > 0 ? '#ef8155' : '#b64f39';
    globe.globalAlpha = Math.min(1, 0.52 + 0.35*shade);
    globe.beginPath();
    globe.arc(232*x, 232*y, 2.7 + shade + terrain*0.45, 0, 2*PI);
    globe.fill();
  }
}

// Animate dashed strokes along the solar wind curves.
const tracks = Array.from({length: 18}, (_, i) => {
  const y = 100 + i * 18;
  return `<path d="M-20 ${y} C160 ${y + 80} 170 ${600 - i*23} 410 ${540 - i*29}"/>`;
});
space.insertAdjacentHTML('beforeend', `
  <svg class="wind" viewBox="0 0 400 600">
    ${tracks.join('')}
    <g class="particles">${tracks.filter((_, i) => i % 3 === 0).join('')}</g>
  </svg>
  <svg class="orbit" viewBox="-180 -180 360 360">
    <circle r="146" stroke-dasharray="1 7"/>
    <circle r="114"/>
    <ellipse rx="176" ry="53" transform="rotate(-36)"/>
    <ellipse rx="168" ry="71" transform="rotate(26)" stroke-dasharray="3 6"/>
    <g class="satellite"><circle cx="114" r="4"/></g>
    <g class="satellite outer"><circle cy="146" r="3"/></g>
  </svg>`);
