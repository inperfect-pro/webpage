<script lang="ts">
	import Stack from '#lib/components/Stack.svelte';
	import { alerts } from '#lib/themes/void.ts';

	/** Every alert that is answered brings the next, and after the last comes the first. */
	let n = $state(0);
	const now = $derived(alerts[n % alerts.length]);
</script>

<div class="pager">
	<!-- It shakes again for every new alert. -->
	{#key n}
		<div class="device">
			<p class="time">{now.at}</p>
			<div class="text" aria-live="polite"><Stack options={alerts.map((a) => a.text)} value={now.text} /></div>
			<p class="left">Answered: {n}. Left: ∞</p>
		</div>
	{/key}
	<button type="button" class="act" onclick={() => n++}>Acknowledge</button>
</div>

<style>
	.pager {
		display: grid;
		justify-items: center;
		gap: 1.6rem;
	}
	.device {
		width: min(100%, 38rem);
		padding: clamp(1rem, 3vw, 1.8rem);
		color: #14200c;
		background: #b9cf7a;
		border: solid #0b0507;
		border-width: 1.1rem 1.1rem 3rem;
		border-radius: 1.6rem;
		animation: buzz 0.5s;
	}
	.time {
		font-family: 'Chango', sans-serif;
		font-size: clamp(2.4rem, 1.6rem + 4vw, 4.4rem);
		line-height: 1;
	}
	.text {
		margin: 0.8rem 0;
		font-size: 1.25em;
		font-weight: 600;
		line-height: 1.35;
	}
	.left {
		font-variant-numeric: tabular-nums;
	}
	@keyframes buzz {
		0%,
		100% {
			transform: none;
		}
		15%,
		45%,
		75% {
			transform: translateX(-7px) rotate(-1.4deg);
		}
		30%,
		60%,
		90% {
			transform: translateX(7px) rotate(1.4deg);
		}
	}
</style>
