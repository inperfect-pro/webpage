<script lang="ts">
	/**
	 * Shows one of several texts and keeps room for the longest, so that nothing
	 * around it moves when the text changes.
	 */
	let { options, value }: { options: string[]; value: string } = $props();
	const spare = $derived(options.filter((o) => o !== value));
</script>

<span class="stack">
	<span>{value}</span>
	{#each spare as text (text)}<span class="spare" aria-hidden="true">{text}</span>{/each}
</span>

<style>
	.stack {
		display: grid;
	}
	.stack > span {
		grid-area: 1 / 1;
	}
	.spare {
		visibility: hidden;
	}
</style>
