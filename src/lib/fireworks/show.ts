import { groups, techs, type Group, type Scenario } from '#lib/data/content.ts';
import { icons } from '#lib/data/icons.ts';
import { placeShells, placeSystem, type Box, type Circle, type Point } from './layout.ts';
import { Sparks } from './sparks.ts';

const TAU = Math.PI * 2;
const INK = '#0b1650';
const SKY = '#1a2f9c';
const ease = (t: number) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;

interface Star {
	id: string;
	name: string;
	group: number;
	color: string;
	path: Path2D;
	iconSize: number;
	/** Place on the shell's outer ring. */
	angle: number;
	x: number;
	y: number;
	vx: number;
	vy: number;
	r: number;
	alpha: number;
	label: number;
}

/**
 * The hero. At rest, five shells hang in the sky and every technology is a star
 * on one of them. Given a scenario, the stars it needs fly out and join up.
 */
export class Show {
	private ctx: CanvasRenderingContext2D;
	private sparks = new Sparks();
	private stars: Star[];
	private shells: Circle[] = [];
	private bloom = groups.map(() => 0);
	private lit = groups.map(() => false);
	private fade = 1;
	private box: Box = { x: 0, y: 0, w: 1, h: 1 };
	private size = { w: 1, h: 1 };
	private scenario: Scenario | null = null;
	private system: ReturnType<typeof placeSystem> | null = null;
	private systemAge = 0;
	private lights = new Set<string>();
	private clock = 0;
	private last = 0;
	private frame = 0;
	private visible = true;
	private timers: ReturnType<typeof setTimeout>[] = [];

	constructor(
		private canvas: HTMLCanvasElement,
		private still: boolean
	) {
		this.ctx = canvas.getContext('2d')!;
		this.stars = techs.map((t) => {
			const group = groups.findIndex((g) => g.id === t.group);
			const siblings = techs.filter((o) => o.group === t.group);
			const icon = icons[t.id];
			return {
				id: t.id,
				name: t.id === 'mcp' ? 'MCP' : t.name,
				group,
				color: groups[group].color,
				path: new Path2D(icon.path),
				iconSize: icon.size,
				angle: (siblings.indexOf(t) / siblings.length) * TAU - Math.PI / 2 + group * 0.4,
				x: 0,
				y: 0,
				vx: 0,
				vy: 0,
				r: 0,
				alpha: 0,
				label: 0
			};
		});
	}

	/** Sizes the canvas to the hero and the shells to the free part of it. */
	resize(w: number, h: number, box: Box) {
		const first = this.size.w === 1;
		const dpr = Math.min(2, window.devicePixelRatio || 1);
		this.canvas.width = Math.round(w * dpr);
		this.canvas.height = Math.round(h * dpr);
		this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		this.size = { w, h };
		this.box = box;
		const weights = groups.map((g) => 0.72 + techs.filter((t) => t.group === g.id).length * 0.035);
		this.shells = placeShells(box, weights);
		if (this.scenario) this.system = placeSystem(box, this.scenario.layers);
		if (first) for (const s of this.stars) Object.assign(s, { x: this.shells[s.group].x, y: this.shells[s.group].y });
		if (this.still) this.settle();
		else if (!this.frame) this.draw();
	}

	/** The opening: five rockets, five shells. */
	open() {
		if (this.still) {
			this.lit.fill(true);
			return this.settle();
		}
		groups.forEach((g, i) => {
			this.after(150 + i * 260, () => {
				const c = this.shells[i];
				this.sparks.rocket({ x: c.x + (i - 2) * 14, y: this.size.h + 10 }, c, g.color, () => {
					this.lit[i] = true;
					this.sparks.burst(c.x, c.y, [g.color, '#ffffff', g.color], c.r / 190, 60);
				});
			});
		});
		this.play();
	}

	assemble(scenario: Scenario) {
		this.lit.fill(true);
		this.scenario = scenario;
		this.system = placeSystem(this.box, scenario.layers);
		this.systemAge = 0;
		this.lights.clear();
		if (this.still) this.settle();
	}

	light(ids: string[]) {
		this.lights = new Set(ids);
		if (this.still) this.settle();
	}

	release() {
		this.scenario = null;
		this.system = null;
		this.lights.clear();
		if (this.still) this.settle();
	}

	/** Shipped: one shell per layer of the system, over the top of it. */
	finale(scenario: Scenario) {
		this.lights = new Set(scenario.layers.flat());
		if (this.still) return this.settle();
		const { x, y, w, h } = this.box;
		scenario.layers.forEach((layer, i) => {
			const star = this.stars.find((s) => s.id === layer[0])!;
			const to = {
				x: x + w * ((i + 0.5) / scenario.layers.length),
				y: y + h * (i % 2 ? 0.16 : 0.34)
			};
			this.after(i * 210, () => {
				if (this.scenario !== scenario) return;
				this.sparks.rocket({ x: to.x, y: this.size.h + 10 }, to, star.color, () =>
					this.sparks.logo(to.x, to.y, icons[star.id], star.color, Math.min(150, Math.max(80, w / 5)))
				);
			});
		});
	}

	launch(x: number, y: number) {
		if (this.still) return;
		const star = this.stars[Math.floor(Math.random() * this.stars.length)];
		this.sparks.rocket({ x: x + (Math.random() - 0.5) * 80, y: this.size.h + 10 }, { x, y }, star.color, () =>
			this.sparks.logo(x, y, icons[star.id], star.color, Math.min(180, this.size.w * 0.32))
		);
	}

	setVisible(visible: boolean) {
		this.visible = visible;
		if (visible && !this.still) this.play();
		else this.pause();
	}

	destroy() {
		this.pause();
		this.timers.forEach(clearTimeout);
	}

	private after(ms: number, fn: () => void) {
		this.timers.push(setTimeout(fn, ms));
	}

	private play() {
		if (this.frame || !this.visible) return;
		this.last = performance.now();
		const tick = (now: number) => {
			this.frame = requestAnimationFrame(tick);
			const dt = Math.min(0.033, (now - this.last) / 1000);
			this.last = now;
			this.step(dt);
			this.draw();
		};
		this.frame = requestAnimationFrame(tick);
	}

	private pause() {
		cancelAnimationFrame(this.frame);
		this.frame = 0;
	}

	/** Reduced motion: jump to where everything would come to rest, and draw once. */
	private settle() {
		this.lit.fill(true);
		this.bloom.fill(1);
		this.fade = this.system ? 0 : 1;
		this.systemAge = 99;
		for (const s of this.stars) {
			const t = this.target(s);
			Object.assign(s, { x: t.x, y: t.y, r: t.r, alpha: t.alpha, label: t.label, vx: 0, vy: 0 });
		}
		this.draw();
	}

	private target(s: Star): Point & { r: number; alpha: number; label: number } {
		const place = this.system?.at.get(s.id);
		if (place && this.system) {
			const on = this.lights.has(s.id);
			return { ...place, r: this.system.r * (on ? 1.16 : 1), alpha: 1, label: 1 };
		}
		const shell = this.shells[s.group];
		const count = this.stars.filter((o) => o.group === s.group).length;
		const reach = shell.r * 0.84 * ease(this.bloom[s.group]);
		const a = s.angle + this.clock * 0.035 * (s.group % 2 ? -1 : 1);
		const r = Math.min(26, Math.max(8, Math.min((TAU * reach) / count / 2.6, shell.r * 0.17)));
		return {
			x: shell.x + Math.cos(a) * reach,
			y: shell.y + Math.sin(a) * reach,
			r: this.system ? r * 0.5 : r * ease(this.bloom[s.group]),
			alpha: this.system ? 0 : this.lit[s.group] ? 1 : 0,
			label: 0
		};
	}

	private step(dt: number) {
		this.clock += dt;
		this.systemAge += dt;
		this.fade += ((this.system ? 0 : 1) - this.fade) * (1 - Math.exp(-5 * dt));
		this.lit.forEach((on, i) => {
			if (on) this.bloom[i] = Math.min(1, this.bloom[i] + dt / 1.1);
		});
		const soft = 1 - Math.exp(-7 * dt);
		for (const s of this.stars) {
			const t = this.target(s);
			const flying = Boolean(this.system?.at.has(s.id));
			const k = flying ? 46 : 70;
			const damp = flying ? 9.5 : 15;
			s.vx += ((t.x - s.x) * k - s.vx * damp) * dt;
			s.vy += ((t.y - s.y) * k - s.vy * damp) * dt;
			s.x += s.vx * dt;
			s.y += s.vy * dt;
			s.r += (t.r - s.r) * soft;
			s.alpha += (t.alpha - s.alpha) * soft;
			s.label += (t.label - s.label) * soft;
		}
		this.sparks.step(dt);
	}

	private draw() {
		const { ctx } = this;
		ctx.clearRect(0, 0, this.size.w, this.size.h);
		if (this.fade > 0.01) groups.forEach((g, i) => this.drawShell(g, this.shells[i], this.bloom[i], i));
		if (this.scenario && this.system) this.drawEdges(this.scenario, this.system.vertical);
		for (const s of this.stars) this.drawStar(s);
		this.sparks.draw(ctx);
	}

	private drawShell(g: Group, c: Circle, bloom: number, i: number) {
		if (bloom <= 0) return;
		const { ctx } = this;
		const open = ease(bloom);
		const R = c.r * 0.84 * open * (0.75 + 0.25 * this.fade);
		const turn = this.clock * 0.035 * (i % 2 ? -1 : 1);
		ctx.save();
		ctx.globalAlpha = this.fade;
		ctx.translate(c.x, c.y);
		ctx.strokeStyle = ctx.fillStyle = g.color;
		ctx.lineCap = 'round';
		const unit = c.r / 150;
		const dot = (a: number, d: number, size: number) => {
			ctx.beginPath();
			ctx.arc(Math.cos(a) * d, Math.sin(a) * d, size * unit, 0, TAU);
			ctx.fill();
		};
		const spoke = (a: number, from: number, to: number, width: number) => {
			ctx.lineWidth = width * unit;
			ctx.beginPath();
			ctx.moveTo(Math.cos(a) * from, Math.sin(a) * from);
			ctx.lineTo(Math.cos(a) * to, Math.sin(a) * to);
			ctx.stroke();
		};
		const around = (n: number, fn: (a: number, k: number) => void) => {
			for (let k = 0; k < n; k++) fn((k / n) * TAU + turn, k);
		};
		if (g.shell === 'chrysanthemum') {
			around(40, (a, k) => {
				spoke(a, R * 0.2, R * (k % 2 ? 0.76 : 0.6), 2.4);
				dot(a, R * (k % 2 ? 0.82 : 0.66), 2.6);
			});
		} else if (g.shell === 'peony') {
			[0.18, 0.34, 0.5, 0.67].forEach((d, ring) =>
				around(8 + ring * 7, (a) => dot(a + ring * 0.2, R * d, 2.6 + ring * 0.8))
			);
		} else if (g.shell === 'willow') {
			around(18, (a) => {
				const x = Math.cos(a) * R * 0.74;
				const y = Math.sin(a) * R * 0.6;
				ctx.lineWidth = 2.2 * unit;
				ctx.beginPath();
				ctx.moveTo(x * 0.12, y * 0.12);
				ctx.quadraticCurveTo(x * 0.85, y - R * 0.1, x, y + R * 0.2);
				ctx.stroke();
				ctx.beginPath();
				ctx.arc(x, y + R * 0.2, 3 * unit, 0, TAU);
				ctx.fill();
			});
		} else if (g.shell === 'ring') {
			around(30, (a) => dot(a, R * 0.68, 3.4));
			around(12, (a) => dot(-a, R * 0.3, 4.4));
			ctx.lineWidth = 2 * unit;
			ctx.beginPath();
			ctx.arc(0, 0, R * 0.5, 0, TAU);
			ctx.stroke();
		} else {
			around(11, (a) => {
				spoke(a, R * 0.14, R * 0.62, 6);
				dot(a, R * 0.62, 7);
				dot(a + TAU / 22, R * 0.46, 3);
			});
		}
		ctx.fillStyle = '#fff';
		dot(0, 0, 7);
		ctx.restore();
	}

	private drawEdges(scenario: Scenario, vertical: boolean) {
		const { ctx } = this;
		const star = (id: string) => this.stars.find((s) => s.id === id)!;
		scenario.edges.forEach(([from, to], i) => {
			const a = star(from);
			const b = star(to);
			const drawn = ease((this.systemAge - 0.55 - i * 0.07) / 0.5);
			if (drawn <= 0) return;
			// Control points along the direction of flow give each link a gentle S.
			const bend = vertical ? (b.y - a.y) / 2 : (b.x - a.x) / 2;
			const c1 = vertical ? { x: a.x, y: a.y + bend } : { x: a.x + bend, y: a.y };
			const c2 = vertical ? { x: b.x, y: b.y - bend } : { x: b.x - bend, y: b.y };
			const at = (t: number): Point => {
				const u = 1 - t;
				return {
					x: u * u * u * a.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * b.x,
					y: u * u * u * a.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * b.y
				};
			};
			const live = this.lights.has(from) || this.lights.has(to);
			ctx.strokeStyle = '#fff';
			ctx.globalAlpha = live ? 0.95 : 0.4;
			ctx.lineWidth = live ? 2.5 : 1.75;
			ctx.beginPath();
			ctx.moveTo(a.x, a.y);
			for (let k = 1; k <= 24; k++) {
				const p = at((k / 24) * drawn);
				ctx.lineTo(p.x, p.y);
			}
			ctx.stroke();
			if (drawn < 1 || !live || this.still) return;
			for (let k = 0; k < 2; k++) {
				const p = at((this.clock * 0.55 + k / 2 + i * 0.17) % 1);
				ctx.globalAlpha = 1;
				ctx.fillStyle = a.color;
				ctx.beginPath();
				ctx.arc(p.x, p.y, 5, 0, TAU);
				ctx.fill();
			}
		});
		ctx.globalAlpha = 1;
	}

	private drawStar(s: Star) {
		if (s.alpha < 0.01 || s.r < 0.5) return;
		const { ctx } = this;
		ctx.globalAlpha = s.alpha;
		if (this.lights.has(s.id)) {
			ctx.strokeStyle = '#fff';
			ctx.lineWidth = 3;
			ctx.beginPath();
			ctx.arc(s.x, s.y, s.r + 5, 0, TAU);
			ctx.stroke();
		}
		ctx.fillStyle = s.color;
		ctx.beginPath();
		ctx.arc(s.x, s.y, s.r, 0, TAU);
		ctx.fill();
		const side = s.r * 1.16;
		ctx.save();
		ctx.translate(s.x - side / 2, s.y - side / 2);
		ctx.scale(side / s.iconSize, side / s.iconSize);
		ctx.fillStyle = INK;
		ctx.fill(s.path);
		ctx.restore();
		if (s.label > 0.02) {
			ctx.globalAlpha = s.label * s.alpha;
			ctx.strokeStyle = SKY;
			ctx.lineWidth = 8;
			ctx.lineJoin = 'round';
			ctx.font = '600 15px "Instrument Sans", sans-serif';
			ctx.textAlign = 'center';
			ctx.textBaseline = 'top';
			// Keeps links from running through the name.
			ctx.strokeText(s.name, s.x, s.y + s.r + 9);
			ctx.fillStyle = '#fff';
			ctx.fillText(s.name, s.x, s.y + s.r + 9);
		}
		ctx.globalAlpha = 1;
	}
}
