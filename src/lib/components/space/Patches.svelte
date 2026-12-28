<script lang="ts">
	import { record } from '#lib/data/content.ts';

	/** One embroidered patch for each mission flown, in the order of `record`. */
	const outline = {
		round: 'M100 6A94 94 0 1 1 99.9 6Z',
		shield: 'M100 6Q140 24 186 22Q194 134 100 194Q6 134 14 22Q60 24 100 6Z',
		hexagon: 'M100 5L182 52V148L100 195L18 148V52Z',
		tablet: 'M44 10H156Q190 10 190 44V156Q190 190 156 190H44Q10 190 10 156V44Q10 10 44 10Z',
		triangle: 'M100 8Q118 8 128 26L190 150Q200 184 164 188H36Q0 184 10 150L72 26Q82 8 100 8Z'
	};
	const looks = [
		{ shape: outline.round, cloth: '#0b1026', edge: '#ff6b2c', motif: 'relay' },
		{ shape: outline.shield, cloth: '#14555c', edge: '#f4efe2', motif: 'exchange' },
		{ shape: outline.hexagon, cloth: '#ff6b2c', edge: '#0b1026', motif: 'five' },
		{ shape: outline.triangle, cloth: '#0b1026', edge: '#3fb8af', motif: 'fast' },
		{ shape: outline.tablet, cloth: '#f4efe2', edge: '#c8412f', motif: 'sign' },
		{ shape: outline.round, cloth: '#14555c', edge: '#0b1026', motif: 'atom' }
	];
	const star = 'M0 -10L2.6 -3.4L9.5 -3.1L4.1 1.2L5.9 8.1L0 4.2L-5.9 8.1L-4.1 1.2L-9.5 -3.1L-2.6 -3.4Z';
</script>

<svg class="defs" aria-hidden="true">
	<defs>
		<!-- Rows of thread, laid over every filled shape -->
		<pattern id="thread" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
			<path d="M0 0.6H3" stroke="#000" stroke-opacity=".2" stroke-width=".9" />
			<path d="M0 2.1H3" stroke="#fff" stroke-opacity=".17" stroke-width=".9" />
		</pattern>
	</defs>
</svg>

<ol>
	{#each record as job, i (job.place)}
		{@const look = looks[i]}
		<li>
			<svg class="patch" viewBox="-4 -4 208 214" aria-hidden="true" style:--tilt="{i % 2 ? 3 : -3}deg">
				<path d={look.shape} fill="#6b4708" opacity=".45" transform="translate(4 7)" />
				<path d={look.shape} fill={look.cloth} />
				<clipPath id="cloth-{i}"><path d={look.shape} /></clipPath>
				<g clip-path="url(#cloth-{i})">
				{#if look.motif === 'relay'}
					<!-- A station taking calls, for the support agent -->
					<circle cx="100" cy="196" r="78" fill="#3fb8af" />
					<path d="M46 142Q70 126 96 132Q88 150 60 152Z" fill="#f2b134" />
					<g transform="translate(100 82) rotate(-18)">
						<path d="M-62 -13H-22V13H-62ZM22 -13H62V13H22Z" fill="#f2b134" />
						<path d="M-49 -13V13M-35 -13V13M35 -13V13M49 -13V13" stroke="#0b1026" stroke-width="2.5" />
						<path d="M-15 -22H15V22H-15Z" fill="#f4efe2" /><path d="M-15 -6H15V4H-15Z" fill="#ff6b2c" />
						<path d="M-12 24H12L5 34H-5Z" fill="#f4efe2" />
					</g>
					<path d="M112 34A24 24 0 0 1 136 52M118 20A40 40 0 0 1 152 46" fill="none" stroke="#ff6b2c" stroke-width="5" stroke-linecap="round" />
				{:else if look.motif === 'exchange'}
					<!-- Two worlds trading, for the exchange platform -->
					<path d="M46 92A58 40 0 0 1 148 76M154 98A58 40 0 0 1 52 116" fill="none" stroke="#f2b134" stroke-width="6" stroke-linecap="round" />
					<path d="M141 60L156 78L134 84ZM59 132L44 114L66 108Z" fill="#f2b134" />
					<circle cx="64" cy="74" r="25" fill="#ff6b2c" /><path d="M42 66H86M40 78H88" stroke="#f4efe2" stroke-width="5" />
					<circle cx="136" cy="116" r="25" fill="#f4efe2" /><circle cx="128" cy="108" r="6" fill="#c9bd9c" /><circle cx="144" cy="122" r="8" fill="#c9bd9c" />
				{:else if look.motif === 'five'}
					<!-- Five stars, one for each of the team -->
					<circle cx="100" cy="92" r="50" fill="#0b1026" />
					<path d="M100 52Q119 74 115 112H85Q81 74 100 52Z" fill="#f4efe2" /><circle cx="100" cy="82" r="8" fill="#3fb8af" />
					<path d="M85 96L70 120L86 114ZM115 96L130 120L114 114Z" fill="#f2b134" /><path d="M91 114H109L100 134Z" fill="#ff6b2c" />
					{#each [-60, -30, 0, 30, 60] as a (a)}<path d={star} fill="#f4efe2" transform="translate(100 92) rotate({a}) translate(0 -65) scale(.95)" />{/each}
				{:else if look.motif === 'fast'}
					<!-- A quick climb, for launches made 40% faster -->
					<path d="M40 158Q92 142 116 66" fill="none" stroke="#ff6b2c" stroke-width="11" /><path d="M58 164Q108 146 126 72" fill="none" stroke="#f2b134" stroke-width="8" /><path d="M76 168Q122 148 136 78" fill="none" stroke="#f4efe2" stroke-width="5" />
					<path d="M136 40Q148 62 139 86L110 78Q114 52 136 40Z" fill="#f4efe2" transform="translate(-4 2)" /><circle cx="125" cy="66" r="5.5" fill="#3fb8af" />
					<circle cx="54" cy="122" r="3" fill="#f4efe2" /><circle cx="78" cy="84" r="3" fill="#f4efe2" /><circle cx="154" cy="124" r="3.4" fill="#f2b134" />
				{:else if look.motif === 'sign'}
					<!-- A pen that flies, for electronic signatures -->
					<circle cx="100" cy="86" r="58" fill="#f2b134" />
					<path d="M34 128Q56 94 70 122T104 122T132 116T166 118" fill="none" stroke="#0b1026" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />
					<g transform="translate(112 74) rotate(38)">
						<path d="M-11 -46Q0 -62 11 -46V20H-11Z" fill="#0b1026" /><path d="M-11 20H11L0 48Z" fill="#c8412f" /><path d="M-11 -20H11V-10H-11Z" fill="#3fb8af" /><path d="M-11 -4L-25 18L-11 16ZM11 -4L25 18L11 16Z" fill="#ff6b2c" />
					</g>
				{:else}
					<!-- An atom, for the nuclear facilities -->
					{#each [0, 60, 120] as a (a)}<ellipse cx="100" cy="88" rx="64" ry="23" fill="none" stroke="#f4efe2" stroke-width="5" transform="rotate({a} 100 88)" />{/each}
					<circle cx="100" cy="88" r="14" fill="#ff6b2c" />
					<circle cx="38" cy="94" r="7" fill="#f2b134" /><circle cx="134" cy="34" r="7" fill="#f2b134" /><circle cx="128" cy="144" r="7" fill="#f2b134" />
				{/if}
				</g>
				<path d={look.shape} fill="url(#thread)" />
				<!-- The stitched rim -->
				<path d={look.shape} fill="none" stroke={look.edge} stroke-width="11" stroke-linejoin="round" />
				<path d={look.shape} fill="none" stroke="#000" stroke-opacity=".24" stroke-width="11" stroke-dasharray="1.2 2.6" />
				<path d={look.shape} fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="3" stroke-dasharray="1.2 2.6" />
				<!-- The ribbon -->
				<path d="M8 160L22 173L8 188H40V160ZM192 160L178 173L192 188H160V160Z" fill="#9d2f22" />
				<path d="M24 152H176V182H24Z" fill="#c8412f" /><path d="M24 152H176V182H24Z" fill="url(#thread)" />
				<path d="M28 156H172V178H28Z" fill="none" stroke="#f4efe2" stroke-width="1.6" stroke-dasharray="5 3" />
				<text x="100" y="172.5" text-anchor="middle">{job.years}</text>
			</svg>
			<div>
				<p class="years">{job.years}</p>
				<h3>{job.place}</h3>
				<p class="role">{job.role}</p>
				<p>{job.text}</p>
			</div>
		</li>
	{/each}
</ol>

<style>
	.defs {
		position: absolute;
		width: 0;
		height: 0;
	}
	ol {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 27rem), 1fr));
		gap: clamp(2.5rem, 5vw, 4.5rem) clamp(2rem, 5vw, 5rem);
		margin-top: clamp(2.5rem, 5vw, 4rem);
	}
	/* The facts stand beside the patch, or under it when there is no room. */
	li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 1rem 1.75rem;
	}
	.patch {
		flex: 0 1 13.5rem;
		width: 13.5rem;
		transform: rotate(var(--tilt));
		transition: transform 0.4s;
	}
	li:hover .patch {
		transform: none;
	}
	li > div {
		flex: 1 1 15rem;
		min-width: 0;
	}
	text {
		font-family: 'Michroma', sans-serif;
		font-size: 13px;
		fill: #fff;
	}
	/* The patch already shows the years, so these are for screen readers. */
	.years {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
	h3 {
		overflow-wrap: break-word;
	}
	.role {
		margin-block: 0.3rem 0.5rem;
		font-weight: 700;
	}
</style>
