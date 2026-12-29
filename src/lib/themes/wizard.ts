import { shape } from './knight.ts';
import { Stage } from './stage.ts';

const TAU = Math.PI * 2;
const INK = '#120f26';
const GOLD = '#e0ab2f';
const ROBE = '#5661b0';
const SHADE = '#3d468c';
const BEARD = '#eef0f6';
const SKIN = '#e2b08a';

/** Where the staff ends, and where the spell hangs over the book. */
const STAFF = { x: -40, y: -150 };
const SPELL = { x: 66, y: -122 };

const pick = (n: number, salt = 0) => {
	const v = Math.sin(n * 91.7 + salt * 269.5) * 43758.5453;
	return v - Math.floor(v);
};

/** Letters nobody can read, as strokes on a small grid. */
const runes = [
	[0, 8, 0, 0, 5, 3],
	[0, 0, 0, 8, 5, 0, 5, 8],
	[0, 4, 3, 0, 6, 4, 3, 8, 0, 4],
	[0, 8, 3, 0, 6, 8],
	[0, 0, 5, 2, 0, 5, 5, 8],
	[3, 8, 3, 0, 0, 3, 3, 0, 6, 3]
];

export interface School {
	id: string;
	color: string;
}

/** An old wizard at a lectern. What he reads turns into a spell, and the knowledge gathers in his staff. */
export class Wizard extends Stage {
	private s = 1;
	private school: School = { id: 'agents', color: '#ffffff' };
	/** 0 to 1: how far the spell has come. */
	private cast = 1;

	protected override arrange() {
		this.s = Math.min(this.h / 204, this.w / 178);
	}

	read(school: School) {
		this.school = school;
		this.cast = this.still ? 1 : 0;
		if (this.w > 1) this.refresh();
	}

	protected override step(dt: number) {
		super.step(dt);
		this.cast = Math.min(1, this.cast + dt / 0.9);
	}

	private glow(x: number, y: number, r: number, strength: number, color = this.school.color) {
		const { ctx } = this;
		const light = ctx.createRadialGradient(x, y, 0, x, y, r);
		light.addColorStop(0, color);
		light.addColorStop(1, `${color}00`);
		ctx.save();
		ctx.globalAlpha = strength;
		ctx.fillStyle = light;
		ctx.fillRect(x - r, y - r, r * 2, r * 2);
		ctx.restore();
	}

	private room(reach: number, top: number) {
		const { ctx } = this;
		// Shelves, up to the ceiling and further
		for (let y = -14, row = 0; y > top - 40; y -= 42, row++) {
			ctx.fillStyle = '#23264f';
			ctx.fillRect(-reach, y, reach * 2, 4);
			for (let x = -reach, n = Math.floor(-reach / 7); x < reach; n++) {
				const wide = 4 + pick(n, row) * 5;
				const tall = 20 + pick(n, row + 9) * 13;
				if (pick(n, row + 30) > 0.14) {
					ctx.fillStyle = ['#2c3064', '#33305f', '#28375f', '#3a3360'][Math.floor(pick(n, row + 17) * 4)];
					ctx.fillRect(x, y - tall, wide - 0.8, tall);
				}
				x += wide;
			}
		}
		// The window, with the moon behind his hat
		const arch = (r: number) => {
			ctx.moveTo(-12 - r, -66);
			ctx.lineTo(-12 - r, -132);
			ctx.arc(-12, -132, r, Math.PI, 0);
			ctx.lineTo(-12 + r, -66);
			ctx.closePath();
		};
		shape(ctx, '#5b5a72', () => arch(47), 2);
		shape(ctx, '#0f1636', () => arch(40), 2);
		ctx.save();
		ctx.beginPath();
		arch(40);
		ctx.clip();
		ctx.fillStyle = '#ffffff';
		for (let i = 0; i < 26; i++) {
			ctx.globalAlpha = 0.45 + 0.45 * Math.sin(this.time * 1.7 + i * 2.1);
			ctx.fillRect(-52 + pick(i, 40) * 80, -172 + pick(i, 41) * 100, 1.3, 1.3);
		}
		ctx.globalAlpha = 1;
		this.glow(2, -138, 46, 0.5, '#fff1c4');
		shape(ctx, '#fff1c4', () => ctx.arc(2, -138, 19, 0, TAU), 0);
		ctx.restore();
		ctx.fillStyle = '#17183a';
		ctx.fillRect(-reach, -10, reach * 2, 40);
	}

	private lectern() {
		const { ctx, time, school } = this;
		shape(ctx, '#5e3718', () => ctx.rect(61, -54, 10, 50));
		shape(ctx, '#7a4a24', () => ctx.rect(48, -6, 36, 8));
		shape(ctx, '#7a4a24', () => {
			ctx.moveTo(40, -60);
			ctx.lineTo(92, -60);
			ctx.lineTo(86, -50);
			ctx.lineTo(46, -50);
			ctx.closePath();
		});
		shape(ctx, school.color, () => ctx.rect(37, -64, 58, 5));
		for (const side of [-1, 1]) {
			shape(ctx, '#f3e4bd', () => {
				ctx.moveTo(66, -64);
				ctx.quadraticCurveTo(66 + side * 12, -73, 66 + side * 27, -67);
				ctx.lineTo(66 + side * 27, -63);
				ctx.quadraticCurveTo(66 + side * 12, -68, 66, -60);
				ctx.closePath();
			}, 1.6);
		}
		// A page that turns now and then
		const turn = (time * 0.3) % 1;
		if (turn < 0.3 && !this.still) {
			const a = Math.PI * (turn / 0.3);
			shape(ctx, '#fff8e0', () => {
				ctx.moveTo(66, -64);
				ctx.quadraticCurveTo(66 + Math.cos(a) * 12, -70 - Math.sin(a) * 14, 66 + Math.cos(a) * 26, -66 - Math.sin(a) * 20);
				ctx.lineTo(66 + Math.cos(a) * 25, -64 - Math.sin(a) * 18);
				ctx.closePath();
			}, 1.2);
		}
	}

	private wizard() {
		const { ctx, time } = this;
		const sway = Math.sin(time * 1.6);
		// Staff, in the hand that is further away
		shape(ctx, '#7a4a24', () => ctx.rect(STAFF.x - 2.5, STAFF.y + 10, 5, -STAFF.y - 8), 1.8);
		for (const side of [-1, 1]) {
			ctx.beginPath();
			ctx.moveTo(STAFF.x, STAFF.y + 16);
			ctx.quadraticCurveTo(STAFF.x + side * 14, STAFF.y + 8, STAFF.x + side * 7, STAFF.y - 8);
			ctx.lineWidth = 6;
			ctx.strokeStyle = INK;
			ctx.stroke();
			ctx.lineWidth = 3;
			ctx.strokeStyle = '#8a5a2e';
			ctx.stroke();
		}
		shape(ctx, SHADE, () => {
			ctx.moveTo(-12, -92);
			ctx.quadraticCurveTo(-32, -88, -44, -72);
			ctx.lineTo(-36, -58);
			ctx.quadraticCurveTo(-22, -66, -8, -66);
			ctx.closePath();
		});
		shape(ctx, SKIN, () => ctx.arc(-40, -68, 5.5, 0, TAU), 1.8);

		// Robe
		shape(ctx, ROBE, () => {
			ctx.moveTo(-14, -96);
			ctx.quadraticCurveTo(0, -102, 14, -95);
			ctx.quadraticCurveTo(20, -50, 29 + sway, 0);
			ctx.quadraticCurveTo(0, 5, -33 + sway, 0);
			ctx.quadraticCurveTo(-20, -50, -14, -96);
		});
		shape(ctx, SHADE, () => {
			ctx.moveTo(-11, -44);
			ctx.quadraticCurveTo(-16, -20, -22 + sway, 0);
			ctx.lineTo(-10 + sway, 1);
			ctx.closePath();
		}, 0);
		for (const [x, y, r] of [[14, -30, 2.4], [2, -14, 1.8], [-14, -58, 2], [20, -9, 1.6], [-22, -9, 2]]) this.star(x + sway * 0.4, y, r);
		shape(ctx, GOLD, () => ctx.rect(-16, -52, 34, 4), 1.5);

		// Head and beard
		shape(ctx, SKIN, () => ctx.ellipse(6, -108, 12, 13, 0, 0, TAU));
		shape(ctx, BEARD, () => {
			ctx.moveTo(-6, -110);
			ctx.quadraticCurveTo(-13, -84, -4, -66);
			ctx.quadraticCurveTo(2, -54, 9 + sway * 2, -46);
			ctx.quadraticCurveTo(15, -62, 18, -78);
			ctx.quadraticCurveTo(22, -92, 18, -102);
			ctx.quadraticCurveTo(8, -97, 1, -101);
			ctx.quadraticCurveTo(-1, -108, -6, -110);
		});
		ctx.strokeStyle = '#b9c0d6';
		ctx.lineWidth = 1.3;
		ctx.beginPath();
		ctx.moveTo(1, -90);
		ctx.quadraticCurveTo(-1, -74, 6 + sway, -60);
		ctx.moveTo(11, -90);
		ctx.quadraticCurveTo(13, -76, 9 + sway, -62);
		ctx.stroke();
		shape(ctx, SKIN, () => ctx.ellipse(17, -105, 6.5, 4.2, 0.25, 0, TAU), 1.8);
		shape(ctx, BEARD, () => {
			ctx.moveTo(14, -102);
			ctx.quadraticCurveTo(4, -99, -1, -93);
			ctx.quadraticCurveTo(8, -91, 15, -97);
			ctx.quadraticCurveTo(20, -92, 26, -95);
			ctx.quadraticCurveTo(22, -102, 14, -102);
		}, 1.6);
		// He looks at the book.
		if (time % 4.3 < 4.15) shape(ctx, INK, () => ctx.arc(12, -110, 1.6, 0, TAU), 0);
		shape(ctx, BEARD, () => ctx.ellipse(11, -114.5, 5.5, 2, 0.2, 0, TAU), 1.2);

		// A hat that has been sat on more than once
		const tip = sway * 1.5;
		ctx.save();
		ctx.translate(0, -5);
		shape(ctx, ROBE, () => {
			ctx.moveTo(-10, -118);
			ctx.quadraticCurveTo(-8, -144, -13, -158);
			ctx.quadraticCurveTo(-20, -168, -32 + tip, -160 + tip);
			ctx.quadraticCurveTo(-20, -180, -5, -170);
			ctx.quadraticCurveTo(10, -156, 19, -120);
			ctx.closePath();
		});
		shape(ctx, GOLD, () => {
			ctx.moveTo(-10, -121);
			ctx.quadraticCurveTo(5, -115, 19, -122);
			ctx.lineTo(17, -129);
			ctx.quadraticCurveTo(4, -123, -9.5, -128);
			ctx.closePath();
		}, 1.6);
		shape(ctx, SHADE, () => ctx.ellipse(5, -118, 29, 5.5, 0.08, 0, TAU));
		this.star(3, -145, 3);
		ctx.restore();

		// The near arm conducts the spell.
		const lift = Math.sin(time * 2.1) * 4;
		shape(ctx, ROBE, () => {
			ctx.moveTo(2, -90);
			ctx.quadraticCurveTo(22, -88, 40, -88 + lift);
			ctx.lineTo(43, -70 + lift);
			ctx.quadraticCurveTo(24, -62, 4, -68);
			ctx.closePath();
		});
		shape(ctx, SKIN, () => {
			ctx.ellipse(46, -81 + lift, 6.5, 5, -0.4, 0, TAU);
		}, 1.8);
		ctx.strokeStyle = INK;
		ctx.lineWidth = 5;
		ctx.beginPath();
		ctx.moveTo(49, -84 + lift);
		ctx.lineTo(55, -91 + lift);
		ctx.stroke();
		ctx.strokeStyle = SKIN;
		ctx.lineWidth = 2.6;
		ctx.stroke();
	}

	private star(x: number, y: number, r: number) {
		shape(this.ctx, '#ffe08a', () => {
			for (let i = 0; i < 10; i++) {
				const a = (i / 10) * TAU - Math.PI / 2;
				const d = i % 2 ? r * 0.8 : r * 2;
				this.ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
			}
			this.ctx.closePath();
		}, 0);
	}

	/** What is read here gathers there. */
	private knowledge() {
		const { ctx, time, cast, school } = this;
		ctx.save();
		ctx.lineWidth = 1.7;
		ctx.lineCap = ctx.lineJoin = 'round';
		for (let i = 0; i < 16; i++) {
			const t = (time * 0.16 + i / 16) % 1;
			if (t > cast) continue;
			const u = 1 - t;
			const x = u * u * SPELL.x + 2 * u * t * 14 + t * t * STAFF.x;
			const y = u * u * SPELL.y + 2 * u * t * -214 + t * t * (STAFF.y - 4) + Math.sin(time * 3 + i) * 3;
			const k = 1.05 - t * 0.5;
			ctx.save();
			ctx.translate(x, y);
			ctx.rotate(Math.sin(time * 1.3 + i * 2) * 0.35);
			ctx.scale(k, k);
			ctx.globalAlpha = Math.min(1, t * 8, u * 8);
			ctx.strokeStyle = i % 3 ? school.color : '#fff6d2';
			ctx.beginPath();
			const rune = runes[i % runes.length];
			for (let p = 0; p < rune.length; p += 2) ctx.lineTo(rune[p] - 3, rune[p + 1] - 4);
			ctx.stroke();
			ctx.restore();
		}
		ctx.restore();
		const pulse = 0.75 + Math.sin(time * 3) * 0.15;
		this.glow(STAFF.x, STAFF.y - 4, 34, pulse);
		shape(ctx, '#ffffff', () => {
			for (const [dx, dy] of [[0, -10], [5, -2], [0, 7], [-5, -2]]) ctx.lineTo(STAFF.x + dx, STAFF.y - 2 + dy);
			ctx.closePath();
		}, 1.6);
	}

	private spell() {
		const { ctx, time, cast, school } = this;
		const grown = 1 - (1 - cast) ** 3;
		// Light from the pages
		const rays = ctx.createLinearGradient(0, -66, 0, -150);
		rays.addColorStop(0, `${school.color}cc`);
		rays.addColorStop(1, `${school.color}00`);
		ctx.fillStyle = rays;
		ctx.beginPath();
		ctx.moveTo(44, -67);
		ctx.lineTo(88, -67);
		ctx.lineTo(104, -150);
		ctx.lineTo(28, -150);
		ctx.fill();
		this.glow(SPELL.x, SPELL.y, 48, 0.55 * grown);
		ctx.save();
		ctx.translate(SPELL.x, SPELL.y + Math.sin(time * 1.8) * 2.5);
		ctx.scale(grown, grown);
		ctx.lineJoin = ctx.lineCap = 'round';
		this.shapes[school.id]?.();
		ctx.restore();
		if (cast < 1) {
			ctx.fillStyle = '#fff6d2';
			ctx.globalAlpha = 1 - cast;
			for (let i = 0; i < 18; i++) {
				const a = (i / 18) * TAU;
				const d = 14 + grown * (24 + pick(i, 3) * 20);
				ctx.fillRect(SPELL.x + Math.cos(a) * d, SPELL.y + Math.sin(a) * d, 2.4, 2.4);
			}
			ctx.globalAlpha = 1;
		}
	}

	/** One spell for each school. */
	private shapes: Record<string, () => void> = {
		/** A spirit that stays inside its circle */
		agents: () => {
			const { ctx, time, school } = this;
			for (const [r, dir] of [[28, 1], [23, -1]]) {
				ctx.strokeStyle = r > 25 ? '#fff6d2' : school.color;
				ctx.lineWidth = 2;
				ctx.setLineDash([9, 5]);
				ctx.lineDashOffset = time * 14 * dir;
				ctx.beginPath();
				ctx.arc(0, 0, r, 0, TAU);
				ctx.stroke();
			}
			ctx.setLineDash([]);
			const x = Math.sin(time * 1.4) * 4;
			shape(ctx, '#f4fbff', () => {
				ctx.moveTo(x - 11, 13);
				ctx.quadraticCurveTo(x - 13, -16, x, -16);
				ctx.quadraticCurveTo(x + 13, -16, x + 11, 13);
				for (let i = 0; i < 3; i++) {
					const at = x + 11 - i * 7.3;
					ctx.quadraticCurveTo(at - 1.8, 9 + Math.sin(time * 5 + i) * 2, at - 3.6, 9);
					ctx.quadraticCurveTo(at - 5.4, 9, at - 7.3, 13);
				}
				ctx.closePath();
			}, 1.8);
			for (const side of [-4, 4]) shape(ctx, INK, () => ctx.ellipse(x + side, -4, 1.7, 2.5, 0, 0, TAU), 0);
		},
		/** Stones that turn to gold, one at a time */
		backend: () => {
			const { ctx, time } = this;
			const done = this.still ? 3 : Math.floor(time * 0.9) % 7;
			[[-12, 11], [1, 11], [14, 11], [-5.5, -2], [7.5, -2], [1, -15]].forEach(([x, y], i) => {
				shape(ctx, i < done ? '#f0c040' : '#8b8894', () => ctx.rect(x - 6, y - 6, 12, 12), 1.8);
				if (i < done) shape(ctx, '#fff3b8', () => ctx.rect(x - 4, y - 4, 4, 2), 0);
			});
		},
		/** A crystal ball with everything flowing into it */
		data: () => {
			const { ctx, time, school } = this;
			shape(ctx, '#dfeeff', () => ctx.arc(0, 0, 18, 0, TAU), 2);
			ctx.save();
			ctx.beginPath();
			ctx.arc(0, 0, 17, 0, TAU);
			ctx.clip();
			for (let i = 0; i < 3; i++) {
				ctx.fillStyle = i === 1 ? '#ffffff' : school.color;
				ctx.globalAlpha = 0.75;
				ctx.beginPath();
				ctx.moveTo(-20, 20);
				for (let x = -20; x <= 20; x += 4) ctx.lineTo(x, i * 6 - 3 + Math.sin(x * 0.2 + time * (2 + i * 0.6) + i) * 3.5);
				ctx.lineTo(20, 20);
				ctx.fill();
			}
			ctx.restore();
			shape(ctx, '#ffffff', () => ctx.ellipse(-7, -8, 4, 2.4, -0.7, 0, TAU), 0);
			ctx.strokeStyle = school.color;
			ctx.lineWidth = 3;
			ctx.lineDashOffset = -time * 20;
			ctx.setLineDash([5, 6]);
			for (const [x, y] of [[-34, -20], [34, -20], [-36, 12], [36, 12]]) {
				ctx.beginPath();
				ctx.moveTo(x, y);
				ctx.quadraticCurveTo(x * 0.7, y * 0.4, x * 0.55, y * 0.3);
				ctx.stroke();
			}
			ctx.setLineDash([]);
		},
		/** A window into somewhere else */
		frontend: () => {
			const { ctx, time } = this;
			shape(ctx, GOLD, () => ctx.rect(-27, -21, 54, 42));
			ctx.save();
			ctx.beginPath();
			ctx.rect(-23, -17, 46, 34);
			ctx.clip();
			ctx.fillStyle = '#8fd3f0';
			ctx.fillRect(-23, -17, 46, 34);
			shape(ctx, '#fff1c4', () => ctx.arc(9, -6, 6, 0, TAU), 0);
			shape(ctx, '#5f8a5a', () => ctx.ellipse(-10, 20, 24, 14, 0, 0, TAU), 0);
			shape(ctx, '#3b6a43', () => ctx.ellipse(16, 21, 20, 11, 0, 0, TAU), 0);
			const x = ((time * 26) % 90) - 45;
			ctx.fillStyle = 'rgb(255 255 255 / 0.45)';
			ctx.beginPath();
			ctx.moveTo(x, -17);
			ctx.lineTo(x + 9, -17);
			ctx.lineTo(x - 7, 17);
			ctx.lineTo(x - 16, 17);
			ctx.fill();
			ctx.restore();
			shape(ctx, 'transparent', () => ctx.rect(-23, -17, 46, 34), 1.6);
		},
		/** A small keep under a ward */
		platform: () => {
			const { ctx, time, school } = this;
			shape(ctx, '#b9b5c0', () => {
				for (const [x, y] of [[-14, 18], [-14, -8], [-8, -8], [-8, -3], [-3, -3], [-3, -8], [3, -8], [3, -3], [8, -3], [8, -8], [14, -8], [14, 18]]) ctx.lineTo(x, y);
				ctx.closePath();
			}, 1.8);
			shape(ctx, INK, () => {
				ctx.moveTo(-4, 18);
				ctx.lineTo(-4, 9);
				ctx.arc(0, 9, 4, Math.PI, 0);
				ctx.lineTo(4, 18);
			}, 0);
			ctx.globalAlpha = 0.35 + Math.sin(time * 2.4) * 0.12;
			shape(ctx, school.color, () => ctx.arc(0, 18, 34, Math.PI, 0), 0);
			ctx.globalAlpha = 1;
			ctx.strokeStyle = '#fff6d2';
			ctx.lineWidth = 2.4;
			ctx.beginPath();
			ctx.arc(0, 18, 34, Math.PI, 0);
			ctx.closePath();
			ctx.stroke();
			// Arrows find out about it.
			const t = this.still ? 0.4 : (time * 0.7) % 1;
			ctx.globalAlpha = t < 0.5 ? 1 : 2 - t * 2;
			const d = t < 0.5 ? 62 - t * 54 : 35 + (t - 0.5) * 30;
			const a = -Math.PI * (0.25 + 0.5 * pick(Math.floor(time * 0.7), 8));
			ctx.strokeStyle = '#ffffff';
			ctx.beginPath();
			ctx.moveTo(Math.cos(a) * d, 18 + Math.sin(a) * d);
			ctx.lineTo(Math.cos(a) * (d + 11), 18 + Math.sin(a) * (d + 11));
			ctx.stroke();
			ctx.globalAlpha = 1;
		}
	};

	protected draw() {
		const { ctx, w, h, s } = this;
		ctx.save();
		ctx.translate(w / 2 - 24 * s, h - 10 * s);
		ctx.scale(s, s);
		ctx.lineJoin = ctx.lineCap = 'round';
		this.room(w / s, -h / s);
		this.lectern();
		this.spell();
		this.wizard();
		this.knowledge();
		ctx.restore();
	}
}
