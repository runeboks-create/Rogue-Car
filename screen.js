// an iPhone app under the clock bar is told that its screen is shorter than it is, which leaves an empty strip at the bottom. Use the real height instead
(() => {
  if (!navigator.standalone) return; const H = document.documentElement; H.classList.add('app');
  const fit = () => { const gap = screen.height - innerHeight, full = innerHeight > innerWidth && Math.abs(screen.width - innerWidth) < 2 && gap > 0 && gap < 100; H.style.setProperty('--full', full ? screen.height + 'px' : '100%'); };
  fit(); for (const e of ['resize', 'pageshow', 'orientationchange']) addEventListener(e, () => { fit(); setTimeout(fit, 350); });
})();
