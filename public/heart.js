const app = window.Telegram?.WebApp;
app?.ready();
app?.expand();

const video = document.querySelector('#love');
const startPlayback = () => {
  const playback = video.play();
  if (playback && typeof playback.catch === 'function') playback.catch(() => {});
};

if (video) {
  video.addEventListener('canplay', startPlayback, { once: true });
  if (video.readyState >= 2) startPlayback();
}
