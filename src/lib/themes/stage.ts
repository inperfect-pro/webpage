import type { Scenario } from '../data/content.ts';

/** A canvas that animates while it is on screen, or draws single frames with reduced motion. */
export abstract class Stage {
	protected ctx: CanvasRenderingContext2D;
	protected w = 1;
	protected h = 1;
	protected time = 0;
	private frame = 0;
	private last = 0;

	constructor(
		private canvas: HTMLCanvasElement,
		protected still: boolean
	) {
		this.ctx = canvas.getContext('2d')!;
	}

	protected abstract draw(): void;
	protected step(dt: number) {
		this.time += dt;
	}
	/** Called with the new size already set. */
	protected arrange() {}

	resize(w: number, h: number) {
		const dpr = Math.min(2, devicePixelRatio || 1);
		this.canvas.width = Math.round(w * dpr);
		this.canvas.height = Math.round(h * dpr);
		this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		this.w = w;
		this.h = h;
		this.arrange();
		this.refresh();
	}

	refresh() {
		this.ctx.clearRect(0, 0, this.w, this.h);
		this.draw();
	}

	setVisible(visible: boolean) {
		cancelAnimationFrame(this.frame);
		if (!visible || this.still) return;
		this.last = performance.now();
		const tick = (now: number) => {
			this.frame = requestAnimationFrame(tick);
			this.step(Math.min(0.04, (now - this.last) / 1000));
			this.last = now;
			this.refresh();
		};
		this.frame = requestAnimationFrame(tick);
	}

	destroy() {
		cancelAnimationFrame(this.frame);
	}
}

export interface Link {
	from: string;
	to: string;
	/** Part of the step being told right now. */
	live: boolean;
	/** 0 to 1: how much of the link has been laid. */
	laid: number;
	/** Whether it should be laid by now. */
	due: boolean;
}

/** A picture of one scenario that comes together step by step. */
export abstract class SystemStage extends Stage {
	protected scenario!: Scenario;
	protected links: Link[] = [];
	/** 0 to 1 for every node: how far it has woken up. */
	protected awake = new Map<string, number>();
	private due = new Set<string>();
	protected hot = new Set<string>();

	/** `reached` counts steps from 0. Null shows the finished system, with everything moving. */
	tell(scenario: Scenario, reached: number | null) {
		const fresh = scenario !== this.scenario;
		this.scenario = scenario;
		const all = scenario.layers.flat();
		const now = reached === null ? all : (scenario.steps[reached]?.lights ?? (reached < 0 ? [] : all));
		const past = reached === null ? all : scenario.steps.slice(0, reached + 1).flatMap((s) => s.lights);
		this.hot = new Set(now);
		this.due = new Set([...past, ...now]);
		if (fresh) {
			this.awake = new Map(all.map((id) => [id, reached === null ? 1 : 0]));
			this.links = scenario.edges.map(([from, to]) => ({ from, to, live: false, laid: reached === null ? 1 : 0, due: false }));
			if (this.w > 1) this.arrange();
		}
		const last = reached === null || reached >= scenario.steps.length;
		for (const l of this.links) {
			l.due = last || (this.due.has(l.from) && this.due.has(l.to));
			l.live = l.due && (this.hot.has(l.from) || this.hot.has(l.to));
		}
		if (this.still) {
			for (const l of this.links) l.laid = l.due ? 1 : 0;
			for (const id of all) this.awake.set(id, this.due.has(id) ? 1 : 0);
			if (this.w > 1) this.refresh();
		}
	}

	protected override step(dt: number) {
		super.step(dt);
		for (const l of this.links) l.laid = Math.max(0, Math.min(1, l.laid + (l.due ? dt / 0.9 : -dt * 3)));
		for (const [id, v] of this.awake) this.awake.set(id, v + ((this.due.has(id) ? 1 : 0) - v) * (1 - Math.exp(-5 * dt)));
	}
}

/** A line cut into short straight pieces, so things can travel along it at an even pace. */
export class Track {
	readonly length: number;
	private marks: number[] = [0];
	constructor(readonly points: { x: number; y: number }[]) {
		let sum = 0;
		for (let i = 1; i < points.length; i++) {
			sum += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
			this.marks.push(sum);
		}
		this.length = sum;
	}

	at(distance: number) {
		const d = Math.max(0, Math.min(this.length, distance));
		let i = 1;
		while (i < this.marks.length - 1 && this.marks[i] < d) i++;
		const [a, b] = [this.points[i - 1], this.points[i]];
		const t = (d - this.marks[i - 1]) / (this.marks[i] - this.marks[i - 1] || 1);
		return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, angle: Math.atan2(b.y - a.y, b.x - a.x) };
	}

	/** Adds the stretch between two distances to the current path. */
	trace(ctx: CanvasRenderingContext2D, from: number, to: number) {
		const start = this.at(from);
		const end = this.at(to);
		ctx.moveTo(start.x, start.y);
		this.points.forEach((p, i) => {
			if (this.marks[i] > from && this.marks[i] < to) ctx.lineTo(p.x, p.y);
		});
		ctx.lineTo(end.x, end.y);
	}
}
