<script lang="ts">
	import Stack from '#lib/components/Stack.svelte';
	import { customers, sql } from '#lib/themes/void.ts';

	/** The forgotten WHERE. It can be run as often as you like, and it always goes the same way. */
	let gone = $state(false);
	let line = $state<keyof typeof sql>('idle');
	let where = $state(false);

	function run() {
		gone = true;
		line = where ? 'where' : 'ran';
	}
	function undo() {
		if (line === 'undo') {
			gone = false;
			where = false;
			line = 'back';
		} else line = 'undo';
	}
</script>

<div class="query">
	<div class="console">
		<p class="host">production, not staging</p>
		<p class="code">
			<b class={{ hot: gone }}>DELETE FROM customers<i>;</i></b>
			<span class={{ late: !where }}>WHERE id = 7;</span>
		</p>
		<ul aria-label="Customers">
			{#each customers as name, i (name)}<li class={{ gone }} style:--i={i}>{name}</li>{/each}
		</ul>
		<p class="says" aria-live="polite"><Stack options={Object.values(sql)} value={sql[line]} /></p>
	</div>
	<div class="acts">
		<button type="button" class="act" disabled={gone} onclick={run}>Press Enter</button>
		<button type="button" class="act plain" disabled={gone || where} onclick={() => (where = true)}>Add the WHERE</button>
		<button type="button" class="act plain" disabled={!gone} onclick={undo}>
			<Stack options={['Restore the backup', 'Do it again']} value={line === 'undo' ? 'Do it again' : 'Restore the backup'} />
		</button>
	</div>
</div>

<style>
	.console {
		padding: clamp(1rem, 3vw, 2rem);
		color: #f6e7cf;
		background: #0b0507;
		border: 0.6rem solid #2a1009;
	}
	.host {
		color: #ff8f6b;
	}
	.code {
		margin: 0.5rem 0 1rem;
		font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
		font-size: clamp(1.15rem, 0.9rem + 1.3vw, 1.9rem);
		line-height: 1.4;
	}
	.code b {
		display: block;
		font-weight: 700;
	}
	.code i {
		font-style: normal;
		color: #ff5b1f;
	}
	.code .hot {
		color: #1b0508;
		background: #ff5b1f;
	}
	.code .hot i {
		color: inherit;
	}
	.late {
		visibility: hidden;
	}
	ul {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 13rem), 1fr));
		gap: 0.4rem;
	}
	li {
		padding: 0.45rem 0.8rem;
		background: #2a1009;
		transition:
			transform 0.45s cubic-bezier(0.6, 0, 1, 0.6) calc(var(--i) * 70ms),
			opacity 0.45s calc(var(--i) * 70ms);
	}
	.gone {
		opacity: 0;
		transform: translateY(5rem) rotate(calc((var(--i) - 3) * 9deg));
	}
	.says {
		margin-top: 1.1rem;
		font-weight: 700;
		color: #ffd23e;
	}
	.acts {
		display: flex;
		flex-wrap: wrap;
		gap: 0.8rem;
		margin-top: 1.2rem;
	}
</style>
