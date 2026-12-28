<script lang="ts">
	import Scene from '#lib/components/Scene.svelte';
	import { profile } from '#lib/data/content.ts';
	import { colours, help, type Command } from '#lib/themes/terminal-agent.ts';
	import { Rain } from '#lib/themes/terminal-rain.ts';
	import type { Trial } from '#lib/trial.svelte.ts';
	import Contact from './Contact.svelte';
	import Harness from './Harness.svelte';
	import Jobs from './Jobs.svelte';
	import Line from './Line.svelte';
	import Log from './Log.svelte';
	import RunLog from './RunLog.svelte';
	import Tree from './Tree.svelte';
	import Whoami from './Whoami.svelte';

	/** What one typed line printed. */
	let {
		typed,
		command,
		trial,
		snapshot,
		onrun
	}: {
		typed: string;
		command: Command;
		trial: Trial;
		/** The run as it was when the line was typed. Old output doesn't change. */
		snapshot: Trial['result'];
		onrun: (line: string) => void;
	} = $props();

	const example: Record<string, string> = {
		'run 1..4': 'run 1',
		'off <part>': 'off permissions',
		'on <part>': 'on permissions',
		'stack [group]': 'stack',
		'open <site>': 'open linkedin',
		'colour <name>': 'colour amber',
		'spin <shape>': 'spin donut'
	};
</script>

<Line command={typed} level={3} />
<div class="out">
	{#if command.kind === 'say'}
		{#if command.agent}<p class="by">scripted agent, no model called</p>{/if}
		{#each command.lines as line, i (i)}<p>{line}</p>{/each}
		{#if command.next}
			<div class="keys">
				{#each command.next as next (next)}<button type="button" onclick={() => onrun(next)}>{next}</button>{/each}
			</div>
		{/if}
	{:else if command.kind === 'help'}
		<dl>
			{#each help as [name, text] (name)}
				<div>
					<dt>
						<!-- Commands that need a choice first show an example of it. -->
						<button type="button" onclick={() => onrun(example[name] ?? name)}>{name}</button>
					</dt>
					<dd>{text}</dd>
				</div>
			{/each}
		</dl>
		<p>
			Type one and press Enter, or press its name. You can also ask a question in plain words, and a scripted
			agent answers. Up and down go through what you typed, and Tab completes a line.
		</p>
	{:else if command.kind === 'whoami'}<Whoami />
	{:else if command.kind === 'jobs'}<Jobs />
	{:else if command.kind === 'run'}<Jobs run={command.job} />
	{:else if command.kind === 'harness'}<Harness {trial} />
	{:else if command.kind === 'switch'}
		<RunLog result={snapshot} task={trial.telling.task} />
		<p class="verdict">{snapshot.verdict}</p>
		<div class="keys">
			<button type="button" onclick={() => onrun(`${command.on ? 'off' : 'on'} ${command.part}`)}
				>{command.on ? 'off' : 'on'} {command.part}</button
			>
			<button type="button" onclick={() => onrun('harness')}>harness</button>
		</div>
	{:else if command.kind === 'stack'}<Tree only={command.group} />
	{:else if command.kind === 'log'}<Log />
	{:else if command.kind === 'contact'}<Contact />
	{:else if command.kind === 'open'}
		<p>Opening {command.link} in a new tab. If nothing happened, <a href={profile.links[command.link]}>go to {command.link}</a>.</p>
	{:else if command.kind === 'colour'}
		<p>The screen is {command.colour} now. Change it back here, or with the buttons at the top.</p>
		<div class="keys">
			{#each colours as colour (colour)}<button type="button" onclick={() => onrun(`colour ${colour}`)}>colour {colour}</button>{/each}
		</div>
	{:else if command.kind === 'spin'}<p>The shape at the top of the page is a {command.shape} now.</p>
	{:else if command.kind === 'matrix'}
		<div class="rain"><Scene stage={Rain} font="20px VT323" /></div>
		<p>There is no spoon. There are {help.length} commands, though.</p>
	{/if}
</div>

<style>
	.out {
		margin-top: 0.9rem;
	}
	.out > p {
		max-width: 46em;
	}
	.out > p + p {
		margin-top: 0.5em;
	}
	.by {
		color: var(--dim);
	}
	.keys {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-top: 0.9rem;
	}
	dl {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 26rem), 1fr));
		gap: 0.1rem 3rem;
		margin-bottom: 0.9rem;
	}
	dl div {
		display: flex;
		flex-wrap: wrap;
		line-height: 1.25;
	}
	dt {
		flex: 0 0 16ch;
	}
	dt button {
		font: inherit;
		line-height: inherit;
		color: var(--hi);
		text-decoration: underline;
		text-underline-offset: 0.18em;
	}
	dt button:hover {
		color: var(--bg);
		background: var(--ink);
	}
	dd {
		flex: 1 1 24ch;
	}
	.verdict {
		margin-top: 0.8rem;
		font-size: 1.3em;
		color: var(--hi);
	}
	.rain {
		height: 18rem;
		margin-bottom: 0.8rem;
	}
</style>
