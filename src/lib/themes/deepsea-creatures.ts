/** Things that live in the deep sea, drawn around (0, 0) at a size of about 100 units. */
type Ctx = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

/** The five groups of technologies, as the light they give off. */
export const glowOf: Record<string, string> = {
	agents: '#ff8fd0',
	backend: '#ffd166',
	data: '#6ff5d6',
	interface: '#8fd0ff',
	platform: '#c9b0ff'
};

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const fade = (hex: string, alpha: number) => `rgb(${rgb(hex).join(' ')} / ${alpha})`;
export function mix(a: string, b: string, t: number) {
	const [p, q] = [rgb(a), rgb(b)];
	return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t)).join(' ')})`;
}

export function glow(ctx: Ctx, x: number, y: number, r: number, color: string, alpha: number) {
	const g = ctx.createRadialGradient(x, y, 0, x, y, r);
	g.addColorStop(0, fade(color, alpha));
	g.addColorStop(0.4, fade(color, alpha * 0.35));
	g.addColorStop(1, fade(color, 0));
	ctx.fillStyle = g;
	ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

/** One small fish added to the current path, nose first along `angle`. */
export function fishPath(ctx: Ctx, x: number, y: number, len: number, angle: number, wag: number) {
	const [c, s] = [Math.cos(angle), Math.sin(angle)];
	const at = (u: number, v: number): [number, number] => [x + (u * c - v * s) * len, y + (u * s + v * c) * len];
	const tail = wag * 0.12;
	ctx.moveTo(...at(0.5, 0));
	ctx.quadraticCurveTo(...at(0.12, -0.3), ...at(-0.24, -0.04 + tail * 0.4));
	ctx.lineTo(...at(-0.54, -0.22 + tail));
	ctx.lineTo(...at(-0.44, tail));
	ctx.lineTo(...at(-0.54, 0.22 + tail));
	ctx.lineTo(...at(-0.24, 0.04 + tail * 0.4));
	ctx.quadraticCurveTo(...at(0.12, 0.3), ...at(0.5, 0));
	ctx.closePath();
}

/** The submarine, nose to the left, 100 units long. The lamp sits at (-47, 13). */
export function drawSub(ctx: Ctx, spin: number) {
	ctx.lineJoin = ctx.lineCap = 'round';
	// Propeller and rudder
	ctx.fillStyle = '#a86f00';
	ctx.beginPath();
	ctx.ellipse(53, 2, 2.6, 4 + Math.abs(Math.cos(spin)) * 12, 0, 0, TAU);
	ctx.fill();
	ctx.fillStyle = '#e29c08';
	ctx.beginPath();
	ctx.moveTo(30, -10);
	ctx.lineTo(47, -21);
	ctx.lineTo(49, 24);
	ctx.lineTo(30, 13);
	ctx.fill();
	// Tower and periscope
	ctx.strokeStyle = '#e29c08';
	ctx.lineWidth = 4;
	ctx.beginPath();
	ctx.moveTo(4, -28);
	ctx.lineTo(4, -42);
	ctx.lineTo(-6, -42);
	ctx.stroke();
	ctx.fillStyle = '#ffc21a';
	ctx.beginPath();
	ctx.moveTo(-15, -15);
	ctx.lineTo(-11, -29);
	ctx.quadraticCurveTo(-10, -32, -6, -32);
	ctx.lineTo(12, -32);
	ctx.quadraticCurveTo(16, -32, 17, -28);
	ctx.lineTo(21, -15);
	ctx.fill();
	// Hull, with a darker belly and a light back
	const hull = () => {
		ctx.beginPath();
		ctx.moveTo(-48, 2);
		ctx.bezierCurveTo(-48, -16, -32, -21, -12, -21);
		ctx.lineTo(14, -21);
		ctx.bezierCurveTo(32, -21, 46, -8, 51, 2);
		ctx.bezierCurveTo(44, 15, 32, 25, 12, 25);
		ctx.lineTo(-14, 25);
		ctx.bezierCurveTo(-34, 25, -48, 18, -48, 2);
		ctx.closePath();
	};
	hull();
	ctx.fillStyle = '#ffc21a';
	ctx.fill();
	ctx.save();
	hull();
	ctx.clip();
	ctx.fillStyle = '#e29c08';
	ctx.beginPath();
	ctx.moveTo(-50, 11);
	ctx.quadraticCurveTo(0, 18, 52, 6);
	ctx.lineTo(52, 30);
	ctx.lineTo(-50, 30);
	ctx.fill();
	ctx.fillStyle = 'rgb(255 246 208 / 0.65)';
	ctx.beginPath();
	ctx.ellipse(-8, -17, 26, 2.4, 0, 0, TAU);
	ctx.fill();
	ctx.restore();
	// Windows
	for (const [x, r] of [[-28, 8.5], [-4, 6.5], [15, 6.5]]) {
		ctx.fillStyle = '#7a5200';
		ctx.beginPath();
		ctx.arc(x, -2, r + 2.4, 0, TAU);
		ctx.fill();
		ctx.fillStyle = '#c9fff2';
		ctx.beginPath();
		ctx.arc(x, -2, r, 0, TAU);
		ctx.fill();
		ctx.fillStyle = '#4fb7c4';
		ctx.beginPath();
		ctx.arc(x + 1.5, 0, r * 0.72, 0, TAU);
		ctx.fill();
	}
	// Lamp
	ctx.fillStyle = '#7a5200';
	ctx.beginPath();
	ctx.arc(-41, 14, 6.5, 0, TAU);
	ctx.fill();
	ctx.fillStyle = '#fff6d0';
	ctx.beginPath();
	ctx.arc(-44, 14, 4.6, 0, TAU);
	ctx.fill();
}

export function drawJelly(ctx: Ctx, color: string, time: number) {
	const squeeze = Math.sin(time * 1.6);
	const w = 40 - squeeze * 4;
	const h = 44 + squeeze * 4;
	ctx.lineCap = 'round';
	// Long threads first, then the frilly arms in the middle
	for (let i = 0; i < 9; i++) {
		const x = (i / 8 - 0.5) * w * 1.7;
		const long = 90 + ((i * 37) % 50);
		ctx.strokeStyle = fade(color, 0.42);
		ctx.lineWidth = 1.2;
		ctx.beginPath();
		ctx.moveTo(x, 0);
		for (let k = 1; k <= 8; k++) ctx.lineTo(x * (1 - k * 0.04) + Math.sin(time * 1.5 + i - k * 0.7) * k * 1.4, (k / 8) * long);
		ctx.stroke();
	}
	for (let i = -1; i <= 1; i++) {
		ctx.strokeStyle = fade(color, 0.3);
		ctx.lineWidth = 7;
		ctx.beginPath();
		ctx.moveTo(i * 11, -4);
		for (let k = 1; k <= 6; k++) ctx.lineTo(i * 11 + Math.sin(time * 1.5 + i * 2 - k * 0.9) * k * 1.6, k * 10);
		ctx.stroke();
	}
	const g = ctx.createRadialGradient(0, -h * 0.55, 3, 0, -h * 0.2, w * 1.25);
	g.addColorStop(0, fade(color, 0.75));
	g.addColorStop(0.6, fade(color, 0.28));
	g.addColorStop(1, fade(color, 0.6));
	ctx.fillStyle = g;
	ctx.beginPath();
	ctx.moveTo(-w, 0);
	ctx.bezierCurveTo(-w * 1.05, -h * 1.3, w * 1.05, -h * 1.3, w, 0);
	for (let i = 0; i < 6; i++) ctx.quadraticCurveTo(w - (i + 0.5) * (w / 3), 8, w - (i + 1) * (w / 3), 0);
	ctx.fill();
	ctx.strokeStyle = fade(color, 0.85);
	ctx.lineWidth = 1.6;
	ctx.stroke();
	ctx.strokeStyle = fade(color, 0.4);
	ctx.lineWidth = 1.4;
	ctx.beginPath();
	for (const s of [-0.62, -0.22, 0.22, 0.62]) {
		ctx.moveTo(s * w * 0.35, -h * 0.84);
		ctx.quadraticCurveTo(s * w * 1.15, -h * 0.55, s * w * 1.2, -4);
	}
	ctx.stroke();
}

/** A sperm whale, nose to the left, about 400 units long. */
export function drawWhale(ctx: Ctx, back: string, belly: string, time: number) {
	const beat = Math.sin(time * 0.8) * 10;
	ctx.lineJoin = ctx.lineCap = 'round';
	ctx.fillStyle = back;
	ctx.beginPath();
	ctx.moveTo(-200, -34);
	ctx.bezierCurveTo(-198, -62, -170, -70, -120, -68);
	ctx.bezierCurveTo(-50, -72, 10, -62, 60, -42);
	ctx.lineTo(74, -46);
	ctx.lineTo(88, -30);
	ctx.bezierCurveTo(120, -18, 150, -8 + beat * 0.5, 172, beat - 4);
	// Flukes
	ctx.bezierCurveTo(184, beat - 22, 204, beat - 34, 222, beat - 34);
	ctx.bezierCurveTo(214, beat - 18, 206, beat - 8, 200, beat + 2);
	ctx.bezierCurveTo(212, beat + 10, 222, beat + 20, 226, beat + 32);
	ctx.bezierCurveTo(204, beat + 32, 184, beat + 22, 170, beat + 10);
	ctx.bezierCurveTo(130, 14 + beat * 0.5, 70, 34, 10, 42);
	ctx.bezierCurveTo(-30, 48, -70, 44, -92, 32);
	ctx.lineTo(-168, 20);
	ctx.bezierCurveTo(-176, 18, -176, 10, -168, 9);
	ctx.bezierCurveTo(-192, 4, -202, -10, -200, -34);
	ctx.fill();
	ctx.strokeStyle = belly;
	ctx.lineWidth = 2.5;
	ctx.beginPath();
	ctx.moveTo(-168, 9);
	ctx.quadraticCurveTo(-120, 16, -84, 12);
	for (let i = 0; i < 6; i++) {
		ctx.moveTo(-40 + i * 24, -26 + i * 3);
		ctx.quadraticCurveTo(-20 + i * 24, -30 + i * 3, -6 + i * 24, -20 + i * 4);
	}
	ctx.stroke();
	ctx.fillStyle = belly;
	ctx.beginPath();
	ctx.arc(-82, -1, 3.4, 0, TAU);
	ctx.fill();
	// Flipper
	ctx.fillStyle = belly;
	ctx.beginPath();
	ctx.moveTo(-58, 26);
	ctx.bezierCurveTo(-40, 28, -22, 42, -14, 62 + beat * 0.6);
	ctx.bezierCurveTo(-38, 62 + beat * 0.6, -58, 50, -66, 30);
	ctx.fill();
}

/** An anglerfish, mouth to the left, about 200 units long. The lure is at (-112, -62). */
export function drawAngler(ctx: Ctx, time: number, lit: number) {
	const sway = Math.sin(time * 1.1) * 4;
	const lure = { x: -112 + sway, y: -62 + Math.cos(time * 1.4) * 3 };
	ctx.lineJoin = ctx.lineCap = 'round';
	glow(ctx, lure.x, lure.y, 190, '#6ff5d6', 0.28 + lit * 0.3);
	// Tail and fins
	const wag = Math.sin(time * 2) * 6;
	ctx.fillStyle = '#123049';
	ctx.strokeStyle = '#3f7f94';
	ctx.lineWidth = 2;
	ctx.beginPath();
	ctx.moveTo(74, 0);
	ctx.quadraticCurveTo(100, -30, 124, -32 + wag);
	ctx.lineTo(116, -12 + wag);
	ctx.lineTo(128, 2 + wag);
	ctx.lineTo(116, 14 + wag);
	ctx.lineTo(122, 34 + wag);
	ctx.quadraticCurveTo(98, 30, 74, 10);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();
	ctx.beginPath();
	ctx.moveTo(8, -56);
	ctx.lineTo(26, -78);
	ctx.lineTo(38, -62);
	ctx.lineTo(54, -70);
	ctx.lineTo(60, -34);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();
	// Body, lit from the lure's side
	const g = ctx.createLinearGradient(-90, -40, 80, 30);
	g.addColorStop(0, '#2c6a7c');
	g.addColorStop(0.35, '#174058');
	g.addColorStop(1, '#0b2036');
	ctx.fillStyle = g;
	ctx.beginPath();
	ctx.moveTo(-78, -14);
	ctx.bezierCurveTo(-70, -48, -34, -64, 4, -60);
	ctx.bezierCurveTo(46, -54, 70, -22, 82, 0);
	ctx.bezierCurveTo(66, 34, 30, 66, -14, 66);
	ctx.bezierCurveTo(-56, 66, -92, 48, -94, 26);
	ctx.quadraticCurveTo(-60, 30, -30, 8);
	ctx.quadraticCurveTo(-52, 0, -78, -14);
	ctx.fill();
	ctx.stroke();
	// The mouth, then teeth from both jaws
	ctx.fillStyle = '#3a1030';
	ctx.beginPath();
	ctx.moveTo(-78, -14);
	ctx.quadraticCurveTo(-52, -4, -24, 6);
	ctx.quadraticCurveTo(-54, 34, -94, 26);
	ctx.quadraticCurveTo(-88, 4, -78, -14);
	ctx.fill();
	ctx.fillStyle = '#e4fff6';
	ctx.beginPath();
	for (let i = 0; i < 6; i++) {
		const t = i / 6;
		const [x, y] = [-77 + t * 46, -13 + t * 16];
		const tall = 17 - i * 1.7;
		ctx.moveTo(x, y);
		ctx.lineTo(x + 1, y + tall);
		ctx.lineTo(x + 7, y + 3);
		const [u, v] = [-91 + t * 52, 27 - t * t * 10];
		ctx.moveTo(u, v);
		ctx.lineTo(u + 5, v - tall * 0.95);
		ctx.lineTo(u + 8, v);
	}
	ctx.fill();
	// Eye
	ctx.fillStyle = '#fff6d0';
	ctx.beginPath();
	ctx.arc(-38, -30, 9.5, 0, TAU);
	ctx.fill();
	ctx.fillStyle = '#020814';
	ctx.beginPath();
	ctx.arc(-41, -30, 4.6, 0, TAU);
	ctx.fill();
	// Side fin and spots
	ctx.fillStyle = '#1d5166';
	ctx.beginPath();
	ctx.moveTo(14, 14);
	ctx.quadraticCurveTo(44, 8 + wag, 50, 26 + wag);
	ctx.quadraticCurveTo(40, 38 + wag, 14, 30);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();
	ctx.fillStyle = fade('#6ff5d6', 0.75);
	for (const [x, y] of [[0, -40], [22, -34], [42, -18], [56, 0], [-4, 48], [16, 46], [-30, 52]]) {
		ctx.beginPath();
		ctx.arc(x, y, 2, 0, TAU);
		ctx.fill();
	}
	// Rod and lure
	ctx.strokeStyle = '#3f7f94';
	ctx.lineWidth = 3;
	ctx.beginPath();
	ctx.moveTo(-26, -56);
	ctx.bezierCurveTo(-40, -112, -96, -112, lure.x, lure.y);
	ctx.stroke();
	ctx.fillStyle = '#d6fff4';
	ctx.beginPath();
	ctx.arc(lure.x, lure.y, 8, 0, TAU);
	ctx.fill();
}

/** A dumbo octopus, which really does live this far down. About 120 units wide. */
export function drawDumbo(ctx: Ctx, time: number) {
	const flap = Math.sin(time * 2.2) * 0.35;
	ctx.lineJoin = ctx.lineCap = 'round';
	ctx.strokeStyle = '#ffc4e6';
	ctx.lineWidth = 2;
	// Webbed skirt of arms
	ctx.fillStyle = '#b4527f';
	ctx.beginPath();
	ctx.moveTo(-34, 4);
	for (let i = 0; i <= 6; i++) {
		const x = -52 + i * 17.3;
		const y = 50 + Math.sin(time * 1.8 + i * 1.3) * 5;
		if (i === 0) ctx.bezierCurveTo(-38, 24, -56, 34, x, y);
		else ctx.quadraticCurveTo(x - 8.6, 32, x, y);
	}
	ctx.bezierCurveTo(56, 34, 38, 24, 34, 4);
	ctx.fill();
	ctx.stroke();
	// The ears it swims with
	for (const s of [-1, 1]) {
		ctx.save();
		ctx.translate(s * 28, -30);
		ctx.scale(s, 1);
		ctx.rotate(-0.35 + flap);
		ctx.fillStyle = '#d9709f';
		ctx.beginPath();
		ctx.ellipse(18, -4, 22, 10, -0.2, 0, TAU);
		ctx.fill();
		ctx.stroke();
		ctx.restore();
	}
	const g = ctx.createRadialGradient(-10, -34, 4, 0, -14, 52);
	g.addColorStop(0, '#ffb3dc');
	g.addColorStop(1, '#c35c8d');
	ctx.fillStyle = g;
	ctx.beginPath();
	ctx.moveTo(-37, 6);
	ctx.bezierCurveTo(-46, -66, 46, -66, 37, 6);
	ctx.quadraticCurveTo(0, 26, -37, 6);
	ctx.fill();
	ctx.stroke();
	for (const s of [-1, 1]) {
		ctx.fillStyle = '#fff';
		ctx.beginPath();
		ctx.arc(s * 17, -7, 8, 0, TAU);
		ctx.fill();
		ctx.fillStyle = '#22061a';
		ctx.beginPath();
		ctx.arc(s * 17 - 1.5, -6, 5.2, 0, TAU);
		ctx.fill();
	}
}
