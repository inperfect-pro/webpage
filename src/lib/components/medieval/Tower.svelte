<script lang="ts">
	import Scene from '#lib/components/Scene.svelte';
	import Stack from '#lib/components/Stack.svelte';
	import { groups, profile } from '#lib/data/content.ts';
	import { Wizard } from '#lib/themes/wizard.ts';
	import { tomes } from '#lib/voices/medieval.ts';

	/** The last stop before the raven: an old wizard reads from whichever tome is pulled out. */
	let wizard: Wizard | undefined;
	let open = $state(tomes[0]);

	function pull(tome: (typeof tomes)[number]) {
		open = tome;
		wizard?.read(tome);
	}
</script>

<div class="tower">
	<div class="room"><Scene stage={Wizard} onready={(s) => (wizard = s).read(open)} /></div>
	<div class="study">
		<h2>Even a paladin needs a wizard</h2>
		<p class="lead">
			When the road is quiet I climb the tower and study, because the magic in this trade changes every
			season. Pull a tome off the shelf, and the old man will read you a lesson.
		</p>
		<div class="shelf" role="group" aria-label="Tomes">
			{#each tomes as tome (tome.id)}
				<button type="button" aria-pressed={open === tome} style:--c={tome.cover} onclick={() => pull(tome)}
					><span>{tome.name}</span></button
				>
			{/each}
		</div>
		<div class="lesson" aria-live="polite">
			<Stack options={tomes.map((t) => t.lesson)} value={open.lesson} />
			<p class="craft">
				<Stack
					options={tomes.map((t) => groups.find((g) => g.id === t.id)!.name)}
					value={groups.find((g) => g.id === open.id)!.name}
				/>
			</p>
		</div>
		<a href={profile.links.Udemy}>See what I’m studying on Udemy</a>
	</div>
</div>

<style>
	.tower {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 2.5rem clamp(2rem, 5vw, 5rem);
		max-width: 82rem;
		margin-inline: auto;
	}
	.room {
		flex: 1.15 1 24rem;
		min-width: min(100%, 15rem);
		height: clamp(21rem, 56vw, 38rem);
		overflow: hidden;
		border: clamp(6px, 1vw, 12px) solid #5b5a72;
		border-radius: 50% 50% 0 0 / 22% 22% 0 0;
		box-shadow:
			0 0 0 3px #120f26,
			0 0 60px rgb(160 170 255 / 0.25);
	}
	.study {
		flex: 1 1 22rem;
		min-width: min(100%, 15rem);
	}
	h2 {
		font-family: 'Grenze Gotisch', serif;
		font-size: clamp(2.4rem, 1.6rem + 3.2vw, 4.2rem);
		font-weight: 600;
		line-height: 0.95;
		letter-spacing: 0;
	}
	.lead {
		margin-top: 0.9rem;
		font-size: 1.1em;
		line-height: 1.32;
	}
	/* Books stand on a shelf with their backs to us, and the open one is pulled out. */
	.shelf {
		display: flex;
		gap: 0.3rem;
		height: 14rem;
		margin-top: 1.6rem;
		padding: 1.6rem 0.6rem 0;
		border-bottom: 0.8rem solid #7a4a24;
	}
	.shelf button {
		flex: 1 1 0;
		display: grid;
		place-items: center;
		min-width: 0;
		max-width: 5.5rem;
		font-weight: 600;
		color: #fff6de;
		background:
			linear-gradient(var(--gold) 0 0) 0 1rem / 100% 3px no-repeat,
			linear-gradient(var(--gold) 0 0) 0 calc(100% - 1rem) / 100% 3px no-repeat,
			linear-gradient(90deg, rgb(255 255 255 / 0.2), transparent 30%, transparent 70%, rgb(0 0 0 / 0.3)),
			var(--c);
		border-radius: 5px 5px 0 0;
		transition: transform 0.25s;
	}
	.shelf button:nth-child(2n) {
		margin-top: 0.8rem;
	}
	.shelf span {
		writing-mode: vertical-rl;
		rotate: 180deg;
		font-size: 1.05em;
		line-height: 1;
	}
	.shelf button:hover {
		transform: translateY(-0.4rem);
	}
	.shelf button[aria-pressed='true'] {
		transform: translateY(-1rem);
		box-shadow: 0 0 0 3px #ffe08a;
	}
	button:focus-visible,
	a:focus-visible {
		outline: 4px solid #fff1c4;
		outline-offset: 4px;
	}
	.lesson {
		margin-top: 1.4rem;
		font-size: 1.2em;
		font-weight: 600;
		line-height: 1.3;
	}
	.craft {
		margin-top: 0.4rem;
		font-size: 0.85em;
		font-weight: 400;
		color: #ffe08a;
	}
	a {
		display: inline-block;
		margin-top: 1.5rem;
		padding: 0.6rem 1.3rem 0.7rem;
		font-weight: 600;
		color: var(--ink);
		background: linear-gradient(#ffedb0, #e3b23a);
		box-shadow:
			inset 0 0 0 2px #fff6d2,
			0 3px 0 #4c2b12;
	}
	a:hover {
		background: linear-gradient(#fff6d2, #f0c556);
	}
</style>
