/**
 * Animation timeline controls — play/pause, speed, time display.
 */
export class Timeline {
  constructor(renderer) {
    this.renderer = renderer;
    this.playBtn = document.getElementById('btn-play');
    this.resetBtn = document.getElementById('btn-reset');
    this.slider = document.getElementById('timeline-slider');
    this.speedSlider = document.getElementById('speed-slider');
    this.speedValue = document.getElementById('speed-value');
    this.timeDisplay = document.getElementById('time-display');
    this.iconPlay = document.getElementById('icon-play');
    this.iconPause = document.getElementById('icon-pause');

    this._bind();
  }

  _bind() {
    this.playBtn.addEventListener('click', () => this.togglePlay());
    this.resetBtn.addEventListener('click', () => this.reset());

    this.speedSlider.addEventListener('input', () => {
      const speed = parseFloat(this.speedSlider.value);
      this.renderer.speed = speed;
      this.speedValue.textContent = speed.toFixed(1) + 'x';
    });
  }

  togglePlay() {
    this.renderer.playing = !this.renderer.playing;
    this._updatePlayIcon();
  }

  reset() {
    this.renderer.resetTime();
  }

  _updatePlayIcon() {
    if (this.renderer.playing) {
      this.iconPlay.style.display = 'none';
      this.iconPause.style.display = 'block';
    } else {
      this.iconPlay.style.display = 'block';
      this.iconPause.style.display = 'none';
    }
  }

  /** Call every frame to update displays */
  update() {
    this.timeDisplay.textContent = `t = ${this.renderer.time.toFixed(2)}`;
    // Slider maps to 0-1000 for smooth scrubbing (relative)
    const sliderVal = (this.renderer.time % 100) * 10;
    this.slider.value = sliderVal;
  }
}
