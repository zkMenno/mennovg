// T-036: runs before first paint (classic script, CSP script-src 'self'). Shows the Dark poster when
// the visitor's stored theme is Dark, or Auto after dark (matches isNight in timeOfDay.ts). Same key as THEME_KEY in src/scene/timeOfDay.ts (T-032).
(function () {
  try {
    var t = localStorage.getItem('mennovg:theme');
    var h = new Date().getHours() + new Date().getMinutes() / 60;
    if (t === 'evening' || (t === 'auto' && (h >= 18.2 || h < 5.8))) {
      document.documentElement.className += ' poster-dark';
    }
  } catch (e) {}
})();
