<script lang="ts">
	import { onMount } from 'svelte';
	import { profile } from '#lib/data/content.ts';
	import photo from '#lib/jaro.webp';
	import { portrait } from '#lib/themes/terminal-portrait.ts';

	/** The photo printed as characters, with the real one underneath. The pointer looks through the text. */
	let picture: HTMLImageElement;
	let canvas: HTMLCanvasElement;
	let printed = $state(false);
	let decoded = $state(false);
	let lens = $state<{ x: number; y: number } | null>(null);

	onMount(() => {
		let gone = false;
		const draw = () => {
			if (gone) return;
			portrait(canvas, picture, getComputedStyle(canvas).color);
			printed = true;
		};
		const ready = async () => {
			await Promise.all([picture.decode(), document.fonts.load('20px VT323')]);
			draw();
		};
		// The photo is lazy, so it is only printed once it is close.
		if (picture.complete) ready();
		else picture.addEventListener('load', ready, { once: true });
		// `colour amber` changes the body, and the print has to follow.
		const repaint = new MutationObserver(() => printed && draw());
		repaint.observe(document.body, { attributes: true, attributeFilter: ['data-colour'] });
		return () => {
			gone = true;
			repaint.disconnect();
		};
	});

	const look = (e: PointerEvent) => {
		if (e.pointerType !== 'mouse') return;
		const r = canvas.getBoundingClientRect();
		lens = { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
	};
</script>

<div class="contact">
	<div class="photo">
		<div
			class={['plate', { printed, decoded, lens }]}
			style:--x="{lens?.x ?? 50}%"
			style:--y="{lens?.y ?? 50}%"
			onpointermove={look}
			onpointerleave={() => (lens = null)}
			role="presentation"
		>
			<img src={photo} alt={profile.name} width="900" height="900" loading="lazy" bind:this={picture} />
			<canvas bind:this={canvas} width="900" height="900" aria-hidden="true"></canvas>
		</div>
		<button type="button" aria-pressed={decoded} onclick={() => (decoded = !decoded)}>show the real photo</button>
	</div>
	<div class="text">
		<p class="big">Tell me what keeps breaking, and I’ll tell you if an agent is the answer.</p>
		<p>
			I’m Jaro. Jarosław, if you want it in full. I started in Java more than ten years ago, and have
			since built production systems for banks, startups and most sizes in between.
		</p>
		<p>I update my own packages too. My <a href={profile.links.Udemy}>Udemy profile</a> shows what I’m studying.</p>
		<ul>
			<li><a class="primary" href={profile.links.LinkedIn}>Message me on LinkedIn</a></li>
			<li><a class="other" href={profile.links.GitHub}>GitHub</a></li>
			<li><a class="other" href={profile.links.Facebook}>Facebook</a></li>
		</ul>
	</div>
</div>

<style>
	.contact {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 2rem clamp(2rem, 6vw, 6rem);
	}
	.photo {
		flex: 1 1 min(100%, 18rem);
		max-width: 34rem;
		display: grid;
		gap: 0.6rem;
		justify-items: start;
	}
	.plate {
		position: relative;
		width: 100%;
		aspect-ratio: 1;
		overflow: hidden;
		box-shadow: 0 0 0 2px var(--dim);
	}
	img,
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	canvas {
		color: var(--ink);
		background: var(--bg);
		opacity: 0;
	}
	.printed canvas {
		opacity: 1;
	}
	.lens canvas {
		mask-image: radial-gradient(circle 6.5rem at var(--x) var(--y), transparent 97%, #000);
	}
	.decoded canvas {
		visibility: hidden;
	}
	.text {
		flex: 1.4 1 min(100%, 24rem);
		max-width: 40em;
	}
	p {
		margin-bottom: 0.8em;
	}
	.big {
		font-size: clamp(1.9rem, 1.5rem + 1.7vw, 3rem);
		line-height: 1;
		color: var(--hi);
	}
	ul {
		display: flex;
		flex-wrap: wrap;
		gap: 0.7rem;
		margin-top: 1.4rem;
	}
	li a {
		display: block;
		padding: 0.6rem 1.1rem;
		line-height: 1.2;
		text-decoration: none;
		box-shadow: inset 0 0 0 2px var(--ink);
	}
	li a:hover {
		background: var(--faint);
	}
	li a.primary {
		color: var(--bg);
		background: var(--ink);
	}
	li a.primary:hover {
		background: var(--hi);
	}
</style>
