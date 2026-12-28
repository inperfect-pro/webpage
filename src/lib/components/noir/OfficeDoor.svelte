<script lang="ts">
	import { profile } from '#lib/data/content.ts';
	import photo from '#lib/jaro.webp';
</script>

<div class="scene">
	<div class="door">
		<div class="glass">
			<svg viewBox="0 0 200 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
				<path
					d="M44 260Q46 196 78 186L84 172Q74 160 74 142L50 136Q62 128 78 126L84 98Q100 88 116 98L122 126Q140 128 150 136L126 142Q126 160 116 172L122 186Q154 196 156 260Z"
				/>
			</svg>
			<p>
				<span class="who">{profile.name}</span>
				<span class="what">{profile.role}</span>
			</p>
		</div>
		<div class="lower" aria-hidden="true"><span></span></div>
		<span class="knob" aria-hidden="true"></span>
	</div>

	<div class="desk">
		<div class="top">
			<h2>Knock. The light’s on</h2>
			<div class="snap">
				<img src={photo} alt={profile.name} width="900" height="900" loading="lazy" />
			</div>
		</div>
		<div class="words">
			<p>
				I’m Jarosław. Most people say Jaro. I picked up Java more than ten years ago and never put it down.
				Since then I’ve built production systems for banks, startups and most things in between.
			</p>
			<p>
				Anyone who stops learning in this town doesn’t last. My <a href={profile.links.Udemy}>Udemy profile</a> shows
				what I’m studying.
			</p>
			<div class="call">
				<svg class="phone" viewBox="-60 -84 120 90" aria-hidden="true">
					<g class="handset"
						><path
							d="M-52 -44Q-56 -66 -34 -66Q0 -74 34 -66Q56 -66 52 -44Q50 -36 38 -38Q26 -38 27 -49Q0 -56 -27 -49Q-26 -38 -38 -38Q-50 -36 -52 -44Z"
						/></g
					>
					<path d="M-46 2Q-44 -18 -28 -26Q-20 -32 -20 -44H20Q20 -32 28 -26Q44 -18 46 2Z" />
					<circle cy="-20" r="15" />
					<circle cy="-20" r="5" />
					{#each [0, 1, 2, 3, 4, 5, 6, 7] as i (i)}<circle class="hole" cy="-30" r="1.9" transform="rotate({i * 40 - 140} 0 -20)" />{/each}
				</svg>
				<span class="tied"><a class="main" href={profile.links.LinkedIn}>Bring me the case on LinkedIn</a></span>
			</div>
			<p class="others">
				<a href={profile.links.GitHub}>GitHub</a>
				<a href={profile.links.Facebook}>Facebook</a>
			</p>
		</div>
	</div>
</div>

<style>
	.scene {
		display: flex;
		flex-wrap: wrap;
		align-items: stretch;
		gap: 3rem clamp(2rem, 6vw, 6rem);
	}
	.door {
		position: relative;
		flex: 1 1 17rem;
		max-width: 27rem;
		min-height: 40rem;
		margin-inline: auto;
		display: flex;
		flex-direction: column;
		padding: clamp(1.4rem, 3vw, 2.4rem);
		background:
			repeating-linear-gradient(91deg, rgb(255 255 255 / 0.035) 0 2px, transparent 2px 9px, rgb(0 0 0 / 0.2) 9px 11px, transparent 11px 17px),
			#2e2e2e;
		border: 0.8rem solid #161616;
		border-bottom: 0;
		outline: 1px solid #5d5d5d;
		box-shadow:
			inset 0 0 3rem #000,
			0 0 7rem rgb(255 255 255 / 0.13);
	}
	/* Light from inside, ribbed glass, and somebody at home */
	.glass {
		position: relative;
		flex: 1;
		min-height: 24rem;
		overflow: hidden;
		border: 5px solid #101010;
		background: radial-gradient(circle at 60% 30%, #fff, #cfcfcf 55%, #8f8f8f);
	}
	.glass svg {
		position: absolute;
		inset: auto 0 0;
		width: 100%;
		height: 62%;
		fill: #1b1b1b;
		opacity: 0.42;
		filter: blur(9px);
		animation: pace 14s ease-in-out infinite alternate;
	}
	.glass::after {
		content: '';
		position: absolute;
		inset: 0;
		background: repeating-linear-gradient(90deg, rgb(255 255 255 / 0.28) 0 2px, transparent 2px 6px, rgb(0 0 0 / 0.07) 6px 8px);
	}
	@keyframes pace {
		0%,
		25% {
			transform: translateX(-16%);
		}
		75%,
		100% {
			transform: translateX(16%);
		}
	}
	.glass p {
		position: relative;
		z-index: 1;
		padding: 1.6rem 0.8rem;
		text-align: center;
		color: #0b0b0b;
	}
	.glass span {
		display: block;
	}
	.who {
		font-family: 'League Gothic', sans-serif;
		font-size: clamp(3rem, 2.4rem + 1.6vw, 4.2rem);
		line-height: 0.92;
	}
	.what {
		margin-top: 0.8rem;
		padding-top: 0.7rem;
		font-weight: 700;
		line-height: 1.2;
		border-top: 2px solid;
	}
	.lower {
		height: 9.5rem;
		margin-top: clamp(1.4rem, 3vw, 2.4rem);
	}
	.lower span {
		display: block;
		height: 100%;
		border: 3px solid;
		border-color: #111 #4d4d4d #4d4d4d #111;
		background: rgb(0 0 0 / 0.25);
	}
	.knob {
		position: absolute;
		right: 0.35rem;
		bottom: 11.4rem;
		width: 1.9rem;
		height: 1.9rem;
		border-radius: 50%;
		background: radial-gradient(circle at 35% 30%, #fff, #8f8f8f 35%, #1f1f1f 80%);
		box-shadow: 0 4px 6px #000;
	}
	.desk {
		flex: 1.7 1 24rem;
		min-width: min(100%, 13rem);
		align-self: center;
		padding-bottom: 5.5rem;
	}
	.snap {
		position: relative;
		flex: 0 1 17rem;
		margin-right: 1rem;
		padding: 0.8rem 0.8rem 2.8rem;
		background: #ededed;
		box-shadow: 0 1rem 2rem #000;
		transform: rotate(-3deg);
	}
	.snap::before {
		content: '';
		position: absolute;
		left: calc(50% - 0.5rem);
		top: -0.35rem;
		z-index: 1;
		width: 1rem;
		height: 1rem;
		border-radius: 50%;
		background: radial-gradient(circle at 35% 30%, #fff 0 14%, var(--red) 18%);
		box-shadow: 2px 4px 4px rgb(0 0 0 / 0.6);
	}
	img {
		display: block;
		width: 100%;
		height: auto;
		filter: grayscale(1) contrast(1.15);
	}
	.top {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 1.5rem 2.5rem;
	}
	h2 {
		flex: 1 1 14rem;
	}
	.words {
		margin-top: 2rem;
	}
	.words > p {
		max-width: 38rem;
		margin-top: 1rem;
	}
	.words p a {
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	/* The string comes down the wall and in along here. The button is where it ends. */
	.call {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.8rem 1.4rem;
		position: relative;
		margin-top: 1.8rem;
	}
	/* The button is wrapped so the string can meet it at half its height, wherever it lands. */
	.tied {
		display: flex;
		align-items: center;
		flex: 1 1 14rem;
		min-width: 0;
	}
	.tied::after {
		content: '';
		flex: 1;
		align-self: flex-end;
		height: 200rem;
		margin: -200rem calc(var(--spacing-gutter) / -2 - 1.3px) 1.7rem 0;
		border: solid var(--red);
		border-width: 0 2.6px 2.6px 0;
		border-bottom-right-radius: 1.2rem;
		pointer-events: none;
	}
	.phone {
		width: 7rem;
		fill: #0c0c0c;
		stroke: #dadada;
		stroke-width: 2.5;
		overflow: visible;
	}
	.phone .hole {
		fill: #dadada;
		stroke: none;
	}
	.handset {
		transform-origin: 0 -50px;
		animation: ring 3.6s infinite;
	}
	/* Two short rings, then it waits */
	@keyframes ring {
		0%,
		11%,
		22%,
		100% {
			transform: none;
		}
		2%,
		6%,
		13%,
		17% {
			transform: translateY(-4px) rotate(3deg);
		}
		4%,
		8%,
		15%,
		19% {
			transform: translateY(-4px) rotate(-3deg);
		}
	}
	.main {
		flex: 0 1 auto;
		padding: 0.6rem 1.6rem 0.7rem;
		font-family: 'League Gothic', sans-serif;
		font-size: clamp(1.8rem, 1.5rem + 1.2vw, 2.6rem);
		line-height: 1.05;
		color: #fff;
		background: var(--red);
	}
	.main:hover {
		color: var(--red);
		background: #fff;
	}
	.others {
		display: flex;
		gap: 1.75rem;
	}
	@media (prefers-reduced-motion: reduce) {
		.glass svg,
		.handset {
			animation: none;
		}
	}
</style>
