<script lang="ts">
	import photo from '#lib/jaro.webp';
	import { profile } from '#lib/data/content.ts';

	const others = Object.entries(profile.links).filter(([name]) => name !== 'LinkedIn' && name !== 'Udemy');
</script>

<section id="contact" class="bg-dusk text-white">
	<div class="inner">
		<img src={photo} alt="Jarosław Krzemiński" width="900" height="900" loading="lazy" />
		<div class="copy">
			<h2>Tell me what’s stuck.</h2>
			<p class="text-lead">
				I’m Jarosław, or Jaro. I started in Java more than ten years ago, and have since built
				production systems for banks, startups and most sizes in between. These days I work where
				agents meet those systems.
			</p>
			<p>
				I’m also an obsessive learner. My
				<a href={profile.links.Udemy}>Udemy profile</a> shows what I’m studying.
			</p>
			<p class="actions">
				<a class="primary" href={profile.links.LinkedIn}>Message me on LinkedIn</a>
				{#each others as [name, href] (name)}
					<a {href}>{name}</a>
				{/each}
			</p>
		</div>
	</div>
</section>

<style>
	section {
		padding: var(--spacing-section) var(--spacing-gutter);
	}
	.inner {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 2.5rem clamp(2rem, 6vw, 6rem);
		max-width: 82rem;
		margin-inline: auto;
	}
	img {
		flex: 0 1 24rem;
		width: 100%;
		min-width: min(100%, 13rem);
		max-width: 24rem;
		height: auto;
		border-radius: 50%;
	}
	.copy {
		flex: 1 1 26rem;
		min-width: min(100%, 15rem);
	}
	h2 {
		font-size: var(--text-title);
	}
	.copy p {
		margin-top: 1.25rem;
		max-width: 36em;
	}
	.text-lead {
		line-height: 1.45;
	}
	a {
		text-decoration: underline;
		text-underline-offset: 0.25em;
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.9rem 1.75rem;
	}
	.primary {
		padding: 0.75rem 1.4rem;
		border-radius: 999px;
		background: var(--color-sodium);
		color: var(--color-deep);
		font-weight: 700;
		text-decoration: none;
	}
	.primary:hover {
		background: #fff;
	}
</style>
