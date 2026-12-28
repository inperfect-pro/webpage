import { techs } from '../data/content.ts';
import { Stage } from './stage.ts';

/** Falling names from the stack. It rains for a few seconds and then stands still. */
export class Rain extends Stage {
	private drops: { x: number; y: number; speed: number; word: string }[] = [];
	private readonly size = 20;
	private ink = '#fff';
	private hi = '#fff';

	protected override arrange() {
		const style = getComputedStyle(document.body);
		this.ink = style.getPropertyValue('--ink') || '#4dff88';
		this.hi = '#f2fff6';
		const columns = Math.min(110, Math.floor(this.w / 15));
		this.drops = Array.from({ length: columns }, (_, i) => ({
			x: ((i + 0.5) * this.w) / columns,
			y: ((i * 97) % 100) / 100 * this.h * 1.6 - this.h * 0.3,
			speed: 90 + ((i * 53) % 100) * 1.6,
			word: techs[(i * 11) % techs.length].name
		}));
	}

	protected override step(dt: number) {
		if (this.time > 5) return;
		super.step(dt);
		for (const d of this.drops) {
			d.y += d.speed * dt;
			if (d.y - d.word.length * this.size > this.h) d.y = -this.size;
		}
	}

	protected draw() {
		const { ctx } = this;
		ctx.font = `${this.size}px VT323`;
		ctx.textAlign = 'center';
		for (const d of this.drops)
			[...d.word].forEach((_, i) => {
				ctx.globalAlpha = i ? Math.max(0.15, 1 - i * 0.09) : 1;
				ctx.fillStyle = i ? this.ink : this.hi;
				ctx.fillText(d.word[d.word.length - 1 - i], d.x, d.y - i * this.size * 0.8);
			});
		ctx.globalAlpha = 1;
	}
}
