import { techs } from '../data/content.ts';
import { icons } from '../data/icons.ts';
import { placeSystem, type Point } from '../fireworks/layout.ts';
import { SystemStage, Track, type Link } from './stage.ts';

export const techOf = (id: string) => techs.find((t) => t.id === id)!;
/** Short enough to sit under a mark on a phone. */
export const labelOf = (id: string) => (id === 'mcp' ? 'MCP' : techOf(id).name);

/**
 * A system drawn as places with lanes between them, and something that travels
 * the lanes. Each theme decides what the places, lanes and travellers are.
 */
export abstract class MapStage extends SystemStage {
	protected at = new Map<string, Point>();
	protected r = 24;
	protected tracks: Track[] = [];
	protected largest = 34;
	/** How far lanes bow out, as a share of their length. */
	protected bow = 0.16;

	protected override arrange() {
		const edge = Math.min(34, this.w * 0.04);
		const place = placeSystem({ x: edge, y: 14, w: this.w - edge * 2, h: this.h - 28 }, this.scenario.layers);
		this.at = place.at;
		this.r = Math.min(this.largest, place.r);
		this.tracks = this.links.map((l, i) => this.lay(this.at.get(l.from)!, this.at.get(l.to)!, i, place.vertical));
		this.landscape();
	}

	/** Lanes are gentle curves unless a theme lays them differently. */
	protected lay(a: Point, b: Point, i: number, _vertical: boolean) {
		const bend = (i % 2 ? 1 : -1) * this.bow;
		const mx = (a.x + b.x) / 2 - (b.y - a.y) * bend;
		const my = (a.y + b.y) / 2 + (b.x - a.x) * bend;
		return new Track(
			Array.from({ length: 25 }, (_, k) => {
				const t = k / 24;
				const u = 1 - t;
				return { x: u * u * a.x + 2 * u * t * mx + t * t * b.x, y: u * u * a.y + 2 * u * t * my + t * t * b.y };
			})
		);
	}

	/** Works out scenery once the places are known. */
	protected landscape() {}
	protected ground() {}
	protected abstract lane(track: Track, link: Link, n: number): void;
	protected abstract traveller(track: Track, link: Link, n: number): void;
	protected abstract place(id: string, at: Point, woke: number, hot: boolean): void;

	protected draw() {
		this.ctx.lineCap = this.ctx.lineJoin = 'round';
		this.ground();
		this.links.forEach((l, i) => this.lane(this.tracks[i], l, i));
		this.links.forEach((l, i) => {
			if (l.live && l.laid >= 1) this.traveller(this.tracks[i], l, i);
		});
		for (const [id, p] of this.at) this.place(id, p, this.awake.get(id) ?? 0, this.hot.has(id));
	}

	protected stroke(track: Track, from: number, to: number, width: number, color: string) {
		const { ctx } = this;
		ctx.strokeStyle = color;
		ctx.lineWidth = width;
		ctx.beginPath();
		track.trace(ctx, from, to);
		ctx.stroke();
	}

	/**
	 * Where `count` evenly spaced travellers are right now, clear of the places at
	 * both ends. `fade` runs from 0 to 1 and back as each one leaves and arrives.
	 */
	protected along(track: Track, n: number, speed: number, count = 1) {
		const span = track.length - this.r * 1.7;
		if (span < 16) return [];
		const cycle = span + 20;
		return Array.from({ length: count }, (_, k) => {
			const d = this.still ? (span * (k + 0.5)) / count : (this.time * speed + n * 57 + (k * cycle) / count) % cycle;
			const p = track.at(this.r * 0.85 + Math.min(d, span));
			return { ...p, d, fade: Math.max(0, Math.min(1, d / 14, (span - d) / 14)) };
		}).filter((p) => p.fade > 0);
	}

	protected logo(id: string, x: number, y: number, side: number, color: string) {
		const { ctx } = this;
		const icon = icons[id];
		ctx.save();
		ctx.translate(x - side / 2, y - side / 2);
		ctx.scale(side / icon.size, side / icon.size);
		ctx.fillStyle = color;
		ctx.fill(new Path2D(icon.path));
		ctx.restore();
	}

	protected label(id: string, x: number, y: number, font: string, ink: string, halo?: string) {
		const { ctx } = this;
		ctx.font = font;
		ctx.textAlign = 'center';
		ctx.textBaseline = 'top';
		if (halo) {
			ctx.lineWidth = 6;
			ctx.strokeStyle = halo;
			ctx.strokeText(labelOf(id), x, y);
		}
		ctx.fillStyle = ink;
		ctx.fillText(labelOf(id), x, y);
	}
}
