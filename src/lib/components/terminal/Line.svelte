<script lang="ts">
	/** A command as it was typed, used as the heading of what it printed. */
	let { command, note = '', level = 2 }: { command: string; note?: string; level?: 2 | 3 } = $props();
</script>

<svelte:element this={`h${level}`} class="line">
	<span class="ps" aria-hidden="true">guest:~$&nbsp;</span><span class="command">{command}</span>
	{#if note}<span class="note"><span aria-hidden="true">#&nbsp;</span>{note}</span>{/if}
</svelte:element>

<style>
	.line {
		font: inherit;
		font-size: clamp(1.9rem, 1.4rem + 1.9vw, 3.2rem);
		line-height: 1;
		letter-spacing: 0;
		text-wrap: balance;
		color: var(--hi);
		overflow-wrap: anywhere;
	}
	h3.line {
		font-size: clamp(1.6rem, 1.4rem + 0.8vw, 2.2rem);
	}
	.ps,
	.note {
		color: var(--dim);
	}
</style>
