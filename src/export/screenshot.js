/**
 * Screenshot capture — saves the Three.js canvas as a PNG.
 */
export function captureScreenshot(renderer) {
  const dataUrl = renderer.screenshot();

  const link = document.createElement('a');
  link.download = `math-to-art-${Date.now()}.png`;
  link.href = dataUrl;
  link.click();
}
