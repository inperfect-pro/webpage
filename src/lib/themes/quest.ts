import { drawKnight, fullArmour, type Pose } from './knight.ts';
import { monsters, type MonsterKind } from './monsters.ts';

type Ctx = CanvasRenderingContext2D;

/** Rolling hills: a few sine waves that repeat smoothly for ever. */
const ridge = (x: number, seed: number) =>
	Math.sin(x * 0.0031 + seed) * 0.5 + Math.sin(x * 0.0083 + seed * 2.3) * 0.3 + Math.sin(x * 0.019 + seed * 4.1) * 0.12;

/** A repeatable random number for scenery number n. */
const pick = (n: number, salt = 0) => {
	const v = Math.sin(n * 127.1 + salt * 311.7) * 43758.5453;
	return v - Math.floor(v);
};

interface Foe {
	kind: MonsterKind;
	/** Distance from the paladin, in the units he is drawn in. */
	gap: number;
	hp: number;
	attack: number;
	hurt: number;
	dying: number;
	nextBlow: number;
}

/** The paladin walks right for ever, and something is always in the way. */
export class Quest {
	slain = 0;
	onslain: (total: number, name: string) => void = () => {};
	private ctx: Ctx;
	private w = 1;
	private h = 1;
	private unit = 1;
	private travel = 0;
	private time = 0;
	private stride = 0;
	private walking = 1;
	private swing = 0;
	private struck = false;
	private guard = 0;
	private rest = 0;
	/** 0 to 1 through a smite, and where the light comes down. */
	private light = 0;
	private lightX = 0;
	/** Seconds of ward left. */
	private ward = 0;
	private blows = 0;
	private foe: Foe;
	private count = 0;
	private bits: { x: number; y: number; vx: number; vy: number; age: number; life: number; size: number; color: string }[] = [];
	private words: { text: string; x: number; y: number; age: number }[] = [];
	private frame = 0;
	private last = 0;
	private visible = true;
	paused = false;

	constructor(
		private canvas: HTMLCanvasElement,
		private still: boolean
	) {
		this.ctx = canvas.getContext('2d')!;
		this.foe = this.spawn(260);
	}

	resize(w: number, h: number) {
		const dpr = Math.min(2, devicePixelRatio || 1);
		this.canvas.width = Math.round(w * dpr);
		this.canvas.height = Math.round(h * dpr);
		this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		this.w = w;
		this.h = h;
		// Sized to the scene: tall enough to read, small enough to leave room for a fight.
		this.unit = Math.min(1.6, Math.max(0.85, w / 780));
		if (this.still) {
			Object.assign(this.foe, { gap: 108, attack: 0.4 });
			this.walking = 0;
			this.swing = 0.42;
			this.guard = 0.6;
			this.light = 0.4;
			this.lightX = 108;
		}
		this.draw();
	}

	start() {
		if (this.frame || this.still || this.paused || !this.visible) return;
		this.last = performance.now();
		const tick = (now: number) => {
			this.frame = requestAnimationFrame(tick);
			this.step(Math.min(0.04, (now - this.last) / 1000));
			this.last = now;
			this.draw();
		};
		this.frame = requestAnimationFrame(tick);
	}

	stop() {
		cancelAnimationFrame(this.frame);
		this.frame = 0;
	}

	setVisible(visible: boolean) {
		this.visible = visible;
		if (visible) this.start();
		else this.stop();
	}

	setPaused(paused: boolean) {
		this.paused = paused;
		if (paused) this.stop();
		else this.start();
	}

	/** The visitor can lend a hand. */
	strike() {
		if (this.swing === 0) {
			this.swing = 0.001;
			this.struck = false;
		}
	}

	/** Light from above. With nobody in sight to punish, it blesses the paladin instead. */
	smite() {
		if (this.light > 0) return;
		this.light = 0.001;
		this.lightX = this.foeInSight ? this.foe.gap : 0;
	}

	/** A dome of light that turns blows back for a while. */
	raiseWard() {
		this.ward = 6;
	}

	private get foeInSight() {
		return this.foe.dying === 0 && this.foe.gap * this.unit < this.w * 0.62;
	}

	private spawn(gap: number): Foe {
		// Bad Quality is every other fight. The rest are its relatives.
		const n = this.count++;
		const kind = n % 2 === 0 ? monsters[0] : monsters[1 + (((n - 1) / 2) % (monsters.length - 1))];
		return { kind, gap, hp: kind.hp, attack: 0, hurt: 0, dying: 0, nextBlow: 0.9 };
	}

	private get reach() {
		return this.foe.kind.size * 0.34 + 62;
	}

	private step(dt: number) {
		this.time += dt;
		const { foe } = this;
		const fighting = foe.dying === 0 && foe.gap <= this.reach;
		const walk = fighting || foe.dying > 0 ? 0 : 1;
		this.walking += (walk - this.walking) * (1 - Math.exp(-9 * dt));
		const pace = 62 * this.walking * dt;
		this.travel += pace;
		this.stride += dt * 6.4 * this.walking;
		foe.gap = Math.max(this.reach, foe.gap - pace - (walk ? 26 * dt : 0));
		foe.hurt = Math.max(0, foe.hurt - dt * 5);

		if (this.swing > 0) {
			this.swing += dt / 0.62;
			if (!this.struck && this.swing > 0.5) {
				this.struck = true;
				if (fighting) this.hit(1);
			}
			if (this.swing >= 1) {
				this.swing = 0;
				this.rest = 0.45;
			}
		} else if (fighting) {
			this.rest -= dt;
			if (this.rest <= 0 && foe.attack === 0) {
				// Every fourth blow is a prayer.
				if (++this.blows % 4 === 3) {
					this.smite();
					this.rest = 1.1;
				} else this.strike();
			}
		}

		if (fighting) {
			if (foe.attack > 0) {
				const before = foe.attack;
				foe.attack += dt / 0.55;
				if (before < 0.5 && foe.attack >= 0.5) this.block();
				if (foe.attack >= 1) {
					foe.attack = 0;
					foe.nextBlow = 1.5 + Math.random();
				}
			} else if ((foe.nextBlow -= dt) <= 0 && this.swing === 0) foe.attack = 0.001;
		}
		if (this.light > 0) {
			const before = this.light;
			this.light += dt / 1.3;
			if (this.lightX && foe.dying === 0) this.lightX = foe.gap;
			if (before < 0.3 && this.light >= 0.3) {
				if (this.lightX && foe.dying === 0) {
					this.hit(2);
					if (foe.hp > 0) this.words.push({ text: 'Smitten', x: foe.gap, y: -foe.kind.size * 0.2, age: 0 });
				} else if (!this.lightX) this.words.push({ text: 'Blessed', x: 0, y: -150, age: 0 });
			}
			if (this.light >= 1) this.light = 0;
		}
		this.ward = Math.max(0, this.ward - dt);
		this.guard += ((foe.attack > 0 ? 1 : 0) - this.guard) * (1 - Math.exp(-14 * dt));

		if (foe.dying > 0) {
			foe.dying += dt / 0.7;
			if (foe.dying >= 1) this.foe = this.spawn(Math.max(300, (this.w / this.unit) * 0.8));
		}
		for (const b of this.bits) {
			b.age += dt;
			b.vy += 420 * dt;
			b.x += b.vx * dt;
			b.y += b.vy * dt;
		}
		this.bits = this.bits.filter((b) => b.age < b.life);
		for (const w of this.words) w.age += dt;
		this.words = this.words.filter((w) => w.age < 1.1);
	}

	private scatter(x: number, y: number, colors: string[], count: number, force: number) {
		for (let i = 0; i < count; i++) {
			const a = Math.random() * Math.PI * 2;
			const v = force * (0.4 + Math.random() * 0.8);
			this.bits.push({
				x,
				y,
				vx: Math.cos(a) * v,
				vy: Math.sin(a) * v - force * 0.6,
				age: 0,
				life: 0.4 + Math.random() * 0.5,
				size: 2 + Math.random() * 3.5,
				color: colors[i % colors.length]
			});
		}
	}

	private hit(force: number) {
		const { foe } = this;
		foe.hp = Math.max(0, foe.hp - force);
		foe.hurt = 1;
		this.scatter(foe.gap - 12, -foe.kind.size * 0.55, ['#fff3c9', '#e0ab2f', '#ffffff'], 14, 170);
		if (foe.hp > 0) return;
		foe.dying = 0.001;
		foe.attack = 0;
		this.slain++;
		this.words.push({ text: `${foe.kind.name} slain`, x: foe.gap, y: -foe.kind.size - 14, age: 0 });
		this.scatter(foe.gap, -foe.kind.size * 0.4, ['#e0ab2f', '#ffe08a', '#6d6a72'], 40, 240);
		this.onslain(this.slain, foe.kind.name);
	}

	private block() {
		if (this.ward > 0) {
			this.scatter(60, -66, ['#ffffff', '#ffe08a'], 16, 190);
			this.words.push({ text: 'Turned back', x: 6, y: -152, age: 0 });
			this.hit(1);
			return;
		}
		this.scatter(34, -62, ['#ffffff', '#b9c0cc'], 10, 150);
		this.words.push({ text: 'Blocked', x: 6, y: -136, age: 0 });
	}

	// ---- drawing ----

	private draw() {
		const { ctx, w, h, unit } = this;
		const ground = h - 58 * Math.min(1.3, unit);
		const sky = ctx.createLinearGradient(0, 0, 0, ground);
		sky.addColorStop(0, '#234a6b');
		sky.addColorStop(0.45, '#5b93a0');
		sky.addColorStop(0.82, '#f4c873');
		sky.addColorStop(1, '#f7dc9c');
		ctx.fillStyle = sky;
		ctx.fillRect(0, 0, w, h);

		const s = Math.min(1.5, Math.max(0.8, w / 1000));
		ctx.fillStyle = '#fff1c4';
		ctx.beginPath();
		ctx.arc(w * 0.74, ground - 190 * s, 46 * s, 0, 7);
		ctx.fill();
		this.clouds(s);
		this.hills(ground - 150 * s, 90 * s, 0.05, 1.7, '#8fa9a5', 2.2);
		this.castle(w * 0.86 - ((this.travel * 0.09) % (w * 1.6)), ground - 96 * s, s);
		this.hills(ground - 78 * s, 46 * s, 0.16, 4.2, '#5f8a5a', 1);
		this.trees(ground - 30 * s, 0.42, 120, 0.8 * s, '#3b6a43', '#2c5236');
		this.hills(ground - 26 * s, 16 * s, 0.42, 7.9, '#4a7d3f', 1);

		// The road
		ctx.fillStyle = '#3f6e35';
		ctx.fillRect(0, ground - 8, w, h - ground + 8);
		ctx.fillStyle = '#c9a566';
		ctx.fillRect(0, ground, w, h - ground);
		ctx.fillStyle = '#b08b4e';
		const roll = this.travel * unit;
		for (let n = Math.floor(roll / 46) - 1; n < (roll + w) / 46 + 1; n++) {
			const x = n * 46 - roll + pick(n) * 30;
			const y = ground + 12 + pick(n, 1) * Math.max(4, h - ground - 24);
			ctx.beginPath();
			ctx.ellipse(x, y, 5 + pick(n, 2) * 9, 2.5 + pick(n, 3) * 2, 0, 0, 7);
			ctx.fill();
		}
		this.signpost(roll, ground);

		ctx.save();
		ctx.translate(Math.min(w * 0.3, w / 2 - 60 * unit), ground + 16 * Math.min(1.2, unit));
		ctx.scale(unit, unit);
		this.fight();
		ctx.restore();
	}

	private clouds(s: number) {
		const { ctx, w, h } = this;
		ctx.fillStyle = 'rgb(255 255 255 / 0.28)';
		const span = w + 400;
		for (let i = 0; i < 6; i++) {
			const x = ((((pick(i, 5) * span - this.travel * (0.06 + pick(i, 6) * 0.06) - this.time * 4) % span) + span) % span) - 200;
			const y = h * (0.05 + pick(i, 7) * 0.4);
			for (const [dx, dy, r] of [[0, 0, 26], [28, -10, 32], [62, -2, 26], [92, 4, 17]]) {
				ctx.beginPath();
				ctx.ellipse(x + dx * s, y + dy * s, r * s * 1.2, r * s * 0.6, 0, 0, 7);
				ctx.fill();
			}
		}
	}

	private hills(base: number, height: number, depth: number, seed: number, color: string, rough: number) {
		const { ctx, w, h } = this;
		ctx.fillStyle = color;
		ctx.beginPath();
		ctx.moveTo(0, h);
		for (let x = 0; x <= w + 12; x += 12)
			ctx.lineTo(x, base - ridge((x + this.travel * depth * this.unit) * rough, seed) * height);
		ctx.lineTo(w, h);
		ctx.fill();
	}

	private castle(x: number, y: number, s: number) {
		const { ctx } = this;
		ctx.save();
		ctx.translate(x < -160 * s ? x + this.w * 1.6 : x, y);
		ctx.scale(s, s);
		const tower = (tx: number, tw: number, th: number, roof: string) => {
			ctx.fillStyle = '#5a5f6e';
			ctx.fillRect(tx, -th, tw, th + 60);
			ctx.fillStyle = '#6d7384';
			ctx.fillRect(tx, -th, tw * 0.35, th + 60);
			ctx.fillStyle = roof;
			ctx.beginPath();
			ctx.moveTo(tx - 5, -th);
			ctx.lineTo(tx + tw / 2, -th - tw * 1.3);
			ctx.lineTo(tx + tw + 5, -th);
			ctx.fill();
			ctx.fillStyle = '#ffd97a';
			ctx.fillRect(tx + tw / 2 - 2, -th + 14, 5, 10);
		};
		ctx.fillStyle = '#4d5260';
		ctx.fillRect(-60, -52, 130, 112);
		for (let i = 0; i < 9; i++) ctx.fillRect(-60 + i * 15, -60, 9, 10);
		tower(-78, 30, 84, '#8f1d22');
		tower(-12, 34, 122, '#1f4e8c');
		tower(56, 28, 76, '#8f1d22');
		const wave = Math.sin(this.time * 4) * 3;
		ctx.strokeStyle = '#1d1420';
		ctx.lineWidth = 2;
		ctx.beginPath();
		ctx.moveTo(5, -164);
		ctx.lineTo(5, -192);
		ctx.stroke();
		ctx.fillStyle = '#e0ab2f';
		ctx.beginPath();
		ctx.moveTo(5, -192);
		ctx.quadraticCurveTo(18, -196 + wave, 32, -186 + wave);
		ctx.quadraticCurveTo(18, -182 + wave, 5, -178);
		ctx.fill();
		ctx.restore();
	}

	private trees(base: number, depth: number, spacing: number, s: number, light: string, dark: string) {
		const { ctx, w } = this;
		const shift = this.travel * depth * this.unit;
		for (let n = Math.floor(shift / spacing) - 1; n < (shift + w) / spacing + 2; n++) {
			if (pick(n, 9) < 0.25) continue;
			const x = n * spacing - shift + pick(n, 10) * spacing * 0.6;
			const k = s * (0.7 + pick(n, 11) * 0.7);
			ctx.save();
			ctx.translate(x, base + 14);
			ctx.scale(k, k);
			ctx.fillStyle = '#4c2b12';
			ctx.fillRect(-4, -16, 8, 20);
			for (const [y, half] of [[-10, 30], [-34, 24], [-56, 17]]) {
				ctx.fillStyle = dark;
				ctx.beginPath();
				ctx.moveTo(-half, y);
				ctx.lineTo(0, y - 42);
				ctx.lineTo(half, y);
				ctx.fill();
				ctx.fillStyle = light;
				ctx.beginPath();
				ctx.moveTo(-half, y);
				ctx.lineTo(0, y - 42);
				ctx.lineTo(-half * 0.1, y);
				ctx.fill();
			}
			ctx.restore();
		}
	}

	private signpost(roll: number, ground: number) {
		const { ctx, w, unit } = this;
		const every = Math.max(900, w * 1.4);
		const x = w * 0.62 - (roll % every) + (roll % every > w * 0.8 ? every : 0);
		ctx.save();
		ctx.translate(x, ground + 4);
		ctx.scale(unit, unit);
		ctx.fillStyle = '#5e3718';
		ctx.fillRect(-4, -74, 8, 78);
		ctx.fillStyle = '#8a5a2e';
		ctx.beginPath();
		ctx.moveTo(-50, -72);
		ctx.lineTo(40, -72);
		ctx.lineTo(54, -59);
		ctx.lineTo(40, -46);
		ctx.lineTo(-50, -46);
		ctx.fill();
		ctx.fillStyle = '#fff1c4';
		ctx.font = '600 17px Grenze, serif';
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.fillText('Production', -2, -59);
		ctx.restore();
	}

	/** How strongly the light shines right now. */
	private get shine() {
		return this.light ? Math.sin(Math.min(1, this.light * 1.25) * Math.PI) ** 0.6 : 0;
	}

	private beam() {
		const { ctx, h, unit, time, lightX: x } = this;
		const { shine } = this;
		const top = -h / unit;
		const half = (this.lightX ? 40 : 30) * shine;
		ctx.save();
		for (const [wide, strong] of [[1.5, 0.2], [1, 0.3], [0.45, 0.35]]) {
			const fade = ctx.createLinearGradient(0, top, 0, 4);
			fade.addColorStop(0, 'rgb(255 214 110 / 0)');
			fade.addColorStop(0.45, `rgb(255 222 130 / ${strong * shine})`);
			fade.addColorStop(1, `rgb(255 244 205 / ${strong * shine})`);
			ctx.fillStyle = fade;
			ctx.beginPath();
			ctx.moveTo(x - half * wide * 0.55, top);
			ctx.lineTo(x + half * wide * 0.55, top);
			ctx.lineTo(x + half * wide, 4);
			ctx.lineTo(x - half * wide, 4);
			ctx.fill();
		}
		ctx.restore();
		// Sparks go up in it, and a ring spreads on the ground.
		ctx.fillStyle = '#fff6d2';
		ctx.globalAlpha = shine;
		for (let i = 0; i < 14; i++) {
			const t = (time * 0.8 + pick(i, 21)) % 1;
			ctx.fillRect(x + (pick(i, 22) - 0.5) * half * 1.7, -t * 190, 2.5, 7);
		}
		ctx.strokeStyle = '#ffe08a';
		ctx.lineWidth = 3;
		for (const k of [1, 1.5]) {
			ctx.beginPath();
			ctx.ellipse(x, 3, (24 + this.light * 48) * k, (5 + this.light * 8) * k, 0, 0, 7);
			ctx.stroke();
		}
		ctx.globalAlpha = 1;
	}

	private dome() {
		const { ctx, ward, time } = this;
		ctx.save();
		ctx.globalAlpha = Math.min(1, ward * 1.5, (6.001 - ward) * 4);
		ctx.translate(0, 4);
		const inside = ctx.createRadialGradient(0, -50, 30, 0, -50, 110);
		inside.addColorStop(0, 'rgb(255 236 170 / 0.02)');
		inside.addColorStop(1, 'rgb(255 226 130 / 0.5)');
		const arch = () => {
			ctx.beginPath();
			ctx.ellipse(0, 0, 62, 146, 0, Math.PI, 0);
		};
		arch();
		ctx.fillStyle = inside;
		ctx.fill();
		ctx.strokeStyle = '#fff1c4';
		ctx.lineWidth = 3;
		ctx.stroke();
		ctx.clip();
		ctx.strokeStyle = 'rgb(255 246 210 / 0.55)';
		ctx.lineWidth = 1.5;
		for (let i = -5; i < 6; i++) {
			const x = i * 24 + ((time * 9) % 24);
			ctx.beginPath();
			ctx.moveTo(x - 60, 0);
			ctx.lineTo(x + 40, -150);
			ctx.moveTo(x + 60, 0);
			ctx.lineTo(x - 40, -150);
			ctx.stroke();
		}
		ctx.restore();
	}

	private fight() {
		const { ctx, foe } = this;
		const shadow = (x: number, r: number) => {
			ctx.fillStyle = 'rgb(29 20 32 / 0.25)';
			ctx.beginPath();
			ctx.ellipse(x, 3, r, 5, 0, 0, 7);
			ctx.fill();
		};
		shadow(0, 26);
		if (foe.dying < 0.6) shadow(foe.gap, foe.kind.size * 0.36);

		ctx.save();
		ctx.translate(foe.gap + foe.hurt * 5, 0);
		if (foe.dying > 0) {
			ctx.globalAlpha = 1 - foe.dying;
			ctx.rotate(foe.dying * 0.9);
			ctx.scale(1 + foe.dying * 0.2, 1 - foe.dying * 0.4);
		}
		ctx.lineJoin = ctx.lineCap = 'round';
		foe.kind.draw(ctx, this.time, foe.attack, foe.hurt);
		ctx.restore();

		const pose: Pose = {
			stride: this.stride,
			walking: this.walking,
			swing: this.swing,
			guard: this.guard,
			time: this.time,
			grace: Math.max(0.4, this.shine, this.ward > 0 ? 0.6 : 0)
		};
		drawKnight(ctx, pose, fullArmour);
		if (this.ward > 0) this.dome();
		if (this.light > 0) this.beam();

		if (foe.dying === 0) this.nameplate(foe);
		for (const b of this.bits) {
			ctx.globalAlpha = 1 - b.age / b.life;
			ctx.fillStyle = b.color;
			ctx.fillRect(b.x - b.size / 2, b.y - b.size / 2, b.size, b.size);
		}
		ctx.font = '600 20px Grenze, serif';
		ctx.textAlign = 'center';
		ctx.textBaseline = 'alphabetic';
		ctx.lineJoin = 'round';
		for (const word of this.words) {
			ctx.globalAlpha = Math.min(1, (1.1 - word.age) * 2.5);
			ctx.lineWidth = 5;
			ctx.strokeStyle = '#1d1420';
			ctx.strokeText(word.text, word.x, word.y - word.age * 22);
			ctx.fillStyle = '#ffe08a';
			ctx.fillText(word.text, word.x, word.y - word.age * 22);
		}
		ctx.globalAlpha = 1;
	}

	private nameplate(foe: Foe) {
		const { ctx } = this;
		ctx.font = '600 17px Grenze, serif';
		const half = Math.max(44, ctx.measureText(foe.kind.name).width / 2 + 12);
		const y = -foe.kind.size - 40;
		ctx.fillStyle = '#1d1420';
		ctx.fillRect(foe.gap - half, y, half * 2, 32);
		ctx.strokeStyle = '#e0ab2f';
		ctx.lineWidth = 2;
		ctx.strokeRect(foe.gap - half, y, half * 2, 32);
		ctx.fillStyle = '#fff1c4';
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.fillText(foe.kind.name, foe.gap, y + 11);
		ctx.fillStyle = '#4a3b45';
		ctx.fillRect(foe.gap - half + 8, y + 22, half * 2 - 16, 5);
		ctx.fillStyle = '#d13b2f';
		ctx.fillRect(foe.gap - half + 8, y + 22, ((half * 2 - 16) * foe.hp) / foe.kind.hp, 5);
	}
}
