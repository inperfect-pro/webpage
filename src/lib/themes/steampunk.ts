import type { Box, Point } from '../fireworks/layout.ts';
import { Stage } from './stage.ts';
import { circle, driven, gearOutline, windows } from './steampunk-gears.ts';

const TAU = Math.PI * 2;
/** Size of a tooth. Every gear in the room shares it, or they would not mesh. */
const MOD = 9;

type Metal = 'brass' | 'copper' | 'steel' | 'wall';
/** Dark, middle and bright. */
const metals: Record<Metal, [string, string, string]> = {
	brass: ['#80521a', '#c9923e', '#ffe0a0'],
	copper: ['#6d2a13', '#b9552e', '#f2a37c'],
	steel: ['#3c4a4b', '#84989a', '#dfeae8'],
	wall: ['#163e39', '#1a4641', '#205049']
};

/** Which gear drives it, its number of teeth, the bearing from the driver in degrees, and its metal. */
const train: [driver: number, teeth: number, bearing: number, metal: Metal][] = [
	[-1, 32, 0, 'brass'],
	[0, 18, 35, 'steel'],
	[1, 44, -20, 'brass'],
	[2, 16, -90, 'copper'],
	[0, 24, 155, 'copper'],
	// The rest are set in the wall behind the words.
	[4, 60, 195, 'wall'],
	[5, 20, 250, 'wall'],
	[6, 48, 200, 'wall'],
	[5, 30, 100, 'wall'],
	[8, 52, 170, 'wall'],
	[7, 26, 190, 'wall'],
	[10, 64, 130, 'wall'],
	[6, 36, 300, 'wall'],
	[2, 28, -30, 'wall'],
	[13, 50, 60, 'wall'],
	[12, 54, 280, 'wall'],
	[15, 22, -10, 'wall'],
	[16, 46, -25, 'wall'],
	[17, 20, 60, 'wall'],
	[18, 58, -35, 'wall']
];

interface Gear extends Point {
	teeth: number;
	driver: number;
	bearing: number;
	metal: Metal;
	turn: number;
	path: Path2D;
	shine: CanvasGradient | string;
	r: number;
}

interface Puff extends Point {
	vx: number;
	vy: number;
	size: number;
	age: number;
	life: number;
}

// The engine, in its own units, with the crankshaft at 0, 0.
const CRANK = 72;
const ROD = 215;
const HEAD_TO_PISTON = 300;
const FLOOR = 300;
const GOVERNOR = { x: 446, top: -600, arm: 128 };
const WHISTLE = { x: 250, y: -650 };
const REACH = { x: -300, y: -690, w: 890, h: 1000 };

/** An engine room: a steam engine turning a gear train in which every tooth finds its gap. */
export class Engine extends Stage {
	/** Where the engine should stand. The page says, because it knows where the words are. */
	measure: () => Box = () => ({ x: 0, y: 0, w: this.w, h: this.h });

	private lever = 0.25;
	private running = true;
	private speed = 0.9;
	private turn = 0.7;
	private owed = 0;
	private blowing = 0;
	private armed = true;
	private due = 0;
	private stroke = 0;
	private gears: Gear[] = [];
	private puffs: Puff[] = [];
	private s = 1;
	private o: Point = { x: 0, y: 0 };
	private room = document.createElement('canvas');
	private cloud = cloud();
	private wheel = new Path2D(circle(232) + windows(8, 52, 196, 8));

	/** 0 is dead slow, 1 is full steam. */
	pull(lever: number) {
		this.lever = lever;
		if (lever > 0.75 && this.armed) {
			this.blowing = 2.2;
			this.armed = false;
		}
		if (lever < 0.6) this.armed = true;
		if (this.still) {
			this.speed = this.wanted;
			this.refresh();
		}
	}

	run(running: boolean) {
		this.running = running;
	}

	/** Scrolling turns the works by hand. */
	nudge(pixels: number) {
		this.owed = Math.max(-1.2, Math.min(1.2, this.owed + pixels * 0.0022));
	}

	private get wanted() {
		return this.running ? 0.45 + this.lever ** 1.25 * 2.75 : 0;
	}

	protected override arrange() {
		const box = this.measure();
		this.s = Math.min(box.w / REACH.w, box.h / REACH.h, 1.3);
		this.o = {
			x: box.x + box.w / 2 - (REACH.x + REACH.w / 2) * this.s,
			y: box.y + box.h - (REACH.y + REACH.h) * this.s
		};
		this.gears = [];
		for (const [driver, teeth, degrees, metal] of train) {
			const from = this.gears[driver];
			const r = (teeth * MOD) / 2;
			const bearing = (degrees / 180) * Math.PI;
			const x = from ? from.x + Math.cos(bearing) * (from.r + r) : 0;
			const y = from ? from.y + Math.sin(bearing) * (from.r + r) : 0;
			const holes = teeth < 22 ? circle(r * 0.16) : windows(teeth > 40 ? 6 : 5, r * 0.32, r - MOD * 3, MOD * (teeth > 40 ? 1.1 : 0.85));
			this.gears.push({
				x, y, r, teeth, driver, bearing, metal,
				turn: 0,
				path: new Path2D(gearOutline(teeth, MOD) + holes),
				shine: metal === 'wall' ? metals.wall[1] : this.turned(x, y, metal)
			});
		}
		this.paintRoom();
	}

	/** The sheen of metal turned on a lathe. It stays put while the gear goes round. */
	private turned(x: number, y: number, metal: Metal) {
		const [dark, mid, bright] = metals[metal];
		const g = this.ctx.createConicGradient(-2.6, x, y);
		[mid, bright, mid, dark, mid, bright, mid, dark, mid].forEach((c, i) => g.addColorStop(i / 8, c));
		return g;
	}

	/** Wall, window and floor never move, so they are painted once. */
	private paintRoom() {
		const dpr = Math.min(2, devicePixelRatio || 1);
		const { w, h, s, o, room } = this;
		room.width = Math.max(1, Math.round(w * dpr));
		room.height = Math.max(1, Math.round(h * dpr));
		const c = room.getContext('2d')!;
		c.scale(dpr, dpr);
		c.fillStyle = '#12332f';
		c.fillRect(0, 0, w, h);
		// Enamel sheets, riveted along the joints
		const sheet = 230;
		for (let x = (o.x % sheet) - sheet; x < w + sheet; x += sheet)
			for (let y = (o.y % sheet) - sheet; y < h + sheet; y += sheet) {
				c.fillStyle = 'rgb(255 255 255 / 0.035)';
				c.fillRect(x, y, sheet, 2);
				c.fillRect(x, y, 2, sheet);
				c.fillStyle = 'rgb(0 0 0 / 0.3)';
				c.fillRect(x, y - 2, sheet, 2);
				c.fillRect(x - 2, y, 2, sheet);
				for (let k = 12; k < sheet; k += 34) {
					rivet(c, x + k, y + 11, 2.6);
					rivet(c, x + 11, y + k, 2.6);
				}
			}
		c.save();
		c.translate(o.x, o.y);
		c.scale(s, s);
		// A tall iron window with morning in it
		const [cx, half, spring, sill] = [130, 390, -330, 215];
		const arch = new Path2D();
		arch.moveTo(cx - half, sill);
		arch.lineTo(cx - half, spring);
		arch.arc(cx, spring, half, Math.PI, 0);
		arch.lineTo(cx + half, sill);
		arch.closePath();
		const sky = c.createLinearGradient(0, spring - half, 0, sill);
		sky.addColorStop(0, '#2f6a61');
		sky.addColorStop(0.55, '#79ac9b');
		sky.addColorStop(1, '#d8d5ac');
		c.fillStyle = sky;
		c.fill(arch);
		c.save();
		c.clip(arch);
		// Chimneys across the yard
		c.fillStyle = 'rgb(29 74 68 / 0.55)';
		for (const [x, y, wide] of [[-230, -120, 44], [-130, 20, 90], [-20, -190, 34], [90, -40, 120], [260, -150, 40], [330, 10, 130], [450, -80, 36]]) {
			c.beginPath();
			c.moveTo(x, sill);
			c.lineTo(x + wide * 0.12, y);
			c.lineTo(x + wide * 0.88, y);
			c.lineTo(x + wide, sill);
			c.fill();
		}
		c.strokeStyle = '#17403b';
		c.lineWidth = 9;
		c.beginPath();
		for (let x = cx - half + 111; x < cx + half; x += 111.5) {
			c.moveTo(x, sill);
			c.lineTo(x, spring - half);
		}
		for (let y = sill - 109; y > spring - half; y -= 109) {
			c.moveTo(cx - half, y);
			c.lineTo(cx + half, y);
		}
		c.stroke();
		c.restore();
		c.lineWidth = 30;
		c.strokeStyle = '#0d1716';
		c.stroke(arch);
		c.lineWidth = 16;
		c.strokeStyle = '#285a53';
		c.stroke(arch);
		c.restore();
		// The floor, edged with a rail
		const floor = o.y + FLOOR * s;
		const boards = c.createLinearGradient(0, floor, 0, Math.max(h, floor + 1));
		boards.addColorStop(0, '#1b2b29');
		boards.addColorStop(1, '#0d1716');
		c.fillStyle = boards;
		c.fillRect(0, floor, w, h);
		c.fillStyle = '#b9552e';
		c.fillRect(0, floor - 4, w, 8);
		for (let x = 14; x < w; x += 30) rivet(c, x, floor + 14, 2.6);
	}

	protected override step(dt: number) {
		super.step(dt);
		this.speed += (this.wanted - this.speed) * (1 - Math.exp(-dt / 0.9));
		const hand = this.owed * (1 - Math.exp(-7 * dt));
		this.owed -= hand;
		this.turn += this.speed * dt + hand;

		// A breath from the exhaust at the end of every stroke
		const stroke = Math.floor(this.turn / Math.PI);
		if (stroke !== this.stroke) {
			this.stroke = stroke;
			for (let i = 0; i < 5; i++) this.puff(-142, -600, -34 - Math.random() * 40, -70 - Math.random() * 60, 13);
		}
		this.blowing = Math.max(0, this.blowing - dt);
		if (this.blowing > 0) {
			this.due += dt * 44;
			for (; this.due > 1; this.due--)
				this.puff(WHISTLE.x + (Math.random() - 0.5) * 16, WHISTLE.y + 12, (Math.random() - 0.5) * 190, -130 - Math.random() * 130, 15);
		}
		for (const p of this.puffs) {
			p.age += dt;
			p.x += p.vx * dt;
			p.y += p.vy * dt;
			p.vx *= 1 - 0.9 * dt;
			p.vy = p.vy * (1 - 1.1 * dt) - 14 * dt;
			p.size += 34 * dt;
		}
		this.puffs = this.puffs.filter((p) => p.age < p.life);
	}

	private puff(x: number, y: number, vx: number, vy: number, size: number) {
		if (this.puffs.length < 90) this.puffs.push({ x, y, vx, vy, size, age: 0, life: 1.1 + Math.random() * 1.1 });
	}

	protected draw() {
		const { ctx, gears, s, o } = this;
		ctx.drawImage(this.room, 0, 0, this.w, this.h);
		ctx.save();
		ctx.translate(o.x, o.y);
		ctx.scale(s, s);
		ctx.lineCap = ctx.lineJoin = 'round';
		gears.forEach((g) => {
			const from = gears[g.driver];
			g.turn = from ? driven(from.turn, from.teeth, g.teeth, g.bearing) : this.turn;
		});
		for (const g of gears) if (g.metal === 'wall') this.gear(g);
		this.legs();
		this.supply();
		this.flywheel();
		for (const g of [gears[4], gears[2], gears[3], gears[0], gears[1]]) this.gear(g);
		this.governor();
		this.motion();
		this.steam();
		ctx.restore();
	}

	private seen(x: number, y: number, r: number) {
		const [px, py, pr] = [this.o.x + x * this.s, this.o.y + y * this.s, r * this.s];
		return px + pr > 0 && px - pr < this.w && py + pr > 0 && py - pr < this.h;
	}

	private gear(g: Gear) {
		if (!this.seen(g.x, g.y, g.r + MOD)) return;
		const { ctx } = this;
		const [dark, mid, bright] = metals[g.metal];
		const wall = g.metal === 'wall';
		const spin = (dx: number, dy: number) => {
			const p = new Path2D();
			p.addPath(g.path, new DOMMatrix().translate(g.x + dx, g.y + dy).rotate((g.turn * 180) / Math.PI));
			return p;
		};
		// Its thickness, then its face
		ctx.fillStyle = wall ? '#0e2926' : dark;
		ctx.fill(spin(3, 6), 'evenodd');
		const face = spin(0, 0);
		ctx.fillStyle = g.shine;
		ctx.fill(face, 'evenodd');
		ctx.lineWidth = wall ? 1.5 : 1.3;
		ctx.strokeStyle = bright;
		ctx.globalAlpha = wall ? 0.7 : 0.6;
		ctx.stroke(face);
		ctx.globalAlpha = 1;
		// Rings left by the lathe
		ctx.strokeStyle = wall ? '#163a35' : dark;
		ctx.lineWidth = 2.5;
		ctx.beginPath();
		ctx.arc(g.x, g.y, g.r - MOD * 2.1, 0, TAU);
		ctx.stroke();
		if (g.teeth >= 22) this.boss(g.x, g.y, g.r * 0.21, wall ? '#12332f' : dark, mid, bright);
		else this.boss(g.x, g.y, g.r * 0.3, wall ? '#12332f' : dark, mid, bright);
		// A key on the shaft, so that the eye can follow the turn
		ctx.fillStyle = wall ? '#12332f' : '#0d1716';
		ctx.save();
		ctx.translate(g.x, g.y);
		ctx.rotate(g.turn);
		ctx.fillRect(g.r * 0.07, -3, g.r * 0.1, 6);
		ctx.restore();
	}

	private boss(x: number, y: number, r: number, dark: string, mid: string, bright: string) {
		const { ctx } = this;
		ctx.fillStyle = dark;
		disc(ctx, x + 1, y + 2, r + 2);
		ctx.fillStyle = mid;
		disc(ctx, x, y, r);
		ctx.strokeStyle = bright;
		ctx.lineWidth = 1.5;
		ctx.beginPath();
		ctx.arc(x, y, r * 0.8, -2.8, -1);
		ctx.stroke();
		ctx.fillStyle = dark;
		disc(ctx, x, y, r * 0.38);
	}

	/** Cast iron legs that carry the cylinder. */
	private legs() {
		const { ctx } = this;
		for (const [fill, dx] of [['#0d1716', 0], ['#1d4a44', 9]] as const) {
			ctx.fillStyle = fill;
			for (const side of [-1, 1]) {
				ctx.beginPath();
				ctx.moveTo(side * (62 + dx), -400);
				ctx.quadraticCurveTo(side * (96 + dx), -150, side * (208 + dx), FLOOR);
				ctx.lineTo(side * (272 - dx), FLOOR);
				ctx.quadraticCurveTo(side * (142 - dx), -150, side * (108 - dx), -400);
				ctx.fill();
			}
		}
		// The shaft's own bearing block, down to the floor
		ctx.fillStyle = '#0d1716';
		ctx.beginPath();
		ctx.moveTo(-46, 0);
		ctx.lineTo(46, 0);
		ctx.lineTo(96, FLOOR);
		ctx.lineTo(-96, FLOOR);
		ctx.fill();
		ctx.fillStyle = '#0d1716';
		ctx.fillRect(-310, FLOOR - 24, 620, 24);
		ctx.fillStyle = '#c9923e';
		ctx.fillRect(-310, FLOOR - 26, 620, 5);
		// A stand for the big gear and the governor
		const [, , big] = this.gears;
		ctx.fillStyle = '#0d1716';
		ctx.beginPath();
		ctx.moveTo(big.x - 24, -290);
		ctx.lineTo(big.x + 24, -290);
		ctx.lineTo(big.x + 34, big.y);
		ctx.lineTo(big.x + 84, FLOOR);
		ctx.lineTo(big.x - 84, FLOOR);
		ctx.lineTo(big.x - 34, big.y);
		ctx.fill();
	}

	private tube(width: number, trace: () => void, metal: Metal = 'copper') {
		const { ctx } = this;
		const [dark, mid, bright] = metals[metal];
		for (const [color, wide, shift] of [[dark, width, 0], [mid, width * 0.7, -width * 0.06], [bright, width * 0.14, -width * 0.2]] as const) {
			ctx.save();
			ctx.translate(shift, shift);
			ctx.strokeStyle = color;
			ctx.lineWidth = wide;
			ctx.beginPath();
			trace();
			ctx.stroke();
			ctx.restore();
		}
	}

	/** The steam main, its throttle and the whistle on its shoulder. */
	private supply() {
		const { ctx } = this;
		this.tube(34, () => {
			ctx.moveTo(60, -548);
			ctx.lineTo(222, -548);
			ctx.quadraticCurveTo(250, -548, 250, -518);
			ctx.lineTo(250, FLOOR);
		});
		this.tube(22, () => {
			ctx.moveTo(-60, -600);
			ctx.lineTo(-120, -600);
			ctx.quadraticCurveTo(-142, -600, -142, -622);
		});
		const [dark, mid, bright] = metals.brass;
		for (const [x, y, w, h] of [[118, -572, 10, 48], [226, -500, 48, 10], [226, -330, 48, 10], [-162, -628, 40, 9], [232, -576, 36, 12]]) this.slab(x, y, w, h);
		// Whistle
		const { x, y } = WHISTLE;
		ctx.fillStyle = dark;
		ctx.fillRect(x - 5, y + 40, 10, 40);
		this.slab(x - 17, y + 34, 34, 9);
		const bell = ctx.createLinearGradient(x - 15, 0, x + 15, 0);
		bell.addColorStop(0, dark);
		bell.addColorStop(0.35, bright);
		bell.addColorStop(0.6, mid);
		bell.addColorStop(1, dark);
		ctx.fillStyle = bell;
		ctx.beginPath();
		ctx.moveTo(x - 15, y + 26);
		ctx.lineTo(x - 15, y - 12);
		ctx.arc(x, y - 12, 15, Math.PI, 0);
		ctx.lineTo(x + 15, y + 26);
		ctx.fill();
		disc(ctx, x, y - 31, 6);
	}

	private slab(x: number, y: number, w: number, h: number, metal: Metal = 'brass') {
		const { ctx } = this;
		const [dark, mid, bright] = metals[metal];
		ctx.fillStyle = dark;
		ctx.fillRect(x, y, w, h);
		ctx.fillStyle = mid;
		ctx.fillRect(x, y, w, h * 0.72);
		ctx.fillStyle = bright;
		ctx.fillRect(x, y, w, Math.max(1.5, h * 0.14));
	}

	private flywheel() {
		const { ctx } = this;
		const spin = (dy: number) => {
			const p = new Path2D();
			p.addPath(this.wheel, new DOMMatrix().translate(0, dy).rotate((this.turn * 180) / Math.PI));
			return p;
		};
		ctx.fillStyle = '#4d1b0b';
		ctx.fill(spin(7), 'evenodd');
		ctx.fillStyle = '#a84823';
		ctx.fill(spin(0), 'evenodd');
		ctx.lineWidth = 11;
		ctx.strokeStyle = this.gears[0].shine;
		ctx.beginPath();
		ctx.arc(0, 0, 227, 0, TAU);
		ctx.stroke();
		ctx.lineWidth = 2;
		ctx.strokeStyle = '#6d2a13';
		ctx.beginPath();
		ctx.arc(0, 0, 219, 0, TAU);
		ctx.moveTo(202, 0);
		ctx.arc(0, 0, 202, 0, TAU);
		ctx.stroke();
		ctx.fillStyle = '#ffe0a0';
		for (let k = 0; k < 16; k++) {
			const a = this.turn + ((k + 0.5) / 16) * TAU;
			disc(ctx, Math.cos(a) * 210, Math.sin(a) * 210, 3.4);
		}
	}

	/** Cylinder, piston, crosshead, connecting rod and crank. */
	private motion() {
		const { ctx } = this;
		const pin = { x: Math.sin(this.turn) * CRANK, y: -Math.cos(this.turn) * CRANK };
		const head = pin.y - Math.sqrt(ROD * ROD - pin.x * pin.x);
		const piston = head - HEAD_TO_PISTON;
		const steel = metals.steel;

		// Guides for the crosshead
		for (const x of [-34, 34]) {
			ctx.fillStyle = '#0d1716';
			ctx.fillRect(x - 7, -400, 14, 275);
			ctx.fillStyle = steel[1];
			ctx.fillRect(x - 3, -400, 5, 275);
		}
		// The cylinder, cut open so that the piston can be seen
		const jacket = ctx.createLinearGradient(-92, 0, 92, 0);
		jacket.addColorStop(0, '#0f2b28');
		jacket.addColorStop(0.24, '#4b978a');
		jacket.addColorStop(0.5, '#1d5a51');
		jacket.addColorStop(1, '#0c2522');
		ctx.fillStyle = jacket;
		ctx.fillRect(-88, -640, 176, 236);
		ctx.fillStyle = '#0d1716';
		round(ctx, -54, -622, 108, 200, 12);
		const down = Math.sin(this.turn) > 0;
		ctx.fillStyle = down ? 'rgb(255 240 210 / 0.75)' : 'rgb(255 240 210 / 0.2)';
		round(ctx, -50, -618, 100, Math.max(2, piston - 18 + 618), 8);
		ctx.fillStyle = down ? 'rgb(255 240 210 / 0.2)' : 'rgb(255 240 210 / 0.75)';
		round(ctx, -50, piston + 18, 100, Math.max(2, -426 - piston - 18), 8);
		ctx.fillStyle = steel[0];
		ctx.fillRect(-7, piston, 14, head - piston);
		ctx.fillStyle = steel[2];
		ctx.fillRect(-4, piston, 4, head - piston);
		this.slab(-50, piston - 18, 100, 36, 'steel');
		ctx.fillStyle = '#3c4a4b';
		ctx.fillRect(-50, piston - 8, 100, 3);
		ctx.fillRect(-50, piston + 4, 100, 3);
		for (const [y, h] of [[-656, 20], [-416, 20]]) {
			this.slab(-106, y, 212, h);
			for (let x = -94; x <= 94; x += 31.3) {
				ctx.fillStyle = '#80521a';
				disc(ctx, x, y + h * 0.42, 4.4);
				ctx.fillStyle = '#ffe0a0';
				disc(ctx, x - 1, y + h * 0.36, 2);
			}
		}
		this.slab(-20, -396, 40, 24);

		// Crosshead, crank and the rod between them
		this.slab(-48, head - 17, 96, 34, 'steel');
		ctx.fillStyle = '#0d1716';
		ctx.save();
		ctx.rotate(this.turn);
		round(ctx, -25, -CRANK - 24, 50, CRANK + 52, 25);
		ctx.fillStyle = steel[1];
		round(ctx, -20, -CRANK - 19, 40, CRANK + 42, 20);
		ctx.restore();
		const lean = Math.atan2(pin.y - head, pin.x);
		ctx.save();
		ctx.translate(0, head);
		ctx.rotate(lean);
		for (const [color, k] of [['#3c4a4b', 0], ['#dfeae8', 3.5]] as const) {
			ctx.fillStyle = color;
			ctx.beginPath();
			ctx.moveTo(0, -11 + k);
			ctx.quadraticCurveTo(ROD / 2, -19 + k, ROD, -13 + k);
			ctx.lineTo(ROD, 13 - k);
			ctx.quadraticCurveTo(ROD / 2, 19 - k, 0, 11 - k);
			ctx.fill();
		}
		ctx.fillStyle = '#84989a';
		round(ctx, 34, -5, ROD - 74, 10, 5);
		ctx.restore();
		const [dark, mid, bright] = metals.brass;
		this.boss(0, head, 16, dark, mid, bright);
		this.boss(pin.x, pin.y, 24, dark, mid, bright);
		this.boss(0, 0, 21, dark, mid, bright);
	}

	/** Two heavy balls that fly out as the engine speeds up, and ease the throttle through a rod. */
	private governor() {
		const { ctx } = this;
		const { x, top, arm } = GOVERNOR;
		const flare = 0.24 + Math.min(1, this.speed / 3.2) ** 1.3 * 0.92;
		const spin = this.gears[3].turn;
		const drop = Math.cos(flare) * arm;
		const sleeve = top + drop * 1.86;

		// The rod to the throttle
		ctx.strokeStyle = '#0d1716';
		ctx.lineWidth = 9;
		ctx.beginPath();
		ctx.moveTo(x, sleeve);
		ctx.lineTo(268, -430);
		ctx.stroke();
		ctx.strokeStyle = metals.steel[2];
		ctx.lineWidth = 3.5;
		ctx.stroke();
		this.boss(250, -430, 21, ...metals.brass);

		ctx.fillStyle = metals.steel[0];
		ctx.fillRect(x - 6, top - 12, 12, -290 - top);
		ctx.fillStyle = metals.steel[2];
		ctx.fillRect(x - 3, top - 12, 4, -290 - top);
		this.slab(x - 34, -318, 68, 26);
		const ball = (phase: number) => {
			const depth = Math.sin(spin + phase);
			const bx = x + Math.sin(flare) * arm * Math.cos(spin + phase);
			const by = top + drop;
			ctx.strokeStyle = metals.brass[0];
			ctx.lineWidth = 9;
			ctx.beginPath();
			ctx.moveTo(x, top);
			ctx.lineTo(bx, by);
			ctx.lineTo(x, sleeve);
			ctx.stroke();
			ctx.strokeStyle = metals.brass[1];
			ctx.lineWidth = 4.5;
			ctx.stroke();
			const r = 27 + depth * 3.5;
			const g = ctx.createRadialGradient(bx - r * 0.35, by - r * 0.4, 1, bx, by, r);
			g.addColorStop(0, '#fff0cc');
			g.addColorStop(0.3, '#dda650');
			g.addColorStop(1, '#6b4212');
			ctx.fillStyle = g;
			disc(ctx, bx, by, r);
		};
		// The far one first
		for (const phase of Math.sin(spin) < 0 ? [0, Math.PI] : [Math.PI, 0]) ball(phase);
		this.slab(x - 19, sleeve - 9, 38, 20);
		this.slab(x - 15, top - 14, 30, 22);
		ctx.fillStyle = metals.brass[1];
		disc(ctx, x, top - 20, 9);
	}

	private steam() {
		const { ctx } = this;
		if (this.still) {
			for (let i = 0; i < 7; i++) {
				const size = 26 + i * 9;
				ctx.globalAlpha = 0.5 - i * 0.05;
				ctx.drawImage(this.cloud, -150 - i * 9 - size, -640 - i * 13 - size, size * 2, size * 2);
			}
		}
		for (const p of this.puffs) {
			const t = p.age / p.life;
			ctx.globalAlpha = 0.72 * Math.min(1, t * 9) * (1 - t);
			ctx.drawImage(this.cloud, p.x - p.size, p.y - p.size, p.size * 2, p.size * 2);
		}
		ctx.globalAlpha = 1;
	}
}

function disc(c: CanvasRenderingContext2D, x: number, y: number, r: number) {
	c.beginPath();
	c.arc(x, y, r, 0, TAU);
	c.fill();
}

function round(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
	c.beginPath();
	c.roundRect(x, y, w, h, r);
	c.fill();
}

function rivet(c: CanvasRenderingContext2D, x: number, y: number, r: number) {
	c.fillStyle = 'rgb(0 0 0 / 0.4)';
	disc(c, x + 0.6, y + 1.2, r);
	c.fillStyle = '#285a53';
	disc(c, x, y, r);
}

/** One soft puff, painted once and stamped many times. */
function cloud() {
	const c = document.createElement('canvas');
	c.width = c.height = 96;
	const x = c.getContext('2d')!;
	const g = x.createRadialGradient(48, 48, 0, 48, 48, 48);
	g.addColorStop(0, 'rgb(250 248 236 / 0.9)');
	g.addColorStop(0.45, 'rgb(236 240 228 / 0.5)');
	g.addColorStop(1, 'rgb(225 235 225 / 0)');
	x.fillStyle = g;
	x.fillRect(0, 0, 96, 96);
	return c;
}
