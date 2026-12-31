const video = document.querySelector('#love');
document.querySelector('#replay').addEventListener('click', () => {
  video.currentTime = 0;
  void video.play();
});
