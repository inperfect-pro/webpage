import { techs } from '../data/content.ts';
import { block, bug, cloud, coin, engineer, Grid, mark, paint, tick, todo, tree, words } from './arcade-pixels.ts';
import { Stage } from './stage.ts';

const INK = '#14121f';
const GRAVITY = 520;
const LEAP = 205;
const SPEED = 62;
/** How far he runs before the boss turns up. */
const LEVEL = 1900;
/** Seconds without a jump from the visitor before he plays by himself again. */
const PATIENCE = 14;

const skies = [
	{ sky: '#5c94fc', far: '#4a7fe6', hill: '#2f9a4a', shade: '#23803a' },
	{ sky: '#e2703c', far: '#c75532', hill: '#8f5a2a', shade: '#744420' },
	{ sky: '#232b78', far: '#1a2060', hill: '#1f6a52', shade: '#175442' }
];

type Item =
	| { kind: 'bug'; x: number; state: 'walks' | 'passed' | 'flat'; age: number }
	| { kind: 'block'; x: number; tech: (typeof techs)[number]; hit: number }
	| { kind: 'coin'; x: number; y: number };

interface Bit {
	x: number;
	y: number;
	vx: number;
	vy: number;
	size: number;
	color: string;
	left: number;
}

/** The stones the boss is made of, from the ground up when he falls apart. */
const stones = [
	[8, 46, 15, 20],
	[33, 46, 15, 20],
	[6, 31, 23, 17],
	[27, 31, 23, 17],
	[1, 15, 28, 18],
	[27, 15, 28, 18],
	[-9, 18, 13, 22],
	[52, 18, 13, 22],
	[-12, 38, 17, 14],
	[51, 38, 16, 14],
	[11, -2, 34, 21]
] as const;

export interface Hud {
	score: number;
	coins: number;
	level: number;
	boss: boolean;
	driving: boolean;
}

const rnd = (n: number) => {
	const v = Math.sin(n * 91.7) * 43758.5453;
	return v - Math.floor(v);
};

/** A side-scroller that plays itself until someone else wants to. */
export class Run extends Stage {
	onhud?: (hud: Hud) => void;
	paused = false;
	private grid = new Grid();
	private css = { w: 1, h: 1 };
	private ground = 100;
	/** Where he stands on the screen. The world moves past him. */
	private hero = 40;
	private cam = 0;
	private y = 0;
	private vy = 0;
	private wants = 0;
	private hurt = 0;
	private items: Item[] = [];
	private next = 0;
	private seed = 1;
	private tech = 0;
	private bits: Bit[] = [];
	private notes: { text: string; x: number; y: number; age: number; tech: boolean }[] = [];
	private boss: { x: number; health: number; clock: number; hurt: number } | null = null;
	private papers: { x: number; y: number; vx: number; vy: number; hit: boolean }[] = [];
	private loaded = 0;
	private shots: { x: number; y: number }[] = [];
	private cleared = 0;
	private goal = LEVEL;
	private idle = Infinity;
	private hud: Hud = { score: 0, coins: 0, level: 1, boss: false, driving: false };

	/** Heights in CSS pixels of the part he plays in and of the ground below his feet. */
	room = () => ({ play: 280, floor: 72 });

	override resize(w: number, h: number) {
		this.css.w = w;
		this.css.h = h;
		super.resize(w, h);
	}

	protected override arrange() {
		const { w, h } = this.css;
		const { play, floor } = this.room();
		this.grid.fit(w, h, Math.max(2, Math.min(7, Math.floor(play / 90), Math.floor(w / 170))));
		this.w = this.grid.w;
		this.h = this.grid.h;
		this.ground = this.h - Math.round(floor / this.grid.px);
		this.hero = Math.round(Math.max(24, Math.min(130, this.w * 0.24)));
		if (this.boss && this.boss.clock > 0) this.boss.x = this.post;
		if (this.still) this.pose();
		else if (!this.items.length && !this.boss) this.open();
	}

	/** Lets the game run although the visitor prefers reduced motion, once they ask for it. */
	start() {
		if (!this.still) return;
		this.still = false;
		this.boss = null;
		this.y = 0;
		this.papers = [];
		this.items = [];
		this.open();
		this.setVisible(true);
	}

	jump() {
		this.idle = 0;
		this.wants = 0.12;
		this.tell({ driving: true });
	}

	private get post() {
		return this.w - 71;
	}

	private tell(change: Partial<Hud>) {
		this.hud = { ...this.hud, ...change };
		this.onhud?.(this.hud);
	}

	private gain(score: number, coins = 0) {
		this.tell({ score: Math.max(0, this.hud.score + score), coins: this.hud.coins + coins });
	}

	/** Something to do is on screen from the first frame. */
	private open() {
		this.next = this.cam + this.hero + 70;
		this.fill();
	}

	/** One full picture for visitors who prefer reduced motion. */
	private pose() {
		const x = this.hero;
		this.cam = 0;
		this.y = 32;
		this.items = [
			{ kind: 'bug', x: x + 9, state: 'walks', age: 0 },
			...[0, 1, 2].map((i): Item => ({ kind: 'coin', x: x + 24 + i * 12, y: 48 - i * i * 5 }))
		];
		const room = this.w - (this.w > 210 ? 84 : 20);
		for (let i = 0, at = x + 66; at < room && i < 8; i++, at += i % 3 ? 24 : 40)
			this.items.push({ kind: 'block', x: at, tech: techs[(i * 7) % techs.length], hit: -1 });
		this.boss = this.w > 210 ? { x: this.post, health: 3, clock: 0, hurt: 0 } : null;
	}

	private fill() {
		while (this.next < this.cam + this.w + 60 && this.next < this.goal) {
			const x = this.next;
			const kind = rnd(this.seed++);
			const row = (count: number) => {
				for (let i = 0; i < count; i++) {
					this.items.push({ kind: 'block', x: x + i * 36, tech: techs[(this.tech * 11) % techs.length], hit: -1 });
					this.tech++;
				}
			};
			if (kind < 0.42) {
				this.items.push({ kind: 'bug', x: x + 20, state: 'walks', age: 0 });
				for (let i = 0; i < 5; i++) this.items.push({ kind: 'coin', x: x - 10 + i * 13, y: 40 - (i - 2) ** 2 * 4 });
				this.next += 125;
			} else if (kind < 0.8) {
				const count = 1 + Math.floor(rnd(this.seed++) * 3);
				row(count);
				this.next += count * 36 + 85;
			} else {
				for (const gap of [10, 104]) this.items.push({ kind: 'bug', x: x + gap, state: 'walks', age: 0 });
				this.next += 215;
			}
		}
	}

	protected override step(dt: number) {
		// The first frame can carry a time from just before the clock was started.
		if (this.paused || dt <= 0) return;
		super.step(dt);
		this.idle += dt;
		if (this.hud.driving && this.idle > PATIENCE) this.tell({ driving: false });
		if (!this.hud.driving) this.autopilot();

		this.wants -= dt;
		if (this.wants > 0 && this.y === 0) {
			this.vy = LEAP;
			this.wants = 0;
		}
		if (this.y > 0 || this.vy > 0) {
			this.vy -= GRAVITY * dt;
			this.y += this.vy * dt;
			if (this.y <= 0) this.y = this.vy = 0;
		}
		this.hurt = Math.max(0, this.hurt - dt);

		if (!this.boss) {
			this.cam += SPEED * dt;
			this.fill();
			if (this.cam > this.goal) {
				this.boss = { x: this.w + 20, health: 3, clock: -1, hurt: 0 };
				this.tell({ boss: true });
			}
		} else this.fight(this.boss, dt);
		this.touch(dt);

		this.cleared = Math.max(0, this.cleared - dt);
		for (const b of this.bits) {
			b.vy += GRAVITY * dt;
			b.x += b.vx * dt;
			b.y += b.vy * dt;
			b.left -= dt;
			if (b.y > this.ground - b.size && b.vy > 0) {
				b.y = this.ground - b.size;
				b.vy *= -0.4;
				b.vx *= 0.6;
			}
		}
		this.bits = this.bits.filter((b) => b.left > 0);
		for (const n of this.notes) n.age += dt;
		this.notes = this.notes.filter((n) => n.age < 1.5);
	}

	/** Jumps late enough to clear a bug, and early enough to meet a block head first. */
	private autopilot() {
		if (this.y > 0) return;
		const front = this.cam + this.hero;
		const jump =
			this.papers.some((p) => !p.hit && p.y === 0 && p.x > this.hero && (p.x - this.hero - 8) / -p.vx < 0.14) ||
			this.items.some(
				(i) =>
					(i.kind === 'bug' && i.state === 'walks' && i.x > front && i.x - front < 29) ||
					(i.kind === 'block' && i.hit < 0 && i.x + 3 - front > 2 && i.x + 3 - front < 13)
			);
		if (jump) this.wants = 0.05;
	}

	private touch(dt: number) {
		const at = this.cam + this.hero;
		for (const i of this.items) {
			if (i.kind === 'bug') {
				i.age += dt;
				if (i.state === 'flat') continue;
				i.x -= 14 * dt;
				if (Math.abs(i.x - at) < 10) {
					if (this.vy < 0 && this.y > 3 && this.y < 11) {
						i.state = 'flat';
						i.age = 0;
						this.vy = 150;
						this.gain(100);
						this.note('Fixed', i.x - this.cam, 24);
					} else if (this.y < 7) this.wound();
				} else if (i.state === 'walks' && i.x < at - 10) {
					i.state = 'passed';
					if (!this.hurt) this.gain(50);
				}
			} else if (i.kind === 'block') {
				if (i.hit >= 0) i.hit += dt;
				else if (Math.abs(i.x + 3 - at) < 15 && this.vy > 0 && this.y > 29) {
					i.hit = 0;
					this.vy = 0;
					this.y = 30;
					this.gain(200, 1);
					this.note(i.tech.id === 'mcp' ? 'MCP' : i.tech.name, i.x - this.cam, 78, true);
				}
			} else if (Math.abs(i.x - at) < 11 && i.y > this.y - 4 && i.y < this.y + 24) {
				i.x = -1e6;
				this.gain(10, 1);
			}
		}
		this.items = this.items.filter((i) => i.x > this.cam - 30 && !(i.kind === 'bug' && i.state === 'flat' && i.age > 0.6));
	}

	private wound() {
		if (this.hurt) return;
		this.hurt = 1.4;
		this.gain(-50);
		this.note('-50', this.hero, this.y + 30);
	}

	/** Only the newest block shows its name, so names never pile up. */
	private note(text: string, x: number, y: number, tech = false) {
		if (tech) this.notes = this.notes.filter((n) => !n.tech);
		this.notes.push({ text, x, y, age: 0, tech });
	}

	private fight(b: NonNullable<Run['boss']>, dt: number) {
		b.hurt = Math.max(0, b.hurt - dt);
		if (b.clock < 0) {
			b.x -= 55 * dt;
			if (b.x > this.post) return;
			b.x = this.post;
			b.clock = 1.2;
		}
		const before = b.clock;
		b.clock += dt;
		if (before < 2.2 && b.clock >= 2.2) {
			// Slow enough that he takes a second to cross, however narrow the window is.
			const vx = -Math.max(58, Math.min(125, (b.x - this.hero) / 1.1));
			this.papers.push({ x: b.x - 6, y: 36, vx, vy: 40, hit: false });
			this.loaded = 1;
			b.clock = 0.001;
		}
		for (const p of this.papers) {
			p.x += p.vx * dt;
			if (p.y > 0) {
				p.vy -= GRAVITY * dt;
				p.y = Math.max(0, p.y + p.vy * dt);
			}
			if (!p.hit && Math.abs(p.x - this.hero) < 11 && this.y < p.y + 8 && this.y + 20 > p.y) {
				p.hit = true;
				this.wound();
			}
		}
		this.papers = this.papers.filter((p) => p.x > -20 && !p.hit);
		if (this.loaded && this.vy > 0 && this.y > 29) {
			this.loaded = 0;
			this.vy = 0;
			this.y = 30;
			this.shots.push({ x: this.hero, y: 62 });
		}
		for (const s of this.shots) {
			s.x += 210 * dt;
			s.y -= 45 * dt;
			if (s.x < b.x + 10) continue;
			s.x = 1e6;
			b.health--;
			b.hurt = 0.5;
			this.gain(500);
			this.shatter(b, 6);
		}
		this.shots = this.shots.filter((s) => s.x < 1e6);
		if (b.health > 0) return;
		this.shatter(b, 40);
		this.boss = null;
		this.papers = [];
		this.shots = [];
		this.loaded = 0;
		this.cleared = 3.4;
		this.goal = this.cam + LEVEL;
		this.next = this.cam + this.w + 40;
		this.tell({ score: this.hud.score + 1000, coins: this.hud.coins + 10, level: this.hud.level + 1, boss: false });
	}

	private shatter(b: { x: number }, count: number) {
		for (let n = 0; n < count && this.bits.length < 60; n++) {
			const [x, y, w] = stones[n % stones.length];
			this.bits.push({
				x: b.x + x + rnd(n) * w,
				y: this.ground - 66 + y,
				vx: (rnd(n + 7) - 0.5) * 130,
				vy: -rnd(n + 3) * 150,
				size: 4 + Math.round(rnd(n + 5) * 7),
				color: n % 3 ? '#8b8798' : '#6b6779',
				left: 1.6 + rnd(n + 9)
			});
		}
	}

	override refresh() {
		const screen = this.ctx;
		this.ctx = this.grid.ctx;
		this.draw();
		this.ctx = screen;
		this.grid.show(screen);
	}

	protected draw() {
		const { ctx } = this;
		const look = skies[(this.hud.level - 1) % skies.length];
		this.scenery(look);
		for (const i of this.items) {
			const x = i.x - this.cam;
			if (x > this.w + 20) continue;
			if (i.kind === 'coin') paint(ctx, coin[[0, 1, 2, 1][Math.floor(this.time * 7) % 4]], x - 4, this.ground - i.y - 10);
			else if (i.kind === 'block') this.brick(i, x);
			else if (i.state === 'flat') {
				ctx.fillStyle = '#8f1640';
				ctx.fillRect(Math.round(x) - 9, this.ground - 3, 18, 3);
			} else paint(ctx, bug[Math.floor(this.time * 6) % 2], x - 8, this.ground - 10);
		}
		if (this.boss) this.monster(this.boss);
		if (this.boss && this.boss.clock > 0) {
			const x = this.hero - 10;
			const y = this.ground - 72;
			if (this.loaded) block(ctx, x, y, 20, '#3cb043', '#a4ec9c', '#1f7a2e');
			else block(ctx, x, y, 20, '#6b6779', '#8b8798', '#4a4757');
			if (this.loaded) paint(ctx, tick, x + 5, y + 6);
		}
		for (const p of this.papers) paint(ctx, todo, p.x - 9, this.ground - p.y - 9);
		for (const s of this.shots) paint(ctx, tick, s.x - 5, this.ground - s.y - 4);
		for (const b of this.bits) {
			ctx.fillStyle = INK;
			ctx.fillRect(Math.round(b.x) - 1, Math.round(b.y) - 1, b.size + 2, b.size + 2);
			ctx.fillStyle = b.color;
			ctx.fillRect(Math.round(b.x), Math.round(b.y), b.size, b.size);
		}
		if (this.hurt === 0 || Math.floor(this.time * 14) % 2) {
			const stands = this.boss && this.boss.clock > 0;
			const pose = this.y > 0 ? engineer.jump : stands ? engineer.stand : engineer.run[Math.floor(this.time * 9) % 2];
			paint(ctx, pose, this.hero - 8, this.ground - this.y - 22);
		}
		for (const n of this.notes) {
			const half = n.text.length * 4 + 3;
			const x = Math.max(half, Math.min(this.w - half, n.x));
			const y = this.ground - n.y - Math.round(Math.min(1, n.age * 3) * 10);
			words(ctx, n.text, x, y);
		}
		if (this.cleared > 0) {
			const size = this.w > 230 ? 16 : 8;
			words(ctx, 'Level clear', this.w / 2, this.ground - 70, size, '#fcc419');
		}
	}

	private brick(i: Extract<Item, { kind: 'block' }>, x: number) {
		const bump = i.hit >= 0 && i.hit < 0.2 ? Math.round(Math.sin((i.hit / 0.2) * Math.PI) * 6) : 0;
		const y = this.ground - 76 - bump;
		if (i.hit >= 0) return block(this.ctx, x - 9, y, 24, '#a87b45', '#c89a5e', '#7a5426');
		block(this.ctx, x - 9, y, 24, '#fcc419', '#fff0a8', '#c98a00');
		mark(this.ctx, i.tech.id, x - 5, y + 4, 16, INK);
	}

	private monster(b: NonNullable<Run['boss']>) {
		const { ctx } = this;
		const top = this.ground - 66;
		const x = Math.round(b.x) + (b.hurt ? (Math.floor(this.time * 30) % 2) * 3 : 0);
		const bob = this.still ? 0 : Math.floor(this.time * 2) % 2;
		const raised = b.clock > 1.6 || this.still;
		const pale = b.hurt > 0 && Math.floor(this.time * 18) % 2 === 0;
		stones.forEach(([sx, sy, w, h], n) => {
			const arm = n === 6 || n === 8;
			const y = top + sy + (n > 1 ? bob : 0) - (arm && raised ? (n === 8 ? 28 : 12) : 0);
			const put = (color: string, a: number, c: number, ww: number, hh: number) => {
				ctx.fillStyle = color;
				ctx.fillRect(x + sx + a, y + c, ww, hh);
			};
			put(INK, 0, 0, w, h);
			put(pale ? '#fff' : '#5a5668', 1, 1, w - 2, h - 2);
			put(pale ? '#fff' : n % 2 ? '#858194' : '#908ca0', 1, 1, w - 4, h - 4);
			put(pale ? '#fff' : '#b7b3c4', 1, 1, w - 4, 1);
			// Cracks and moss: he has stood here for years.
			put('#5a5668', Math.floor(w * 0.6), 4, 1, 4);
			put('#5a5668', Math.floor(w * 0.6) + 1, 7, 3, 1);
			if (n % 3 === 1) {
				put('#4f8f3a', 1, 1, Math.floor(w * 0.5), 2);
				put('#4f8f3a', 3, 3, 2, 2);
			}
		});
		// Face
		const f = top + bob;
		const dot = (color: string, a: number, c: number, w: number, h: number) => {
			ctx.fillStyle = color;
			ctx.fillRect(x + 11 + a, f + c, w, h);
		};
		dot(INK, 3, 2, 11, 7);
		dot(INK, 18, 2, 11, 7);
		dot('#fcc419', 5, 4, 7, 4);
		dot('#fcc419', 20, 4, 7, 4);
		dot('#e03a3a', 5, 5, 3, 3);
		dot('#e03a3a', 20, 5, 3, 3);
		dot(INK, 9, 2, 5, 3);
		dot(INK, 18, 2, 5, 3);
		dot(INK, 5, 11, 22, 6);
		for (const t of [7, 13, 19]) dot('#fff', t, 11, 3, 3);
		words(ctx, 'LEGACY CODE', Math.min(this.w - 47, x + 28), top - 24);
		for (let n = 0; n < 3; n++) {
			ctx.fillStyle = INK;
			ctx.fillRect(x + 10 + n * 12, top - 12, 11, 7);
			ctx.fillStyle = n < b.health ? '#e03a3a' : '#4a4757';
			ctx.fillRect(x + 11 + n * 12, top - 11, 9, 5);
		}
	}

	private scenery(look: (typeof skies)[number]) {
		const { ctx, w, h, ground } = this;
		ctx.fillStyle = look.sky;
		ctx.fillRect(0, 0, w, h);
		const spread = (gap: number, pace: number, draw: (x: number, n: number) => void) => {
			const from = Math.floor((this.cam * pace) / gap) - 1;
			for (let n = from; n * gap - this.cam * pace < w + gap; n++)
				draw(Math.round(n * gap - this.cam * pace + rnd(n) * gap * 0.4), n);
		};
		spread(74, 0.12, (x, n) => paint(ctx, cloud, x, 8 + rnd(n + 40) * Math.max(10, ground - 90)));
		/** A hill in steps, like everything else here. */
		const hill = (x: number, half: number, tall: number, color: string) => {
			ctx.fillStyle = color;
			for (let y = 0; y < tall; y += 4) {
				const r = Math.round((half * Math.sqrt(1 - (y / tall) ** 2)) / 4) * 4;
				ctx.fillRect(x - r, ground - y - 4, r * 2, 4);
			}
		};
		spread(120, 0.2, (x, n) => hill(x, 80, 44 + rnd(n + 9) * 24, look.far));
		spread(150, 0.4, (x, n) => {
			const tall = 20 + rnd(n + 3) * 18;
			hill(x, 46, tall, look.shade);
			hill(x - 4, 38, tall - 5, look.hill);
		});
		spread(96, 0.7, (x) => paint(ctx, tree, x, ground - 12));
		// Grass with a ragged edge, and brick all the way down
		ctx.fillStyle = '#b5482a';
		ctx.fillRect(0, ground, w, h - ground);
		ctx.fillStyle = '#7e2c17';
		const shift = Math.round(this.cam) % 16;
		for (let y = ground + 7, row = 0; y < h; y += 8, row++) {
			ctx.fillRect(0, y + 7, w, 1);
			for (let x = -shift - (row % 2) * 8; x < w; x += 16) ctx.fillRect(x, y, 1, 8);
		}
		ctx.fillStyle = INK;
		ctx.fillRect(0, ground, w, 1);
		ctx.fillStyle = '#3cb043';
		ctx.fillRect(0, ground + 1, w, 6);
		ctx.fillStyle = '#8be07f';
		ctx.fillRect(0, ground + 1, w, 1);
		for (let x = -shift; x < w; x += 8) {
			ctx.fillStyle = '#3cb043';
			ctx.fillRect(x, ground + 7, 4, 2);
			ctx.fillStyle = '#1f7a2e';
			ctx.fillRect(x, ground + 9, 4, 1);
			ctx.fillRect(x + 4, ground + 7, 4, 1);
		}
	}
}
