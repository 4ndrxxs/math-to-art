/**
 * GIF recording using canvas frames.
 * Uses a simple approach: capture frames, then encode to GIF via canvas.
 * For a lightweight MVP, we capture frames and use MediaRecorder as WebM,
 * since a full GIF encoder library would add complexity.
 */
export class GifRecorder {
  constructor(canvas) {
    this.canvas = canvas;
    this.recording = false;
    this.mediaRecorder = null;
    this.chunks = [];
  }

  start() {
    if (this.recording) return;

    const stream = this.canvas.captureStream(30);
    this.mediaRecorder = new MediaRecorder(stream, {
      mimeType: this._getSupportedMimeType(),
      videoBitsPerSecond: 5000000,
    });

    this.chunks = [];

    this.mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) this.chunks.push(e.data);
    };

    this.mediaRecorder.onstop = () => {
      const blob = new Blob(this.chunks, { type: this.mediaRecorder.mimeType });
      const url = URL.createObjectURL(blob);
      const ext = this.mediaRecorder.mimeType.includes('webm') ? 'webm' : 'mp4';
      const link = document.createElement('a');
      link.download = `math-to-art-${Date.now()}.${ext}`;
      link.href = url;
      link.click();
      URL.revokeObjectURL(url);
    };

    this.mediaRecorder.start();
    this.recording = true;
  }

  stop() {
    if (!this.recording || !this.mediaRecorder) return;
    this.mediaRecorder.stop();
    this.recording = false;
  }

  toggle() {
    if (this.recording) {
      this.stop();
    } else {
      this.start();
    }
    return this.recording;
  }

  _getSupportedMimeType() {
    const types = [
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm',
      'video/mp4',
    ];
    for (const type of types) {
      if (MediaRecorder.isTypeSupported(type)) return type;
    }
    return 'video/webm';
  }
}
