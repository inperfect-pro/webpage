<script lang="ts">
	import photo from '#lib/jaro.webp';

	/** The photo as a character portrait: only its resolution changes. */
	let { side, alt = '' }: { side: number; alt?: string } = $props();

	const pixelate = (canvas: HTMLCanvasElement) => {
		const image = new Image();
		image.onload = () => {
			// Halving it step by step first keeps the pixels from flickering between tones.
			let from: CanvasImageSource = image;
			let [x, y, size] = [130, 40, 640];
			for (let s = side * 4; s >= side; s /= 2) {
				const small = s === side ? canvas : document.createElement('canvas');
				small.width = small.height = s;
				small.getContext('2d')!.drawImage(from, x, y, size, size, 0, 0, s, s);
				[from, x, y, size] = [small, 0, 0, s];
			}
		};
		image.src = photo;
	};
</script>

<span>
	<img src={photo} {alt} width="900" height="900" loading="lazy" />
	<canvas {@attach pixelate} aria-hidden="true"></canvas>
</span>

<style>
	span {
		position: relative;
		display: block;
		aspect-ratio: 1;
		overflow: hidden;
	}
	img,
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	/* Framed like the pixel version, which lies on top of it. */
	img {
		object-fit: cover;
		transform: scale(1.4);
		transform-origin: 50% 15%;
	}
	canvas {
		image-rendering: pixelated;
	}
</style>
