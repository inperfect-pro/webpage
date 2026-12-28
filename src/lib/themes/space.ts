import type { Box } from '../fireworks/layout.ts';
import { Stage } from './stage.ts';

const TAU = Math.PI * 2;
const NAVY = '#0b1026';
const CREAM = '#f4efe2';
const ORANGE = '#ff6b2c';
const MUSTARD = '#f2b134';
const TEAL = '#3fb8af';

/** Seconds into the flight at which things happen. */
const LIFT = 5;
const BOOSTER = LIFT + 6.2;
const UPPER = LIFT + 10;
const ORBIT = UPPER + 0.7;

export const calls = [
	'T minus 5',
	'T minus 4',
	'T minus 3',
	'T minus 2, engines lit',
	'T minus 1',
	'Lift-off',
	'Booster away',
	'Engine off, coasting',
	'In orbit, all calm'
];

const rnd = (n: number) => {
	const v = Math.sin(n * 91.7 + 3) * 43758.5453;
	return v - Math.floor(v);
};
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (a: number, b: number, v: number) => {
	const t = clamp((v - a) / (b - a));
	return t * t * (3 - 2 * t);
};
/** Reads both the hex colours written here and the mixed ones made below. */
const rgb = (color: string) =>
	color[0] === '#' ? [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)) : color.slice(4, -1).split(' ').map(Number);
const mix = (a: string, b: string, t: number) => {
	const [p, q] = [rgb(a), rgb(b)];
	return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t)).join(' ')})`;
};

/** How high the rocket is at a given moment, in rocket units. */
const climb = (t: number) => {
	const u = t - LIFT;
	return u <= 0 ? 0 : u < 4 ? 15 * u * u : 240 + 120 * (u - 4);
};

const stars = Array.from({ length: 150 }, (_, i) => ({
	x: rnd(i),
	y: rnd(i + 300),
	size: 1 + rnd(i + 600) * 1.8,
	depth: 0.4 + rnd(i + 900) * 0.6,
	gold: i % 7 === 0
}));
const clouds = Array.from({ length: 11 }, (_, i) => ({
	x: ((i * 0.37 + 0.12) % 1.1) - 0.05,
	up: 190 + i * 62,
	size: 0.7 + rnd(i + 40) * 0.7,
	depth: 0.8 + rnd(i + 70) * 0.5
}));
const lands = Array.from({ length: 64 }, (_, i) => ({
	turn: (i / 64) * TAU + rnd(i + 11) * 0.06,
	deep: 26 + rnd(i + 21) * 330,
	long: 50 + rnd(i + 31) * 120,
	tall: 10 + rnd(i + 41) * 24,
	kind: i % 3
}));

/**
 * One flight, from the pad to orbit. The whole picture follows from `time`, so
 * launching again is only a matter of turning the clock back.
 */
export class Launch extends Stage {
	oncall?: (call: string) => void;
	private area: Box = { x: 0, y: 0, w: 1, h: 1 };
	private held = false;
	private said = '';

	/** The part of the window that belongs to the rocket. The words have the rest. */
	setArea(area: Box) {
		this.area = area;
		if (this.w > 1) this.refresh();
	}
	hold(on: boolean) {
		this.held = on;
	}
	again() {
		this.time = 0;
	}

	protected override step(dt: number) {
		if (this.held) return;
		super.step(dt);
		const t = this.time;
		const call =
			calls[t < LIFT ? Math.floor(t) : t < BOOSTER ? 5 : t < UPPER ? 6 : t < ORBIT + 4 ? 7 : 8];
		if (call !== this.said) this.oncall?.((this.said = call));
	}

	private disc(x: number, y: number, r: number, color: string) {
		const { ctx } = this;
		ctx.fillStyle = color;
		ctx.beginPath();
		ctx.arc(x, y, Math.max(0, r), 0, TAU);
		ctx.fill();
	}
	private shape(points: number[], color: string) {
		const { ctx } = this;
		ctx.fillStyle = color;
		ctx.beginPath();
		for (let i = 0; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
		ctx.fill();
	}
	private box(x: number, y: number, w: number, h: number, color: string) {
		this.ctx.fillStyle = color;
		this.ctx.fillRect(x, y, w, h);
	}

	protected draw() {
		const { ctx, w, h, area: a } = this;
		// The still picture is the moment the rocket clears its pad.
		const t = this.still ? LIFT + 1.9 : this.time;
		const s = Math.min(a.h / 350, a.w / 190);
		const cx = a.x + a.w / 2;
		const ground = a.y + a.h * 0.9;
		const up = climb(t);
		const rise = 55 * (1 - Math.exp(-up / 55));
		const cam = (up - rise) * s;
		const night = smooth(LIFT + 2.5, LIFT + 8, t);
		const sky = mix('#171a44', '#070a1b', night);
		const beside = a.x > w * 0.3;

		this.box(0, 0, w, h, sky);
		this.sunset(cx, ground - 6 * s + cam * 0.4, Math.min(a.w * 0.52, a.h * 0.8), night, sky);
		this.starfield(t, cam, night);
		if (night > 0) this.moon(a.x + a.w * 0.84, a.y + a.h * (0.16 - (1 - night) * 0.6), 30 * Math.min(1.3, s), night);
		for (const c of clouds) {
			const y = ground - c.up * s + cam * c.depth;
			if (y < -80 || y > h + 80) continue;
			const x = c.x * w;
			// Pale clouds only where no words are.
			const pale = beside && x - 80 * s * c.size > a.x;
			this.cloud(x, y, c.size * s, mix(pale ? '#e9a27c' : '#3d2f5e', sky, night * 0.75));
		}
		if (cam < h * 1.2) this.pad(t, cx, ground, s, cam);
		const out = smooth(ORBIT, ORBIT + 4.5, t);
		const orbit = { x: cx, y: a.y + a.h * 0.42 };
		if (out > 0) this.planet(orbit, out, t, beside ? a.x + a.w * 0.04 : w * 0.1);
		this.craft(t, cx, ground - (12 + rise) * s, s, orbit, out);
		if (cam < h * 1.2 && t > LIFT - 2) this.smoke(t, cx, ground + cam, s);
		ctx.globalAlpha = 1;
	}

	/** Flat rings of colour around the setting sun. The bright ones stay inside the rocket's area. */
	private sunset(x: number, y: number, r: number, night: number, sky: string) {
		const rings: [number, string][] = [
			[2.5, '#1f1c4a'],
			[1.95, '#2c2050'],
			[1.45, '#4a2352'],
			[1, '#a83a3c'],
			[0.8, ORANGE],
			[0.58, '#f78f30'],
			[0.36, MUSTARD]
		];
		for (const [size, color] of rings) this.disc(x, y, r * size, mix(color, sky, night));
	}

	private starfield(t: number, cam: number, night: number) {
		const { ctx, w, h, area } = this;
		const beside = area.x > w * 0.3;
		const drift = Math.max(0, t - ORBIT) * 5;
		for (const s of stars) {
			const x = (((s.x * w - drift * s.depth) % w) + w) % w;
			const y = (s.y * h + cam * 0.16 * s.depth) % h;
			ctx.globalAlpha = Math.max(night, 0.7 * clamp(0.5 - y / h)) * (0.45 + 0.55 * s.depth);
			// Faint behind the words, where a star could pass for a full stop
			if (beside ? x < area.x : y < area.y) ctx.globalAlpha *= 0.3;
			if (ctx.globalAlpha < 0.03) continue;
			ctx.fillStyle = s.gold ? MUSTARD : CREAM;
			ctx.fillRect(x, y, s.size, s.size);
		}
		ctx.globalAlpha = 1;
	}

	private moon(x: number, y: number, r: number, shown: number) {
		const { ctx } = this;
		ctx.globalAlpha = shown;
		this.disc(x, y, r, '#e8dfc6');
		this.disc(x - r * 0.35, y - r * 0.2, r * 0.22, '#c9bd9c');
		this.disc(x + r * 0.3, y + r * 0.35, r * 0.28, '#c9bd9c');
		this.disc(x + r * 0.32, y - r * 0.45, r * 0.13, '#c9bd9c');
		ctx.globalAlpha = 1;
	}

	private cloud(x: number, y: number, k: number, color: string) {
		const { ctx } = this;
		ctx.fillStyle = color;
		ctx.beginPath();
		ctx.roundRect(x - 60 * k, y, 120 * k, 12 * k, 6 * k);
		ctx.roundRect(x - 34 * k, y - 11 * k, 78 * k, 12 * k, 6 * k);
		ctx.roundRect(x - 76 * k, y + 11 * k, 90 * k, 12 * k, 6 * k);
		ctx.fill();
	}

	private pad(t: number, cx: number, ground: number, s: number, cam: number) {
		const { ctx, w } = this;
		const far = ground - 5 * s + cam * 0.75;
		const R = Math.max(w * 1.5, 1500);
		// Far shore, with an assembly hall and a water tower on it
		this.disc(cx, far + R, R, '#2a1d4c');
		this.box(cx + 58 * s, far - 27 * s, 30 * s, 34 * s, '#2a1d4c');
		this.box(cx + 88 * s, far - 14 * s, 18 * s, 22 * s, '#2a1d4c');
		this.box(cx - 90 * s, far - 22 * s, 2 * s, 30 * s, '#2a1d4c');
		this.disc(cx - 89 * s, far - 26 * s, 6.5 * s, '#2a1d4c');
		const y = ground + cam;
		this.disc(cx, y + R, R, '#101435');

		ctx.save();
		ctx.translate(cx, y);
		ctx.scale(s, s);
		// The mount, with an opening for the flames
		this.shape([-44, 3, -34, -8, 34, -8, 44, 3], '#222a5c');
		this.shape([-14, 3, -9, -8, 9, -8, 14, 3], t > LIFT - 2 ? ORANGE : NAVY);
		// The gantry
		ctx.strokeStyle = '#141a40';
		ctx.lineWidth = 2.4;
		ctx.beginPath();
		for (let k = 0; k < 13; k++) {
			const b = -8 - k * 17;
			ctx.moveTo(-62, b);
			ctx.lineTo(-44, b - 17);
			ctx.moveTo(-44, b);
			ctx.lineTo(-62, b - 17);
			ctx.moveTo(-62, b - 17);
			ctx.lineTo(-44, b - 17);
		}
		ctx.stroke();
		this.box(-64, -232, 4, 233, '#141a40');
		this.box(-46, -232, 4, 233, '#141a40');
		this.shape([-68, -232, -24, -237, -24, -240, -56, -246, -68, -240], '#141a40');
		this.box(-55, -262, 1.6, 20, '#141a40');
		if (Math.sin(t * 5) > 0) this.disc(-54.2, -263, 2.4, ORANGE);
		// Arms let go just before lift-off
		const reach = 1 - smooth(LIFT - 1.1, LIFT - 0.1, t) * 0.72;
		for (const [arm, long] of [[-60, 24], [-118, 26], [-172, 30]]) {
			this.box(-44, arm, long * reach, 4.5, '#141a40');
			this.box(-44 + long * reach - 3, arm - 1.5, 3, 7.5, MUSTARD);
		}
		// The countdown clock
		this.box(58, -18, 2.5, 20, '#141a40');
		this.box(86, -18, 2.5, 20, '#141a40');
		this.box(49, -42, 48, 26, '#141a40');
		this.box(51, -40, 44, 22, NAVY);
		ctx.fillStyle = t < LIFT ? MUSTARD : ORANGE;
		ctx.font = '13px Michroma, sans-serif';
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.fillText(t < LIFT ? `0:0${Math.ceil(LIFT - t) || 1}` : 'GO', 73, -28.5);
		ctx.restore();
	}

	/** Rolls out sideways along the ground, then hangs in a column where the rocket went. */
	private smoke(t: number, cx: number, y: number, s: number) {
		const tones = [CREAM, '#f3cfa8', '#e9a27c'];
		for (let i = 0; i < 44; i++) {
			const age = t - (LIFT - 1.9 + i * 0.09);
			if (age <= 0) continue;
			const side = i % 2 ? 1 : -1;
			const spread = (1 - Math.exp(-age * 0.75)) * (26 + rnd(i) * 66);
			const r = (5 + rnd(i + 7) * 9) * Math.min(1, age * 2.5) * (1 + Math.min(age, 4) * 0.2);
			this.disc(cx + side * spread * s, y - (1 + rnd(i + 3) * 7 + age * 1.4) * s, r * s, tones[i % 3]);
		}
	}

	/** The exhaust left hanging in the air along the way up. */
	private trail(t: number, cx: number, base: number, s: number) {
		const now = climb(t);
		const thin = 1 - smooth(LIFT + 3.5, LIFT + 6, t);
		if (thin <= 0) return;
		const step = 0.05;
		const first = Math.floor(t / step);
		for (let k = 34; k >= 1; k--) {
			const born = (first - k) * step;
			if (born < LIFT) continue;
			const age = t - born;
			const then = climb(born);
			// Where the engine was then, seen from where the camera is now
			const drop = now - then + 24;
			const n = first - k;
			const r = (5 + age * 9) * thin * (1 - smooth(1.1, 1.7, age));
			this.disc(cx + (rnd(n) - 0.5) * (6 + age * 14) * s, base + drop * s, r * s, n % 3 ? CREAM : '#e9a27c');
		}
	}

	private flame(x: number, y: number, wide: number, long: number, t: number) {
		const { ctx } = this;
		const flick = this.still ? 0.9 : 0.85 + 0.15 * Math.sin(t * 47) * Math.sin(t * 31);
		for (const [k, color] of [[1, ORANGE], [0.68, MUSTARD], [0.36, CREAM]] as const) {
			const [a, b] = [wide * k, long * k * flick];
			ctx.fillStyle = color;
			ctx.beginPath();
			ctx.moveTo(x - a * 0.7, y);
			ctx.quadraticCurveTo(x - a * 1.25, y + b * 0.4, x, y + b);
			ctx.quadraticCurveTo(x + a * 1.25, y + b * 0.4, x + a * 0.7, y);
			ctx.fill();
		}
	}

	private craft(t: number, cx: number, base: number, s: number, orbit: { x: number; y: number }, out: number) {
		const { ctx, h } = this;
		if (t > LIFT) this.trail(t, cx, base, s);
		const shake = t > LIFT - 1.8 && t < BOOSTER && !this.still ? Math.sin(t * 70) * 0.5 * s : 0;
		const x = cx + shake;

		// Booster, attached or falling away
		const fell = Math.max(0, t - BOOSTER);
		const drop = 30 * fell * fell + 8 * fell;
		if (base + (drop - 120) * s < h) {
			ctx.save();
			ctx.translate(x + fell * 9 * s, base + drop * s);
			ctx.scale(s, s);
			ctx.translate(0, -52);
			ctx.rotate(fell * 0.22);
			ctx.translate(0, 52);
			if (t > LIFT - 2 && !fell) {
				// Short on the pad, where the trench swallows it, and longer as the rocket gets clear
				const long = Math.min(82, 16 + climb(t) * 1.6);
				this.flame(0, 7, Math.min(15, 8 + long / 6), long, t);
			}
			this.booster();
			ctx.restore();
		}
		// Second stage
		const gone = Math.max(0, t - UPPER);
		const back = 34 * gone * gone + 6 * gone;
		if (base + (back - 170) * s < h) {
			ctx.save();
			ctx.translate(x - gone * 7 * s, base + back * s);
			ctx.scale(s, s);
			ctx.translate(0, -132);
			ctx.rotate(-gone * 0.2);
			ctx.translate(0, 132);
			if (t > BOOSTER + 0.6 && !gone) this.flame(0, -100, 9, 48 * smooth(BOOSTER + 0.6, BOOSTER + 1.2, t), t);
			this.upper();
			ctx.restore();
		}
		// The capsule turns to follow its orbit
		const calm = Math.max(0, t - ORBIT - 4);
		const k = s * (1 + out * 0.75);
		ctx.save();
		ctx.translate(x + (orbit.x - x) * out, (base - 180 * s) * (1 - out) + (orbit.y + Math.sin(calm * 0.7) * 3) * out);
		ctx.rotate((Math.PI / 2) * out + Math.sin(calm * 0.45) * 0.03);
		ctx.scale(k, k);
		ctx.translate(0, 180);
		this.capsule(t);
		ctx.restore();
	}

	/** Rockets are drawn upright, standing on 0, with a darker right side. */
	private shade(x: number, y: number, w: number, h: number) {
		this.box(x, y, w, h, 'rgb(11 16 38 / 0.17)');
	}
	private booster() {
		const { ctx } = this;
		this.shape([-15, 0, -4, 0, -2, 8, -17, 8], '#4a4f73');
		this.shape([4, 0, 15, 0, 17, 8, 2, 8], '#4a4f73');
		this.shape([-20, -40, -20, 0, -36, 6, -36, -10], ORANGE);
		this.shape([20, -40, 20, 0, 36, 6, 36, -10], '#cf4c17');
		this.box(-20, -104, 40, 104, CREAM);
		this.box(-20, -104, 20, 13, NAVY);
		this.box(0, -91, 20, 13, NAVY);
		this.box(-20, -8, 40, 8, MUSTARD);
		this.shade(6, -104, 14, 104);
		this.shape([-3, -34, 3, -34, 3, 4, 0, 9, -3, 4], ORANGE);
		ctx.fillStyle = '#c8412f';
		ctx.font = '9px Michroma, sans-serif';
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		[...'JARO'].forEach((c, i) => ctx.fillText(c, 0, -71 + i * 10));
	}
	private upper() {
		this.shape([-7, -106, 7, -106, 10, -97, -10, -97], '#4a4f73');
		this.shape([-20, -104, 20, -104, 15, -114, -15, -114], MUSTARD);
		this.box(-15, -160, 30, 46, CREAM);
		this.box(-15, -130, 30, 5, ORANGE);
		this.box(-15, -122, 30, 2, ORANGE);
		this.shade(5, -160, 10, 46);
	}
	private capsule(t: number) {
		const { ctx } = this;
		const free = smooth(UPPER + 0.5, UPPER + 2, t);
		if (free > 0) {
			// Engine bell and a dish on its arm, tucked away until now
			this.shape([-4, -161, 4, -161, 8, -161 + 10 * free, -8, -161 + 10 * free], '#5a608a');
			ctx.strokeStyle = CREAM;
			ctx.lineWidth = 1.4;
			ctx.beginPath();
			ctx.moveTo(-14, -166);
			ctx.lineTo(-14 - 10 * free, -162);
			ctx.stroke();
			ctx.fillStyle = MUSTARD;
			ctx.beginPath();
			ctx.arc(-14 - 11 * free, -162, 5 * free, Math.PI / 2, -Math.PI / 2);
			ctx.fill();
		}
		this.box(-14, -182, 28, 22, TEAL);
		this.box(-14, -182, 28, 2.5, NAVY);
		this.box(-10, -174, 7, 9, '#2b8f88');
		this.box(0, -174, 7, 9, '#2b8f88');
		this.shade(5, -182, 9, 22);
		this.shape([-14, -182, 14, -182, 5, -203, -5, -203], CREAM);
		this.shape([5, -182, 14, -182, 5, -203, 2, -203], 'rgb(11 16 38 / 0.17)');
		this.disc(-1, -190, 3.4, NAVY);
		this.disc(-1, -190, 2.2, MUSTARD);
		this.box(-3.5, -206, 7, 3, ORANGE);
		// The escape tower goes once it isn't needed
		const flown = Math.max(0, t - UPPER);
		if (flown < 1.4) {
			const y = -206 - 90 * flown * flown;
			ctx.strokeStyle = ORANGE;
			ctx.lineWidth = 1.4;
			ctx.beginPath();
			ctx.moveTo(-4, y);
			ctx.lineTo(-1.5, y - 14);
			ctx.moveTo(4, y);
			ctx.lineTo(1.5, y - 14);
			ctx.moveTo(-3, y - 6);
			ctx.lineTo(2, y - 11);
			ctx.stroke();
			this.shape([-2.4, y - 13, 2.4, y - 13, 2.4, y - 24, 0, y - 30, -2.4, y - 24], ORANGE);
		}
	}

	private planet(orbit: { x: number; y: number }, out: number, t: number, dusk: number) {
		const { ctx, w, h, area } = this;
		const R = Math.max(w * 0.95, h * 0.9);
		const gap = area.h * 0.2;
		const x = orbit.x;
		const y = orbit.y + gap + R + (1 - out) * h * 0.8;
		this.disc(x, y, R + 26, 'rgb(63 184 175 / 0.16)');
		this.disc(x, y, R + 12, 'rgb(63 184 175 / 0.3)');
		ctx.save();
		ctx.beginPath();
		ctx.arc(x, y, R, 0, TAU);
		ctx.clip();
		this.box(0, 0, w, h, TEAL);
		const spin = t * 0.012;
		for (const l of lands) {
			// Angle from straight up, kept between half a turn either way
			const a = ((((l.turn - spin) % TAU) + TAU + Math.PI) % TAU) - Math.PI;
			if (Math.abs(a) > 1.1) continue;
			const r = R - l.deep;
			ctx.save();
			ctx.translate(x + Math.sin(a) * r, y - Math.cos(a) * r);
			ctx.rotate(a);
			ctx.fillStyle = l.kind === 0 ? MUSTARD : l.kind === 1 ? '#2b958d' : CREAM;
			ctx.beginPath();
			if (l.kind === 2) {
				ctx.roundRect(-l.long * 0.6, -5, l.long * 1.2, 10, 5);
				ctx.roundRect(-l.long * 0.2, 5, l.long * 1.1, 9, 4.5);
			} else {
				ctx.ellipse(0, 0, l.long, l.tall, 0.08, 0, TAU);
				ctx.ellipse(l.long * 0.7, l.tall * 0.7, l.long * 0.55, l.tall * 0.7, 0, 0, TAU);
			}
			ctx.fill();
			ctx.restore();
		}
		// The night side, which is also the side the words are on
		for (const [shift, dark] of [[46, 0.35], [0, 0.72]]) {
			ctx.fillStyle = `rgb(11 16 38 / ${dark})`;
			ctx.beginPath();
			ctx.moveTo(-10, 0);
			ctx.lineTo(dusk + shift, 0);
			ctx.quadraticCurveTo(dusk + shift + 10, h * 0.75, dusk + shift - 60, h + 10);
			ctx.lineTo(-10, h + 10);
			ctx.fill();
		}
		ctx.restore();
		// The orbit itself, drawn only on the rocket's side
		ctx.save();
		ctx.beginPath();
		ctx.rect(area.x, 0, w, h);
		ctx.clip();
		ctx.globalAlpha = out;
		ctx.strokeStyle = MUSTARD;
		ctx.lineWidth = 2;
		ctx.setLineDash([3, 11]);
		ctx.lineCap = 'round';
		ctx.beginPath();
		ctx.arc(x, y, R + gap, -Math.PI / 2 - 1, -Math.PI / 2 + 1);
		ctx.stroke();
		ctx.restore();
	}
}
