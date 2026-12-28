<script lang="ts">
	import { record } from '#lib/data/content.ts';

	/** The paper that came through the door this morning. Every job made the front page. */
	const [lead, ...rest] = record;
</script>

<div class="paper">
	<div class="masthead">
		<p class="name">The Night Record</p>
		<p class="line"><span>Late edition</span><span>Six stories, one byline</span><span>More than ten years in print</span></p>
	</div>
	<article class="lead">
		<h3>{lead.place}</h3>
		<div>
			<p class="role">{lead.role}</p>
			<p class="text"><b>{lead.years}.</b> {lead.text}</p>
		</div>
	</article>
	<div class="columns">
		{#each rest as job (job.years)}
			<article>
				<h3>{job.place}</h3>
				<p class="role">{job.role}</p>
				<p><b>{job.years}.</b> {job.text}</p>
			</article>
		{/each}
	</div>
</div>

<style>
	.paper {
		position: relative;
		margin-top: clamp(2rem, 4vw, 3.5rem);
		padding: clamp(1rem, 3.5vw, 3rem);
		color: #141414;
		/* Two folds, and ink that has seen some weather */
		background:
			linear-gradient(90deg, transparent 49.7%, rgb(0 0 0 / 0.14) 50%, rgb(255 255 255 / 0.4) 50.2%, transparent 51.5%),
			linear-gradient(transparent 49.6%, rgb(0 0 0 / 0.13) 50%, rgb(255 255 255 / 0.4) 50.2%, transparent 51.5%),
			linear-gradient(120deg, #e9e9e9, #d3d3d3);
		box-shadow:
			0 0.5rem 0 -0.2rem #a5a5a5,
			0 2rem 4rem #000;
		transform: rotate(-0.5deg);
	}
	.name {
		font-family: 'League Gothic', sans-serif;
		font-size: clamp(2.2rem, 16cqi, 11rem);
		line-height: 1.02;
		text-align: center;
		white-space: nowrap;
	}
	.masthead {
		container-type: inline-size;
	}
	.line {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0 1.5rem;
		margin-top: 0.8rem;
		padding-block: 0.4rem 0.3rem;
		border-block: 3px double #141414;
	}
	h3 {
		font-family: 'League Gothic', sans-serif;
		line-height: 0.95;
		text-wrap: balance;
	}
	.lead {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem clamp(1.5rem, 4vw, 4rem);
		padding-block: clamp(1.2rem, 2.5vw, 2.2rem);
	}
	.lead h3 {
		font-size: clamp(8rem, 26vw, 21rem);
		line-height: 0.8;
	}
	.lead div {
		flex: 1 1 20rem;
		min-width: 0;
	}
	.lead .text {
		font-size: 1.25em;
		line-height: 1.4;
	}
	.role {
		margin-bottom: 0.6rem;
		padding-bottom: 0.5rem;
		font-weight: 700;
		line-height: 1.25;
		border-bottom: 1px solid #141414;
	}
	.lead .role {
		font-size: 1.25em;
	}
	/* Rules between the columns are the gaps, showing what's underneath. */
	.columns {
		display: flex;
		flex-wrap: wrap;
		gap: 1.8rem 0;
		padding-top: 1.4rem;
		border-top: 3px double #141414;
		overflow: hidden;
	}
	.columns article {
		flex: 1 1 13.5rem;
		min-width: 0;
		margin-left: -1px;
		padding-inline: 1.1rem;
		border-left: 1px solid #6e6e6e;
		line-height: 1.4;
	}
	.columns h3 {
		margin-bottom: 0.7rem;
		font-size: clamp(2.3rem, 2rem + 0.9vw, 2.9rem);
	}
</style>
