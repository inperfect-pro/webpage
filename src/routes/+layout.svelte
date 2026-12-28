<script lang="ts">
	import '../app.css';
	let { children } = $props();
</script>

<a class="skip" href="#main">Skip to content</a>
{@render children()}

<style>
	.skip {
		position: absolute;
		left: 1rem;
		top: -5rem;
		z-index: 30;
		padding: 0.6rem 1rem;
		background: #fff;
		color: var(--color-deep);
	}
	.skip:focus {
		top: 1rem;
	}
	:global(#main) {
		outline: none;
	}
</style>
