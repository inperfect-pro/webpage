import { Painting, PAPER } from './ink-brush.ts';
import { landscape, type Clear, type Scene } from './ink-scenes.ts';
import { Stage } from './stage.ts';

/** A small painting that comes into being as the reader scrolls past, or simply once it is seen. */
export class Piece extends Stage {
	private scene?: Scene;
	private pace: 'scroll' | number = 'scroll';
	private painting?: Painting;
	private size = '';
	private shown = 0;
	private seen = false;
	private queued = 0;

	/** `pace` is the time it takes in seconds, or 'scroll' to follow the reader. */
	show(scene: Scene, pace: 'scroll' | number) {
		this.scene = scene;
		this.pace = pace;
	}

	/** Works out the marks, but only once somebody can see them. */
	protected override arrange() {
		const size = `${this.w}x${this.h}`;
		if (!this.seen || size === this.size || !this.scene || this.w < 4 || this.h < 4) return;
		this.size = size;
		this.painting = new Painting(this.scene(this.w, this.h, this.ctx.canvas), this.w, this.h);
	}

	override setVisible(visible: boolean) {
		this.seen = visible;
		if (visible) this.arrange();
		super.setVisible(visible);
		if (visible && this.still) this.refresh();
	}

	/** How far down the reader is. Ink that is on the paper stays there. */
	private get due() {
		if (this.pace !== 'scroll') return 1;
		const { top } = this.ctx.canvas.getBoundingClientRect();
		const view = innerHeight;
		return Math.max(0, Math.min(1, (view * 0.92 - top) / (this.h + view * 0.12)));
	}

	protected override step(dt: number) {
		super.step(dt);
		const fastest = this.pace === 'scroll' ? 0.55 : 1 / this.pace;
		this.shown = Math.max(this.shown, Math.min(this.due, this.shown + dt * fastest));
	}

	override refresh() {
		if (!this.painting) return;
		if (this.still) {
			// No motion: worked out between frames, and shown when it is finished.
			this.painting.advance(1, 12);
			cancelAnimationFrame(this.queued);
			if (!this.painting.done) this.queued = requestAnimationFrame(() => this.refresh());
			if (!this.painting.done) return;
		} else if (!this.painting.advance(this.shown) && this.time > 0) return;
		super.refresh();
	}

	protected draw() {
		this.painting?.draw(this.ctx);
	}

	/** The canvas is wiped when its size is set, even to the same size. */
	override resize(w: number, h: number) {
		if (`${w}x${h}` !== this.size) super.resize(w, h);
	}
}

/** The view at the top. It paints itself in a few seconds, and then only the mist moves. */
export class Landscape extends Stage {
	/** Where the words are, so that the hills can stay out of their way. */
	clear: () => Clear = () => ({ right: 0, bottom: 0 });
	private back?: Painting;
	private front?: Painting;
	private mist?: HTMLCanvasElement;
	private mistY = 0;
	private mistRise = 0;
	private queued = 0;
	private shown = 0;
	private size = '';

	again() {
		this.shown = 0;
		this.paint();
	}

	private paint() {
		const { back, front, mistY, mistRise } = landscape(this.w, this.h, this.clear());
		this.back = new Painting(back, this.w, this.h, Math.min(1.5, devicePixelRatio || 1));
		this.front = new Painting(front, this.w, this.h);
		this.mistY = mistY;
		this.mistRise = mistRise;
	}

	protected override arrange() {
		const size = `${this.w}x${this.h}`;
		if (size === this.size) return;
		this.size = size;
		this.paint();
	}

	/** New fonts can move the words, which moves the hills. */
	settle() {
		if (this.shown < 0.12 || this.still) {
			this.size = '';
			this.arrange();
			this.refresh();
		}
	}

	protected override step(dt: number) {
		super.step(dt);
		this.shown = Math.min(1, this.shown + dt / 8);
	}

	protected draw() {
		const p = this.still ? 1 : this.shown;
		this.back?.advance(p, 8);
		this.front?.advance(p, 8);
		if (this.still && !(this.back?.done && this.front?.done)) {
			cancelAnimationFrame(this.queued);
			this.queued = requestAnimationFrame(() => this.refresh());
			return;
		}
		this.back?.draw(this.ctx);
		this.drift();
		this.front?.draw(this.ctx);
	}

	private drift() {
		const { ctx, w, h } = this;
		const puff = (this.mist ??= cloud());
		for (let i = 0; i < 7; i++) {
			const wide = w * (0.42 + (i % 3) * 0.16) + 160;
			const high = Math.min(h * 0.14, this.mistRise * 0.4) * (0.75 + (i % 2) * 0.3);
			const span = w + wide;
			const x = ((((i * 0.37 + 0.12) * span + this.time * (7 + (i % 3) * 4) * (i % 2 ? 1 : -1)) % span) + span) % span;
			const y = this.mistY - this.mistRise * (0.05 + ((i * 0.24) % 0.95)) + Math.sin(this.time * 0.16 + i * 2) * 7;
			ctx.globalAlpha = 0.5 + (i % 3) * 0.14;
			ctx.drawImage(puff, x - wide, y - high / 2, wide, high);
		}
		ctx.globalAlpha = 1;
	}
}

function cloud() {
	const c = document.createElement('canvas');
	c.width = 256;
	c.height = 128;
	const ctx = c.getContext('2d')!;
	ctx.scale(1, 0.5);
	const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
	g.addColorStop(0, PAPER);
	g.addColorStop(0.4, `${PAPER}b8`);
	g.addColorStop(1, `${PAPER}00`);
	ctx.fillStyle = g;
	ctx.fillRect(0, 0, 256, 256);
	return c;
}
