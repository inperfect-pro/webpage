<script lang="ts">
	import { phrases } from '#lib/themes/void.ts';

	/** Things people in this trade say, and the hot iron that gets the truth out of them. */
	let burned = $state(phrases.map(() => false));
	const all = $derived(burned.every(Boolean));
</script>

<ul>
	{#each phrases as phrase, i (phrase.said)}
		<li>
			<button type="button" aria-expanded={burned[i]} onclick={() => (burned[i] = !burned[i])}>
				<span class={['said', { burned: burned[i] }]}>{phrase.said}</span>
			</button>
			<p class={['truth', { burned: burned[i] }]} aria-hidden={!burned[i]}>{phrase.truth}</p>
		</li>
	{/each}
</ul>
<button type="button" class="act" disabled={all} onclick={() => (burned = phrases.map(() => true))}>Burn the lot</button>

<style>
	ul {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 24rem), 1fr));
		gap: 1.6rem clamp(2rem, 6vw, 5rem);
		margin-bottom: 2rem;
	}
	button:not(.act) {
		min-height: 2.75rem;
		text-align: left;
	}
	.said {
		font-family: 'Chango', sans-serif;
		font-size: clamp(1.3rem, 1rem + 1.4vw, 2.1rem);
		line-height: 1.25;
		text-decoration: underline;
		text-decoration-thickness: 3px;
		text-underline-offset: 0.2em;
		background: linear-gradient(#ff5b1f, #ffd23e) no-repeat 0 100% / 0 0.16em;
		transition: background-size 0.4s;
	}
	.said:hover {
		color: #ffd23e;
	}
	.said.burned {
		color: #ff8f6b;
		text-decoration-color: transparent;
		background-size: 100% 0.16em;
	}
	.truth {
		margin-top: 0.3rem;
		font-size: 1.12em;
		visibility: hidden;
		opacity: 0;
	}
	.truth.burned {
		visibility: visible;
		opacity: 1;
		transition: opacity 0.5s 0.3s;
	}
</style>
