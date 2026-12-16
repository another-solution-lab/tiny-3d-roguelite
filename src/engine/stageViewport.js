export function getStageMetrics() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const isTouch = document.body.classList.contains('is-touch');
  const isCssRotated = isTouch && vh > vw;
  return {
    vw,
    vh,
    isTouch,
    isCssRotated,
    width: isCssRotated ? vh : vw,
    height: isCssRotated ? vw : vh,
  };
}

export function clientToStagePoint(clientX, clientY) {
  const m = getStageMetrics();
  if (!m.isCssRotated) {
    return { x: clientX, y: clientY, metrics: m };
  }
  return {
    x: clientY,
    y: m.vw - clientX,
    metrics: m,
  };
}
