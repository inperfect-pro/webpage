<script lang="ts">
	import type { Snippet } from 'svelte';
	import { complete, suggestions, tab } from '#lib/themes/terminal-agent.ts';

	/** The line at the bottom of the window, with the answers in a pane right above it. */
	let { onrun, children }: { onrun: (line: string) => void; children: Snippet } = $props();

	let value = $state('');
	let input: HTMLInputElement;
	let past: string[] = [];
	/** Where the up and down keys are in the past. `past.length` is the line being typed. */
	let at = 0;
	let draft = '';

	const found = $derived(complete(value).slice(0, 8));
	const chips = $derived(value.trim() ? found : suggestions);

	function run(line: string) {
		if (line.trim() && past.at(-1) !== line) past.push(line);
		at = past.length;
		draft = value = '';
		onrun(line);
	}
	function recall(to: number) {
		if (to < 0 || to > past.length) return;
		if (at === past.length) draft = value;
		at = to;
		value = past[at] ?? draft;
		// The caret belongs at the end of the recalled line.
		requestAnimationFrame(() => input.setSelectionRange(value.length, value.length));
	}
	/** Typing anywhere on the page lands in the prompt, as it would in a real terminal. */
	function stray(e: KeyboardEvent) {
		if (document.activeElement !== document.body || e.ctrlKey || e.metaKey || e.altKey) return;
		if (/^[a-z?]$/i.test(e.key)) input.focus({ preventScroll: true });
	}
	function key(e: KeyboardEvent) {
		if (e.isComposing) return;
		if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
			e.preventDefault();
			recall(at + (e.key === 'ArrowUp' ? -1 : 1));
		} else if (e.key === 'Tab' && !e.shiftKey) {
			// Tab only stays here when it has something to add, so nobody gets stuck.
			const full = tab(value);
			if (full === value) return;
			e.preventDefault();
			value = full;
		} else if (e.key === 'Escape') value = '';
	}
</script>

<svelte:window onkeydown={stray} />

<div class="prompt" id="prompt">
	{@render children()}
	<div class="chips" role="group" aria-label="Suggested commands" data-overflow-ok>
		<span class="hint">{value.trim() ? (found.length ? 'Did you mean' : '') : 'Press one'}</span>
		{#each chips as chip (chip)}
			<button type="button" onclick={() => run(chip)}>{chip}</button>
		{:else}
			<span>Press Enter, and the scripted agent will answer.</span>
		{/each}
	</div>
	<form
		onsubmit={(e) => {
			e.preventDefault();
			run(value);
		}}
	>
		<label for="command"><span class="sr">Type a command or a question</span><span aria-hidden="true">guest:~$</span></label>
		<div class="field">
			<input
				id="command"
				type="text"
				bind:this={input}
				bind:value
				onkeydown={key}
				placeholder="type help"
				autocomplete="off"
				autocapitalize="none"
				spellcheck="false"
				enterkeyhint="send"
			/>
			<i aria-hidden="true"></i>
		</div>
		<button type="submit">Enter</button>
	</form>
</div>

<style>
	.prompt {
		position: sticky;
		bottom: 0;
		z-index: 5;
		padding: 0.55rem var(--edge) max(0.7rem, env(safe-area-inset-bottom));
		background: var(--bg);
		border-top: 2px solid var(--ink);
	}
	.chips {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		height: 2.5rem;
		overflow-x: auto;
		overflow-y: hidden;
		scrollbar-width: none;
		white-space: nowrap;
		color: var(--dim);
	}
	.chips button,
	.chips span {
		flex: none;
	}
	.hint:empty {
		display: none;
	}
	form {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		margin-top: 0.35rem;
		font-size: 1.2em;
		line-height: 1.2;
	}
	label {
		flex: none;
		color: var(--dim);
	}
	.field {
		position: relative;
		flex: 1 1 0;
		min-width: 0;
	}
	input {
		display: block;
		width: 100%;
		padding: 0.2rem 0;
		font: inherit;
		color: var(--hi);
		background: none;
		border: 0;
		border-radius: 0;
		caret-color: var(--ink);
		caret-shape: block;
	}
	input::placeholder {
		color: var(--dim);
		opacity: 1;
		text-overflow: ellipsis;
	}
	input:not(:focus):placeholder-shown {
		padding-left: 1.5ch;
	}
	input:focus-visible {
		outline: none;
	}
	.prompt:has(input:focus-visible) {
		box-shadow: 0 -3px 0 var(--ink);
	}
	/* The block that waits for someone to start typing. */
	i {
		position: absolute;
		left: 0;
		top: 0.3em;
		width: 1ch;
		height: 0.95em;
		background: var(--ink);
		animation: blink 1.1s steps(1) infinite;
		pointer-events: none;
	}
	input:not(:placeholder-shown) + i,
	input:focus + i {
		display: none;
	}
	@keyframes blink {
		50% {
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		i {
			animation: none;
		}
	}
</style>
