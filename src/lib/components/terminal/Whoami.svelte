<script lang="ts">
	import { groups, profile, record, techs } from '#lib/data/content.ts';

	const facts = [
		['user', `${profile.name}, or Jaro`],
		['role', profile.role],
		['started in', 'Java, more than ten years ago'],
		['last commit', `${record[0].place}, ${record[0].years}`],
		['packages', `${techs.length} tools in ${groups.length} groups`],
		['shell', 'yours. I work inside the systems you already run']
	];
</script>

<div class="who">
	<div class="text">
		<p>
			I’m a forward deployed engineer. That means I don’t send a slide deck. I sit with the people who
			run the system, connect AI agents to what is already there, and stay until it works on a normal
			Tuesday.
		</p>
		<p>
			Before agents it was ten years of distributed systems, for banks, startups and most sizes in
			between. That turns out to be the useful part: an agent is only as good as the plumbing around it.
		</p>
	</div>
	<dl>
		{#each facts as [key, value] (key)}
			<div><dt>{key}</dt><dd>{value}</dd></div>
		{/each}
	</dl>
</div>

<style>
	.who {
		display: flex;
		flex-wrap: wrap;
		gap: 1.5rem clamp(2rem, 6vw, 7rem);
	}
	.text {
		flex: 1 1 min(100%, 26rem);
		max-width: 38em;
	}
	p + p {
		margin-top: 0.8em;
	}
	dl {
		flex: 1 1 min(100%, 24rem);
	}
	dl div {
		display: flex;
		flex-wrap: wrap;
		padding: 0.25rem 0;
		border-bottom: 2px dotted var(--faint);
	}
	dt {
		flex: 0 0 8em;
		color: var(--dim);
	}
	dd {
		flex: 1 1 11em;
		color: var(--hi);
	}
</style>
