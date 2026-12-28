<script lang="ts">
	import Stack from '#lib/components/Stack.svelte';
	import { head } from '#lib/themes/figure.ts';
	import { jobs } from '#lib/themes/void.ts';
	import { onMount } from 'svelte';

	/** The breaking wheel. Each spoke is a job, and he goes round with them. */
	let at = $state(0);
	/** Keeps growing, so the wheel never turns back. */
	let turns = $state(0);
	const slice = 360 / jobs.length;
	const now = $derived(jobs[at]);
	const said = (j: (typeof jobs)[number]) => j.roast;

	function next(to: number) {
		turns += (to - at + jobs.length) % jobs.length || jobs.length;
		at = to;
	}
	const point = (angle: number, r: number) => {
		const a = ((angle - 90) * Math.PI) / 180;
		return `${(200 + Math.cos(a) * r).toFixed(1)} ${(200 + Math.sin(a) * r).toFixed(1)}`;
	};

	let canvas: HTMLCanvasElement;
	onMount(() => {
		const ctx = canvas.getContext('2d')!;
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		let frame = 0;
		const draw = (now: number) => {
			ctx.setTransform(4, 0, 0, 4, 120, 120);
			ctx.clearRect(-30, -30, 60, 60);
			head(ctx, { time: now / 1000, pain: 1 });
			if (!still) frame = requestAnimationFrame(draw);
		};
		draw(1500);
		return () => cancelAnimationFrame(frame);
	});
</script>

<div class="wheel">
	<div class="stand">
		<div class="disc" style:transform="rotate({-turns * slice}deg)">
			<svg viewBox="0 0 400 400" aria-hidden="true">
				<circle cx="200" cy="200" r="182" fill="#2a1009" stroke="#6e3a1c" stroke-width="26" />
				<circle cx="200" cy="200" r="195" fill="none" stroke="#c9ccd4" stroke-width="5" stroke-dasharray="5 20.5" />
				{#each jobs as job, i (job.short)}
					<path d="M{point((i + 0.5) * slice, 30)}L{point((i + 0.5) * slice, 172)}" stroke="#6e3a1c" stroke-width="13" />
					<text
						transform="rotate({i * slice} 200 200)"
						x="200"
						y="62"
						text-anchor="middle"
						class={{ on: i === at }}>{job.short}</text
					>
				{/each}
				<!-- Arms and legs go out along the spokes. -->
				<g stroke-linecap="round" fill="none">
					<path d="M182 180L{point(-30, 128)}M218 180L{point(30, 128)}" stroke="#7fb0dc" stroke-width="22" />
					<path d="M190 246L{point(210, 134)}M210 246L{point(150, 134)}" stroke="#23283c" stroke-width="24" />
					<path d="M200 186V240" stroke="#7fb0dc" stroke-width="52" />
				</g>
				{#each [-30, 30] as a (a)}<circle cx={point(a, 134).split(' ')[0]} cy={point(a, 134).split(' ')[1]} r="11" fill="#e9b48c" />{/each}
				{#each [-30, 30, 150, 210] as a (a)}
					<path d="M{point(a - 9, 112)}L{point(a + 9, 112)}" stroke="#c9ccd4" stroke-width="7" />
				{/each}
			</svg>
			<canvas bind:this={canvas} width="240" height="240" aria-hidden="true"></canvas>
		</div>
		<svg class="mark" viewBox="0 0 40 40" aria-hidden="true"><path d="M4 2H36L20 36Z" fill="#ffd23e" /></svg>
	</div>
	<div class="talk">
		<div class="years" role="group" aria-label="Jobs">
			{#each jobs as job, i (job.years)}
				<button type="button" aria-pressed={i === at} onclick={() => i !== at && next(i)}>{job.years}</button>
			{/each}
		</div>
		<div class="big" aria-live="polite"><Stack options={jobs.map(said)} value={said(now)} /></div>
		<button type="button" class="act" onclick={() => next((at + 1) % jobs.length)}>Turn the wheel</button>
	</div>
</div>

<style>
	.wheel {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 2.5rem clamp(2rem, 6vw, 6rem);
	}
	.stand {
		position: relative;
		flex: 1 1 19rem;
		max-width: 34rem;
		margin-inline: auto;
		padding-top: 1.6rem;
	}
	.disc {
		position: relative;
		transition: transform 1.5s cubic-bezier(0.3, 0, 0.15, 1.15);
	}
	.disc svg {
		display: block;
		width: 100%;
	}
	canvas {
		position: absolute;
		left: 36%;
		top: 25%;
		width: 28%;
	}
	text {
		font-family: 'Chango', sans-serif;
		font-size: 17px;
		fill: #c99b6d;
	}
	text.on {
		fill: #ffd23e;
	}
	.mark {
		position: absolute;
		top: 0;
		left: calc(50% - 1.1rem);
		width: 2.2rem;
	}
	.talk {
		flex: 1.4 1 20rem;
	}
	.years {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-bottom: 1.6rem;
	}
	.years button {
		min-height: 2.75rem;
		padding: 0.3rem 0.8rem;
		border: 2px solid #c99b6d;
	}
	.years [aria-pressed='true'] {
		color: #1b0508;
		background: #ffd23e;
		border-color: #ffd23e;
	}
</style>
