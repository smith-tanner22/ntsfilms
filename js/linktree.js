document.getElementById('currentdate').textContent = new Date().getFullYear();

// Hero video: fade in once it can play. With reduced motion or Data Saver on,
// show a still frame instead of playing (or skip the video entirely).
const video = document.querySelector('.lt-hero-video');

if (video) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = navigator.connection && navigator.connection.saveData;

  const reveal = () => video.classList.add('is-ready');

  if (saveData) {
    video.remove();
  } else if (reduceMotion) {
    video.addEventListener('loadeddata', () => {
      video.currentTime = Math.min(1, video.duration / 2 || 0);
    }, { once: true });
    video.addEventListener('seeked', reveal, { once: true });
    video.load();
  } else {
    // Give playback a moment to settle before fading in, so any start-up
    // stutter while the first frames decode stays hidden.
    video.addEventListener('playing', () => setTimeout(reveal, 250), { once: true });
    video.play().catch(() => {
      // Autoplay blocked (e.g. low-power mode): keep the gradient backdrop.
    });

    // iPhone Safari's WebM support doesn't always honor `loop`: the clip plays
    // once and freezes on the last frame. Jump back to the start ourselves just
    // before the end, and again if it does manage to end.
    const restart = () => {
      video.currentTime = 0;
      video.play().catch(() => {});
    };
    video.addEventListener('ended', restart);
    video.addEventListener('timeupdate', () => {
      const d = video.duration;
      if (Number.isFinite(d) && d > 1 && video.currentTime >= d - 0.3) restart();
    });
  }
}
