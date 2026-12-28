<script lang="ts">
	import { profile } from '#lib/data/content.ts';
	import { blocks } from '#lib/themes/terminal.ts';

	/** The name in block characters. It is an SVG, so it fits any width without breaking a line. */
	const name = blocks('JAROSŁAW', 0) + blocks('KRZEMIŃSKI', 7.4);
</script>

<svg viewBox="0 0 60 14.4" role="img" aria-label={profile.name}>
	<path class="shade" d={name} transform="translate(.5 .55)" />
	<path d={name} />
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		fill: var(--ink);
		animation: print 0.9s steps(20) backwards;
	}
	.shade {
		fill: color-mix(in oklab, var(--ink) 30%, var(--bg));
	}
	@keyframes print {
		from {
			clip-path: inset(0 100% 0 0);
		}
		to {
			clip-path: inset(0);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		svg {
			animation: none;
		}
	}
</style>
