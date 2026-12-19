// Reuse the clan illustrator for full-width scenery without changing save data.
if (!HEADLESS && typeof MutationObserver !== 'undefined' && document.documentElement) {
  const root = document.documentElement;
  function paintLandscape() {
    const theme = root.getAttribute('data-shindai-theme') || 'navy';
    let svg = clanVista(theme);
    if (theme === 'crimson') {
      const lacquer = {'#071828':'#100f0e','#acd7ed':'#e5af78','#3e7291':'#a52b23','#102741':'#28171a','#fff7dd':'#ffd691'};
      svg = svg.replace(/#[0-9a-f]{6}/gi, color => lacquer[color] || color);
    }
    root.style.setProperty('--landscape', 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")');
  }
  paintLandscape();
  new MutationObserver(paintLandscape).observe(root, {attributes:true, attributeFilter:['data-shindai-theme']});
}
