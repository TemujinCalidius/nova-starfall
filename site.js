// Extras for the home page. Everything on the site can be read and used without this file.
(() => {
  const stops = [...document.querySelectorAll('[data-stop]')];
  if (!stops.length) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  // The lift panel at the side of the page: one button per stop, and a car that shows where you are.
  const nav = document.createElement('nav');
  nav.className = 'panel';
  nav.setAttribute('aria-label', 'Stops on the way down');
  const car = document.createElement('span');
  car.className = 'panel-car';
  nav.append(car);
  const links = stops.map((s) => {
    const a = document.createElement('a');
    a.href = `#${s.id}`;
    const t = document.createElement('span');
    t.textContent = s.dataset.stop;
    a.append(t);
    nav.append(a);
    return a;
  });
  document.body.append(nav);

  const drawing = document.querySelector('.lift-pic');
  const cab = document.querySelector('.cut .car');
  let now = -1, queued = false;

  function update() {
    queued = false;
    const mid = innerHeight / 2;
    const tops = stops.map((s) => s.getBoundingClientRect().top);
    let i = tops.findLastIndex((t) => t <= mid);
    if (i < 0) i = 0;
    const end = stops[i].getBoundingClientRect().bottom;
    const part = Math.min(1, Math.max(0, (mid - tops[i]) / (end - tops[i])));
    // With reduced motion the car waits at a stop instead of travelling with the page.
    nav.style.setProperty('--at', Math.min(stops.length - 1, still.matches ? i : i + part) / (stops.length - 1));
    if (i !== now) {
      links[now]?.removeAttribute('aria-current');
      links[i].setAttribute('aria-current', 'true');
      now = i;
    }
    let low = stops[i].classList.contains('lower');
    if (drawing) {
      const b = drawing.getBoundingClientRect();
      if (b.top < mid && b.bottom > mid) low = (mid - b.top) / b.height > 0.42;
      if (cab && !still.matches) {
        const p = Math.min(1, Math.max(0, (mid + 40 - b.top) / b.height));
        // The car follows the middle of the screen between the deck (478) and the lower station (1336).
        const y = Math.min(1336, Math.max(478, p * 1500));
        cab.style.transform = `translateY(${y - 478}px)`;
      }
    }
    nav.dataset.mood = low ? 'lower' : 'upper';
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  still.addEventListener('change', () => { if (cab) cab.style.transform = ''; queue(); });
  update();
})();
