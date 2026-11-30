// Runs synchronously in <head> before first paint to prevent light/dark FOUC
const themeInitScript = `
(function() {
  function getInitialTheme() {
    try {
      var storedTheme = localStorage.getItem('theme');
      if (storedTheme === 'light' || storedTheme === 'dark') {
        return storedTheme;
      }
    } catch (e) {}
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    return prefersDark ? 'dark' : 'light';
  }

  var theme = getInitialTheme();
  var root = document.documentElement;
  root.classList.remove('light', 'dark');
  root.classList.add(theme);
  root.setAttribute('data-theme', theme);

  if (theme === 'light') {
    root.style.backgroundColor = '#F4F7FA';
    root.style.color = '#001427';
  } else {
    root.style.backgroundColor = '#001427';
    root.style.color = '#F5F7FA';
  }
})();
`;

export default themeInitScript;
