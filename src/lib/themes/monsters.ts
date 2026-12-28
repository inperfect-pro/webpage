type Ctx = CanvasRenderingContext2D;
export interface MonsterKind {
	name: string;
	hp: number;
	/** Height in the same units as the knight. */
	size: number;
	draw: (ctx: Ctx, time: number, attack: number, hurt: number) => void;
}

const INK = '#1d1420';
const fill = (ctx: Ctx, color: string, path: () => void, stroke = true) => {
	ctx.beginPath();
	path();
	ctx.fillStyle = color;
	ctx.fill();
	if (!stroke) return;
	ctx.lineWidth = 2.4;
	ctx.strokeStyle = INK;
	ctx.stroke();
};
const eye = (ctx: Ctx, x: number, y: number, r: number, hurt: number) => {
	fill(ctx, '#ffe9a8', () => ctx.ellipse(x, y, r, hurt > 0 ? r * 0.25 : r, 0, 0, 7));
	if (hurt <= 0) fill(ctx, INK, () => ctx.arc(x - r * 0.3, y, r * 0.4, 0, 7), false);
};

/** All face left and stand on the origin. */
export const monsters: MonsterKind[] = [
	{
		name: 'Bad Quality',
		hp: 5,
		size: 138,
		draw(ctx, t, attack, hurt) {
			const breathe = Math.sin(t * 2.2) * 2;
			const skin = hurt > 0 ? '#c9d38a' : '#6f8a3c';
			const dark = '#4f6628';
			for (const x of [-20, 20]) {
				fill(ctx, dark, () => {
					ctx.moveTo(x - 13, -38);
					ctx.lineTo(x - 15, 0);
					ctx.lineTo(x + 13, 0);
					ctx.lineTo(x + 13, -38);
				});
				for (const c of [-12, -4, 4]) fill(ctx, '#eadfbd', () => ctx.arc(x + c, -2, 3, 0, 7));
			}
			// Belly
			fill(ctx, skin, () => ctx.ellipse(0, -66 + breathe * 0.5, 44, 41 + breathe, 0, 0, 7));
			fill(ctx, '#a9b867', () => ctx.ellipse(-12, -58 + breathe * 0.5, 25, 28, 0, 0, 7), false);
			fill(ctx, '#6a4427', () => {
				ctx.moveTo(-41, -46);
				ctx.quadraticCurveTo(0, -26, 42, -48);
				ctx.lineTo(36, -26);
				ctx.lineTo(22, -34);
				ctx.lineTo(6, -20);
				ctx.lineTo(-12, -32);
				ctx.lineTo(-30, -24);
				ctx.closePath();
			});
			// Head
			ctx.save();
			ctx.translate(-20 - attack * 6, -104 + breathe);
			for (const s of [-1, 1])
				fill(ctx, '#eadfbd', () => {
					ctx.moveTo(s * 12, -14);
					ctx.quadraticCurveTo(s * 34, -20, s * 28, -40);
					ctx.quadraticCurveTo(s * 18, -30, s * 4, -20);
				});
			fill(ctx, skin, () => ctx.ellipse(0, 0, 27, 23, 0, 0, 7));
			eye(ctx, -13, -5, 5.5, hurt);
			eye(ctx, 5, -6, 5.5, hurt);
			ctx.lineWidth = 4;
			ctx.beginPath();
			ctx.moveTo(-22, -15);
			ctx.lineTo(-8, -10);
			ctx.moveTo(12, -15);
			ctx.lineTo(0, -10);
			ctx.stroke();
			fill(ctx, '#3a1518', () => ctx.ellipse(-6, 10, 14, 5 + attack * 5, 0, 0, 7));
			for (const x of [-15, 2])
				fill(ctx, '#fff', () => {
					ctx.moveTo(x - 3, 14);
					ctx.lineTo(x, 2);
					ctx.lineTo(x + 3, 14);
				});
			ctx.restore();
			// Club arm
			ctx.save();
			ctx.translate(-30, -84 + breathe);
			ctx.rotate(1.1 + Math.sin(t * 2.2) * 0.05 - (attack > 0 ? Math.sin(Math.min(1, attack) * Math.PI) * 1.9 - 0.6 : 0));
			ctx.save();
			ctx.translate(0, 34);
			ctx.rotate(1.5);
			fill(ctx, '#7a4a24', () => {
				ctx.moveTo(-8, -4);
				ctx.lineTo(48, -12);
				ctx.quadraticCurveTo(62, 0, 48, 12);
				ctx.lineTo(-8, 4);
				ctx.closePath();
			});
			for (const [x, y] of [[30, -10], [44, -12], [36, 10], [48, 10]])
				fill(ctx, '#b9c0cc', () => {
					ctx.moveTo(x - 4, y);
					ctx.lineTo(x, y + Math.sign(y) * 9);
					ctx.lineTo(x + 4, y);
				});
			ctx.restore();
			fill(ctx, skin, () => ctx.ellipse(0, 16, 11, 22, 0, 0, 7));
			ctx.restore();
		}
	},
	{
		name: 'Flaky Test',
		hp: 2,
		size: 74,
		draw(ctx, t, attack, hurt) {
			// A literal bug
			const hop = Math.abs(Math.sin(t * 7)) * 3;
			ctx.translate(-attack * 14, -hop);
			ctx.lineWidth = 4;
			ctx.strokeStyle = INK;
			for (let i = 0; i < 3; i++) {
				const k = Math.sin(t * 14 + i * 2) * 5;
				ctx.beginPath();
				ctx.moveTo(-14 + i * 16, -20);
				ctx.lineTo(-24 + i * 20 + k, -14);
				ctx.lineTo(-26 + i * 20 + k, hop);
				ctx.stroke();
			}
			fill(ctx, hurt > 0 ? '#ffb0a0' : '#c0392b', () => {
				ctx.moveTo(-22, -16);
				ctx.quadraticCurveTo(-20, -58, 14, -56);
				ctx.quadraticCurveTo(42, -52, 38, -16);
				ctx.closePath();
			});
			ctx.beginPath();
			ctx.moveTo(4, -56);
			ctx.quadraticCurveTo(12, -34, 10, -16);
			ctx.stroke();
			for (const [x, y, r] of [[-6, -38, 5], [22, -42, 6], [26, -26, 4], [-4, -24, 3.5]])
				fill(ctx, INK, () => ctx.arc(x, y, r, 0, 7), false);
			fill(ctx, '#38232a', () => ctx.ellipse(-28, -26, 15, 14, 0, 0, 7));
			eye(ctx, -34, -30, 5, hurt);
			ctx.lineWidth = 3;
			ctx.beginPath();
			ctx.moveTo(-30, -38);
			ctx.quadraticCurveTo(-36, -56, -46, -52 + Math.sin(t * 9) * 3);
			ctx.moveTo(-24, -39);
			ctx.quadraticCurveTo(-24, -60, -34, -62 + Math.cos(t * 9) * 3);
			ctx.moveTo(-41, -22);
			ctx.lineTo(-50 + attack * 6, -16);
			ctx.stroke();
		}
	},
	{
		name: 'Technical Debt',
		hp: 3,
		size: 86,
		draw(ctx, t, attack, hurt) {
			const s = Math.sin(t * 4);
			ctx.translate(-attack * 16, 0);
			ctx.scale(1 + s * 0.05, 1 - s * 0.07);
			fill(ctx, hurt > 0 ? '#d9b8f0' : '#7d4aa0', () => {
				ctx.moveTo(-44, 0);
				ctx.quadraticCurveTo(-48, -22, -32, -34);
				ctx.quadraticCurveTo(-28, -70, 2, -72);
				ctx.quadraticCurveTo(34, -70, 36, -36);
				ctx.quadraticCurveTo(52, -22, 48, 0);
				ctx.closePath();
			});
			// Things it swallowed and never gave back
			fill(ctx, '#e0ab2f', () => ctx.arc(20, -22, 7, 0, 7));
			fill(ctx, '#e0ab2f', () => ctx.arc(32, -12, 6, 0, 7));
			fill(ctx, '#eadfbd', () => ctx.rect(6, -46, 16, 12));
			eye(ctx, -18, -48, 7, hurt);
			eye(ctx, 2, -52, 5, hurt);
			fill(ctx, '#2c1140', () => ctx.ellipse(-14, -26, 15, 6 + attack * 6, 0, 0, 7));
			fill(ctx, '#c79be0', () => ctx.ellipse(16, -62, 8, 3.5, 0.3, 0, 7), false);
		}
	},
	{
		name: 'Silent Failure',
		hp: 3,
		size: 100,
		draw(ctx, t, attack, hurt) {
			ctx.translate(-attack * 16, -8 + Math.sin(t * 2.6) * 5);
			ctx.globalAlpha *= 0.86;
			fill(ctx, hurt > 0 ? '#ffffff' : '#a9c4cf', () => {
				ctx.moveTo(-28, -40);
				ctx.quadraticCurveTo(-30, -88, 2, -88);
				ctx.quadraticCurveTo(34, -88, 34, -42);
				ctx.lineTo(40, -2);
				for (let i = 0; i < 4; i++) {
					const x = 40 - i * 17;
					ctx.quadraticCurveTo(x - 5, -16 + Math.sin(t * 5 + i) * 4, x - 9, -10);
					ctx.lineTo(x - 17, -2);
				}
				ctx.closePath();
			});
			eye(ctx, -14, -62, 6, hurt);
			eye(ctx, 6, -63, 6, hurt);
			// A stitched mouth: it never says anything
			ctx.lineWidth = 2.5;
			ctx.beginPath();
			ctx.moveTo(-18, -44);
			ctx.lineTo(10, -44);
			for (const x of [-14, -6, 2]) {
				ctx.moveTo(x, -49);
				ctx.lineTo(x + 3, -39);
			}
			ctx.stroke();
		}
	}
];
