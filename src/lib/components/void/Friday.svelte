<script lang="ts">
	import Stack from '#lib/components/Stack.svelte';
	import { fridays } from '#lib/themes/void.ts';

	/** A calendar with one page on it. */
	let n = $state(0);
	const text = $derived(fridays[n % fridays.length]);
</script>

<div class="friday">
	<div class="calendar" aria-hidden="true">
		{#key n}<div class="page torn"><b>Friday</b><span>16:59</span></div>{/key}
		<div class="page"><b>Friday</b><span>16:59</span></div>
	</div>
	<div>
		<div class="big" aria-live="polite"><Stack options={fridays} value={text} /></div>
		<button type="button" class="act" onclick={() => n++}>Deploy</button>
		<p class="note">Fridays survived: 0</p>
	</div>
</div>

<style>
	.friday {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
		align-items: center;
		gap: 2.5rem clamp(2rem, 6vw, 6rem);
	}
	.calendar {
		position: relative;
		width: min(100%, 21rem);
		margin-inline: auto;
		padding-top: 1.6rem;
		background: #4b3f72;
		transform: rotate(-3deg);
	}
	.page {
		display: grid;
		place-items: center;
		aspect-ratio: 1.1;
		align-content: center;
		color: #0d0a1a;
		background: #ece8fb;
	}
	.page b {
		font-family: 'Chango', sans-serif;
		font-size: clamp(2rem, 1.2rem + 3vw, 3.4rem);
		font-weight: 400;
		line-height: 1.1;
		color: #4b379f;
	}
	.page span {
		font-size: 1.8rem;
		font-weight: 700;
	}
	/* The old page falls off. The new one says the same. */
	.torn {
		position: absolute;
		inset: 1.6rem 0 0;
		z-index: 1;
		pointer-events: none;
		transform-origin: 0 0;
		animation: tear 0.9s cubic-bezier(0.5, 0, 0.9, 0.5) forwards;
	}
	@keyframes tear {
		to {
			visibility: hidden;
			opacity: 0;
			transform: translateY(16rem) rotate(38deg);
		}
	}
	.note {
		margin-top: 1rem;
	}
</style>
