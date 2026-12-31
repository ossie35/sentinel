// Sequence: space → logo → globe → data layers → pull back → panels → feeds.
export function runIntro(earth) {
  const body = document.body, splash = document.getElementById('splash');
  const end = () => {
    earth?.skipIntro();
    splash.hidden = true;
    body.classList.remove('intro');
    removeEventListener('pointerdown', end);
    removeEventListener('keydown', end);
  };
  if (!earth) return end();
  addEventListener('pointerdown', end);
  addEventListener('keydown', end);
  earth.playIntro(end);
}
