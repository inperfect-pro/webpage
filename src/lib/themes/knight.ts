import type { PartId } from '../harness.ts';

export type Armour = Record<PartId, boolean>;
export const fullArmour: Armour = { context: true, permissions: true, verification: true, evals: true };

export interface Pose {
	/** Phase of the walk, in radians. Ignored when `walking` is 0. */
	stride: number;
	walking: number;
	/** 0 to 1 through a sword swing. */
	swing: number;
	/** 0 to 1, how far the shield is raised. */
	guard: number;
	/** Seconds, for breathing and cloth. */
	time: number;
}

const INK = '#1d1420';
const STEEL = '#b9c0cc';
const SHADE = '#7f8798';
const LIGHT = '#e9edf4';
const CLOTH = '#8f1d22';
const GOLD = '#e0ab2f';
const SKIN = '#e2b08a';

type Ctx = CanvasRenderingContext2D;

function shape(ctx: Ctx, fill: string, path: () => void, width = 2.2) {
	ctx.beginPath();
	path();
	ctx.fillStyle = fill;
	ctx.fill();
	if (!width) return;
	ctx.lineWidth = width;
	ctx.strokeStyle = INK;
	ctx.stroke();
}

function limb(ctx: Ctx, length: number, w0: number, w1: number, fill: string) {
	shape(ctx, fill, () => {
		ctx.moveTo(-w0, 0);
		ctx.quadraticCurveTo(-w0 * 1.15, length * 0.4, -w1, length);
		ctx.lineTo(w1, length);
		ctx.quadraticCurveTo(w0 * 1.15, length * 0.4, w0, 0);
		ctx.closePath();
	});
}

function leg(ctx: Ctx, x: number, phase: number, walking: number, far: boolean) {
	const thigh = -Math.sin(phase) * 0.55 * walking + (far ? -0.16 : 0.12) * (1 - walking);
	const knee = Math.max(0, Math.sin(phase + 1.1)) * 0.95 * walking + 0.06;
	ctx.save();
	ctx.translate(x, -44);
	ctx.rotate(thigh);
	limb(ctx, 22, 7.5, 5.5, far ? SHADE : STEEL);
	ctx.translate(0, 21);
	ctx.rotate(knee);
	limb(ctx, 20, 5.8, 4.4, far ? '#6b7283' : '#a7aebc');
	shape(ctx, far ? SHADE : LIGHT, () => ctx.arc(0, 0, 5, 0, Math.PI * 2));
	ctx.translate(0, 19);
	ctx.rotate(-(thigh + knee) * 0.75);
	shape(ctx, far ? '#6b7283' : STEEL, () => {
		ctx.moveTo(-5, -3);
		ctx.lineTo(5, -3);
		ctx.quadraticCurveTo(14, 0, 15, 5);
		ctx.lineTo(-6, 5);
		ctx.closePath();
	});
	ctx.restore();
}

/** Shoulder angle over a swing: wind up behind the head, cut down, recover. */
function swordAngle(t: number) {
	if (t <= 0) return -0.5;
	if (t < 0.35) return -0.5 - 2.2 * (t / 0.35);
	if (t < 0.55) return -2.7 + 3.1 * ((t - 0.35) / 0.2);
	return 0.4 - 0.9 * ((t - 0.55) / 0.45);
}

/** Draws the knight facing right, feet at the origin, about 118 units tall. */
export function drawKnight(ctx: Ctx, pose: Pose, armour: Armour = fullArmour) {
	const { stride, walking, swing, guard, time } = pose;
	const bob = -Math.abs(Math.cos(stride)) * 3 * walking + Math.sin(time * 2.4) * 0.8 * (1 - walking);
	const lean = swing > 0.3 && swing < 0.75 ? 0.14 : 0.03 * walking;
	ctx.save();
	ctx.lineJoin = ctx.lineCap = 'round';

	leg(ctx, -3, stride + Math.PI, walking, true);
	ctx.translate(0, bob);

	// Cape
	const flap = Math.sin(time * 5) * (2 + 5 * walking);
	shape(ctx, '#6d1318', () => {
		ctx.moveTo(-6, -84);
		ctx.quadraticCurveTo(-24 - walking * 8, -60, -25 - walking * 16 + flap, -20);
		ctx.quadraticCurveTo(-14 + flap * 0.4, -24, -4, -16);
		ctx.lineTo(4, -80);
		ctx.closePath();
	});

	ctx.save();
	ctx.translate(0, -44);
	ctx.rotate(lean);
	ctx.translate(0, 44);

	// Sword arm, on the far side
	ctx.save();
	ctx.translate(5, -78);
	const angle = swordAngle(swing) + Math.sin(stride) * 0.12 * walking;
	ctx.rotate(angle - 0.6);
	limb(ctx, 17, 6, 5, SHADE);
	ctx.translate(0, 16);
	ctx.rotate(-0.55);
	limb(ctx, 16, 5, 4, SHADE);
	ctx.translate(0, 18);
	if (armour.evals) {
		ctx.save();
		ctx.rotate(0.45);
		shape(ctx, LIGHT, () => {
			ctx.moveTo(5, -4);
			ctx.lineTo(58, -3.2);
			ctx.lineTo(67, 0);
			ctx.lineTo(58, 3.2);
			ctx.lineTo(5, 4);
			ctx.closePath();
		});
		ctx.beginPath();
		ctx.moveTo(10, 0);
		ctx.lineTo(56, 0);
		ctx.lineWidth = 1.5;
		ctx.strokeStyle = SHADE;
		ctx.stroke();
		shape(ctx, GOLD, () => ctx.rect(2, -10, 5, 20));
		shape(ctx, GOLD, () => ctx.arc(-9, 0, 3.6, 0, Math.PI * 2));
		ctx.restore();
	}
	shape(ctx, SHADE, () => ctx.arc(0, 0, 5.5, 0, Math.PI * 2));
	ctx.restore();

	leg(ctx, 3, stride, walking, false);

	// Torso
	if (armour.verification) {
		shape(ctx, STEEL, () => {
			ctx.moveTo(-12, -82);
			ctx.quadraticCurveTo(4, -88, 14, -80);
			ctx.quadraticCurveTo(20, -64, 11, -46);
			ctx.lineTo(-10, -46);
			ctx.quadraticCurveTo(-16, -64, -12, -82);
		});
		shape(
			ctx,
			LIGHT,
			() => {
				ctx.moveTo(4, -82);
				ctx.quadraticCurveTo(15, -76, 12, -58);
				ctx.quadraticCurveTo(6, -66, 4, -82);
			},
			0
		);
	} else {
		shape(ctx, '#c9b48b', () => {
			ctx.moveTo(-10, -82);
			ctx.lineTo(11, -81);
			ctx.lineTo(10, -44);
			ctx.lineTo(-10, -44);
			ctx.closePath();
		});
	}
	// Tabard skirt and belt
	shape(ctx, CLOTH, () => {
		ctx.moveTo(-11, -48);
		ctx.lineTo(12, -48);
		ctx.lineTo(15 + flap * 0.3, -26);
		ctx.lineTo(6, -29);
		ctx.lineTo(0, -24);
		ctx.lineTo(-7, -29);
		ctx.lineTo(-14 + flap * 0.3, -25);
		ctx.closePath();
	});
	shape(ctx, GOLD, () => ctx.rect(-12, -51, 25, 5));

	// Head
	ctx.save();
	ctx.translate(3, -86);
	ctx.rotate(-lean * 0.7);
	if (armour.context) {
		shape(ctx, CLOTH, () => {
			ctx.moveTo(-2, -26);
			ctx.quadraticCurveTo(-8, -44, -22 - walking * 5, -38 + flap * 0.5);
			ctx.quadraticCurveTo(-34 - walking * 6, -30, -28 - walking * 6, -14 + flap);
			ctx.quadraticCurveTo(-20, -22, -8, -20);
			ctx.closePath();
		});
		shape(ctx, STEEL, () => {
			ctx.moveTo(-12, 3);
			ctx.lineTo(-12, -16);
			ctx.quadraticCurveTo(-10, -29, 2, -29);
			ctx.quadraticCurveTo(13, -28, 14, -15);
			ctx.lineTo(17, -11);
			ctx.lineTo(12, 4);
			ctx.closePath();
		});
		shape(ctx, INK, () => ctx.rect(1, -17, 14, 4), 0);
		shape(ctx, GOLD, () => ctx.rect(-12, -21, 24, 3), 1);
		for (const y of [-8, -4, 0]) shape(ctx, INK, () => ctx.arc(9, y, 1.1, 0, 7), 0);
	} else {
		shape(ctx, SKIN, () => {
			ctx.moveTo(-9, 3);
			ctx.lineTo(-10, -14);
			ctx.quadraticCurveTo(0, -30, 11, -16);
			ctx.lineTo(14, -9);
			ctx.lineTo(10, -7);
			ctx.quadraticCurveTo(10, 3, 4, 3);
			ctx.closePath();
		});
		shape(ctx, '#4a3323', () => {
			ctx.moveTo(-10, -8);
			ctx.quadraticCurveTo(-14, -28, 1, -27);
			ctx.quadraticCurveTo(12, -27, 12, -17);
			ctx.quadraticCurveTo(0, -20, -4, -8);
			ctx.closePath();
		});
		shape(ctx, INK, () => ctx.arc(6, -12, 1.6, 0, 7), 0);
	}
	ctx.restore();

	// Shield arm, on the near side
	ctx.save();
	ctx.translate(-2, -78);
	ctx.rotate(-0.25 - guard * 0.55 + Math.sin(stride + Math.PI) * 0.1 * walking);
	limb(ctx, 18, 6.5, 5, armour.verification ? STEEL : '#c9b48b');
	if (armour.verification) shape(ctx, LIGHT, () => ctx.ellipse(0, 1, 9, 8, 0, 0, Math.PI * 2));
	ctx.translate(0, 17);
	ctx.rotate(-1.1);
	limb(ctx, 16, 5, 4.5, STEEL);
	ctx.translate(0, 15);
	ctx.rotate(1.35 + guard * 0.55);
	if (armour.permissions) drawShield(ctx);
	else shape(ctx, SKIN, () => ctx.arc(0, 0, 5, 0, 7));
	ctx.restore();

	ctx.restore();
	ctx.restore();
}

function drawShield(ctx: Ctx) {
	const outline = () => {
		ctx.moveTo(-17, -22);
		ctx.quadraticCurveTo(0, -27, 17, -22);
		ctx.quadraticCurveTo(19, 8, 0, 25);
		ctx.quadraticCurveTo(-19, 8, -17, -22);
		ctx.closePath();
	};
	shape(ctx, GOLD, outline, 3);
	ctx.save();
	ctx.scale(0.8, 0.82);
	shape(ctx, '#1f4e8c', outline, 0);
	ctx.clip();
	ctx.fillStyle = LIGHT;
	ctx.fillRect(-20, -4, 40, 7);
	ctx.fillRect(-3.5, -30, 7, 60);
	ctx.restore();
}
