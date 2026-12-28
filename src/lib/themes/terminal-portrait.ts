const RAMP = ' .,:;-~=+*#%@';

/**
 * Prints a photo as characters: brightness picks the character. The canvas keeps
 * a transparent background, and takes its colour from `ink`.
 */
export function portrait(canvas: HTMLCanvasElement, photo: HTMLImageElement, ink: string, cols = 104) {
	const side = 900;
	const cw = side / cols;
	const rows = Math.round(side / (cw * 1.7));
	const ch = side / rows;
	const small = document.createElement('canvas');
	small.width = cols;
	small.height = rows;
	const s = small.getContext('2d', { willReadFrequently: true })!;
	s.drawImage(photo, 0, 0, cols, rows);
	const { data } = s.getImageData(0, 0, cols, rows);

	canvas.width = canvas.height = side;
	const ctx = canvas.getContext('2d')!;
	ctx.font = `${ch * 1.45}px VT323`;
	ctx.textAlign = 'center';
	ctx.textBaseline = 'middle';
	ctx.fillStyle = ink;
	for (let y = 0; y < rows; y++)
		for (let x = 0; x < cols; x++) {
			const i = (y * cols + x) * 4;
			const bright = (data[i] * 0.72 + data[i + 1] * 0.32 - data[i + 2] * 0.04) / 255;
			// Red counts most, because skin is warm and the backdrop is blue. More contrast in the middle, and the backdrop falls away to nothing.
			const v = Math.max(0, Math.min(1, (bright - 0.14) * 1.35));
			if (v <= 0) continue;
			ctx.globalAlpha = 0.3 + v * 0.7;
			ctx.fillText(RAMP[Math.min(RAMP.length - 1, 1 + Math.floor(v * (RAMP.length - 1)))], (x + 0.5) * cw, (y + 0.5) * ch);
		}
}
