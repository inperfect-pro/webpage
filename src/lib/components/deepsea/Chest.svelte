<script lang="ts">
	import { profile } from '#lib/data/content.ts';
	import photo from '#lib/jaro.webp';

	/** What lies on the sea floor: a diving helmet with someone in it, and a chest that is not locked. */
</script>

<div class="floor">
	<div class="helmet">
		<img src={photo} alt={profile.name} width="900" height="900" loading="lazy" />
		<svg viewBox="0 0 300 320" aria-hidden="true">
			<defs>
				<linearGradient id="helmet-brass" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stop-color="#ffe49a" />
					<stop offset="0.45" stop-color="#d9962a" />
					<stop offset="1" stop-color="#7a4a10" />
				</linearGradient>
			</defs>
			<path
				fill-rule="evenodd"
				fill="url(#helmet-brass)"
				d="M150 8C72 8 24 66 24 142C24 188 40 220 62 240L22 296Q18 312 36 312H264Q282 312 278 296L238 240C260 220 276 188 276 142C276 66 228 8 150 8ZM150 60A84 84 0 1 1 150 228A84 84 0 1 1 150 60Z"
			/>
			<circle cx="150" cy="144" r="90" fill="none" stroke="#8a5614" stroke-width="13" />
			<circle cx="150" cy="144" r="95" fill="none" stroke="#ffe49a" stroke-width="3" />
			{#each [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as k (k)}
				<circle cx="150" cy="54" r="4.500" fill="#ffe49a" transform="rotate({k * 36} 150 144)" />
			{/each}
			<path d="M62 240Q150 270 238 240M52 256Q150 288 248 256" fill="none" stroke="#6b3f0c" stroke-width="4" />
			<g fill="#ffe49a"><circle cx="46" cy="296" r="6" /><circle cx="98" cy="302" r="6" /><circle cx="150" cy="304" r="6" /><circle cx="202" cy="302" r="6" /><circle cx="254" cy="296" r="6" /></g>
			<path d="M10 120H28V168H10Q2 144 10 120ZM290 120H272V168H290Q298 144 290 120Z" fill="#b3741c" />
			<path d="M132 10V0H168V10" fill="#b3741c" />
			<path d="M88 112Q104 82 134 74" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.65" />
		</svg>
	</div>
	<div class="text">
		<h2>You’ve reached the bottom</h2>
		<p>
			I’m Jarosław, or Jaro. I first dived into Java more than ten years ago, and have since kept production systems
			afloat for banks, startups and plenty in between.
		</p>
		<p>
			I still go down to learn. My <a href={profile.links.Udemy}>Udemy profile</a> shows what I’m studying.
		</p>
		<div class="chest">
			<svg viewBox="0 0 400 130" aria-hidden="true">
				<ellipse cx="200" cy="112" rx="190" ry="46" fill="#ffd166" opacity="0.2" />
				<path d="M34 116L52 34Q58 8 88 8H312Q342 8 348 34L366 116Z" fill="#6b3f1c" />
				<path d="M58 116L72 44Q75 28 92 28H308Q325 28 328 44L342 116Z" fill="#2c170a" />
				<path d="M34 116L52 34Q58 8 88 8H312Q342 8 348 34L366 116" fill="none" stroke="#ffc21a" stroke-width="7" />
				<path d="M60 130Q74 84 112 98Q134 66 172 88Q206 60 238 86Q276 66 294 96Q330 88 342 130Z" fill="#ffc21a" />
				<g fill="#ffe49a" stroke="#b3741c" stroke-width="2">
					<ellipse cx="118" cy="106" rx="16" ry="8" /><ellipse cx="172" cy="94" rx="16" ry="8" /><ellipse cx="236" cy="96" rx="16" ry="8" />
					<ellipse cx="292" cy="106" rx="16" ry="8" /><ellipse cx="204" cy="110" rx="16" ry="8" />
				</g>
				<path d="M144 92L152 80L160 92L152 104Z" fill="#6ff5d6" /><path d="M260 100L269 86L278 100L269 113Z" fill="#ff8fd0" />
			</svg>
			<div class="front">
				<a class="main" href={profile.links.LinkedIn}>Message me on LinkedIn</a>
				<a class="coin" href={profile.links.GitHub}>GitHub</a>
				<a class="coin" href={profile.links.Facebook}>Facebook</a>
			</div>
		</div>
	</div>
</div>

<style>
	.floor {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: center;
		gap: 2rem clamp(2rem, 6cqi, 5.5rem);
	}
	.helmet {
		position: relative;
		flex: 0 1 25rem;
		min-width: min(100%, 12rem);
		aspect-ratio: 300 / 320;
	}
	.helmet svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	/* Sits right behind the round window. */
	img {
		position: absolute;
		left: 21%;
		top: 18%;
		width: 58%;
		height: auto;
		border-radius: 50%;
	}
	.text {
		flex: 1 1 22rem;
		min-width: min(100%, 13rem);
		max-width: 36rem;
	}
	p {
		margin-top: 0.9rem;
	}
	p a {
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	p a:hover {
		color: #ffd166;
	}
	.chest {
		max-width: 29rem;
		margin-top: 1.6rem;
	}
	.chest svg {
		display: block;
		width: 100%;
		margin-bottom: -1px;
	}
	.front {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.8rem 1.4rem;
		padding: 1.2rem 1rem 1.4rem;
		background:
			linear-gradient(90deg, #ffc21a 0.6rem, transparent 0.6rem calc(100% - 0.6rem), #ffc21a calc(100% - 0.6rem)),
			repeating-linear-gradient(#7a4a22 0 2.3rem, #4a2a10 2.3rem 2.45rem);
		border-block: 0.45rem solid #ffc21a;
		border-radius: 0 0 0.8rem 0.8rem;
	}
	.main {
		flex: 1 1 100%;
		padding: 0.75rem 1rem 0.85rem;
		font-family: 'Bellota', cursive;
		font-size: 1.25em;
		font-weight: 700;
		line-height: 1.15;
		text-align: center;
		color: #03203c;
		background: linear-gradient(#a6ffe9, #6ff5d6);
		border-radius: 0.6rem;
		box-shadow: 0 4px 0 #1b8a78;
	}
	.main:hover {
		background: #c9fff2;
	}
	.main:active {
		transform: translateY(3px);
		box-shadow: 0 1px 0 #1b8a78;
	}
	.coin {
		display: grid;
		place-items: center;
		width: 5.6rem;
		aspect-ratio: 1;
		font-size: 1rem;
		font-weight: 700;
		color: #2a1a00;
		background: radial-gradient(circle at 35% 28%, #fff0b8, #ffc21a 62%);
		border-radius: 50%;
		box-shadow:
			inset 0 0 0 4px #b3741c,
			0 3px 0 #6b3f0c;
	}
	.coin:hover {
		background: #ffe49a;
	}
</style>
