import { icons } from '../data/icons.ts';

/** One letter per pixel. A dot is see-through. */
const colors: Record<string, string> = {
	k: '#14121f',
	w: '#ffffff',
	W: '#b9c4de',
	// Hair, skin, shirt, trousers and backpack of the engineer
	h: '#4a3024',
	s: '#f4bd92',
	d: '#cf8a5f',
	r: '#e03a3a',
	b: '#e3efff',
	B: '#8fb0ea',
	n: '#2c3470',
	o: '#f58220',
	O: '#b5482a',
	y: '#fcc419',
	Y: '#c98a00',
	// Bugs
	m: '#d92b62',
	M: '#8f1640',
	p: '#5b2a78',
	// Plants, wood, fire
	g: '#3cb043',
	G: '#1f7a2e',
	t: '#8a5a30',
	f: '#f0502a',
	c: '#53e0d4',
	C: '#cfe6ff',
	a: '#3f7de0',
	A: '#2455ad',
	e: '#f3e3b8',
	E: '#cdb27a'
};

export type Sprite = readonly string[];

const head = [
	'....kkkkkkk.....',
	'...khhhhhhhk....',
	'..khhhhhhhhhk...',
	'..khhhhhhsssk...',
	'..khhsssssssk...',
	'..khssssksksk...',
	'..kdssssksksk...',
	'..kdssssssssk...',
	'...kdssssrrk....',
	'....kkssskk.....'
];
const torso = [
	'.kkkkbbbbbk.....',
	'kooOkbbbbbbk....',
	'koooObbBbbbbk...',
	'kyooObbBbbkssk..',
	'koooObbBBBBssk..',
	'kOOOkbbbbbkkk...',
	'.kkkkBBBBBk.....'
];
const body = [...head, ...torso];

export const engineer = {
	stand: [...body, '....knnnnnk.....', '....knnknnk.....', '....knnknnk.....', '....kwwkwwwk....', '....kkkkkkkk....'],
	run: [
		[...body, '....knnnnnnk....', '...knnnkknnnk...', '..knnnk..knnnk..', '.kwwkk....kwwwk.', '.kkkk.....kkkkk.'],
		[...body, '....knnnnnk.....', '....knnnnnk.....', '.....knnnk......', '.....kwwwwk.....', '.....kkkkkk.....']
	],
	jump: [...body, '...knnnnnnnk....', '..knnnkknnnnk...', '.kwwkk..kknnwk..', '.kkkk.....kwwk..', '...........kk...']
} satisfies Record<string, Sprite | Sprite[]>;

const shell = [
	'.k..k...........',
	'..k.k.kkkkkk....',
	'..kkkkmmmmmmkk..',
	'.kpppkmmMmmmmmk.',
	'kpwkpkmmmmMmmmMk',
	'kpwkpkmMmmmmmMMk',
	'kppppkmmmmmMmMMk',
	'.kkkkMMMMMMMMMk.',
	'..k.kkkkkkkkkk..'
];
export const bug: Sprite[] = [
	[...shell, '..k..k..k..k.k..'],
	[...shell, '.k..k..k..k...k.']
];

export const coin: Sprite[] = [
	['..kkkk..', '.kyyyyk.', 'kyywwyyk', 'kyywYyyk', 'kyywYyyk', 'kyywYyyk', 'kyywYyyk', 'kyyYYyyk', '.kyyyyk.', '..kkkk..'],
	['...kk...', '..kyyk..', '.kywyyk.', '.kywYyk.', '.kywYyk.', '.kywYyk.', '.kywYyk.', '.kyyYyk.', '..kyyk..', '...kk...'],
	['...kk...', '..kyYk..', '..kyYk..', '..kyYk..', '..kyYk..', '..kyYk..', '..kyYk..', '..kyYk..', '..kyYk..', '...kk...']
];
export const pip: Sprite = ['.kkkk.', 'kywyyk', 'kywYyk', 'kywYyk', 'kyyYyk', '.kkkk.'];

export const todo: Sprite = [
	'kkkkkkkkkkkkkkkkkkk',
	'keeeeeeeeeeeeeeeeek',
	'kekkkekkkekkeekkkek',
	'keekeekekekekekekek',
	'keekeekekekekekekek',
	'keekeekekekekekekek',
	'keekeekkkekkeekkkek',
	'kEEEEEEEEEEEEEEEEEk',
	'kkkkkkkkkkkkkkkkkkk'
];
export const tick: Sprite = ['.......kk.', '......kwwk', '.kk..kwwk.', 'kwwkkwwk..', '.kwwwwk...', '..kwwk....', '...kk.....'];

export const robot: Sprite = [
	'.......kk.......',
	'......kyyk......',
	'.......kk.......',
	'..kkkkkkkkkkkk..',
	'.kwwwwwwwwwwwwk.',
	'.kwkkkkkkkkkkwk.',
	'.kwkkcckkcckkwk.',
	'.kwkkcckkcckkwk.',
	'.kwkkkkkkkkkkwk.',
	'.kwkkkcccckkkwk.',
	'.kWWWWWWWWWWWWk.',
	'..kkkkkkkkkkkk..',
	'...kwwwwwwwwk...',
	'.kkkwwryywwwkkk.',
	'kwwkwwwwwwwwkwwk',
	'kwwkWWWWWWWWkwwk',
	'.kk.kkkkkkkk.kk.',
	'....kwwkkwwk....',
	'....kkkkkkkk....'
];

/** The four pieces of equipment in the battle, by part of the harness. */
export const gear: Record<'context' | 'permissions' | 'verification' | 'evals', Sprite> = {
	context: [
		'kkkkkkkkkkkk',
		'keeeEeeeeEek',
		'kereEeeeeEek',
		'keerEegeeEek',
		'keeeErggeEek',
		'keeeEereeEek',
		'kegeEeereEek',
		'kggeEeeerEek',
		'keeeEeeeeErk',
		'keeeEeeeeEek',
		'kkkkkkkkkkkk'
	],
	permissions: [
		'..kkkkkkkk..',
		'.koooooooOk.',
		'koooooooooOk',
		'koowwoowwoOk',
		'koowwoowwoOk',
		'koowwoowwoOk',
		'koowwoowwoOk',
		'koowwoowwoOk',
		'koooooooooOk',
		'.kOOOOOOOOk.',
		'..kkkkkkkk..'
	],
	verification: [
		'kkkkkkkkkkkk',
		'kwwwwwwwwwwk',
		'kwaaaaAAAAwk',
		'kwaaaaAAAAwk',
		'kwaaayyAAAwk',
		'kwaaayyAAAwk',
		'kwaaaaAAAAwk',
		'.kwaaaAAAwk.',
		'..kwaaAAwk..',
		'...kwwwwk...',
		'....kkkk....'
	],
	evals: [
		'...kkkkkk...',
		'.kkrrrrrrkk.',
		'.krrwwwwrrk.',
		'krrwwwwwwrrk',
		'krwwwrrwwwrk',
		'krwwrrrrwwrk',
		'krwwwrrwwwrk',
		'krrwwwwwwrrk',
		'.krrwwwwrrk.',
		'.kkrrrrrrkk.',
		'...kkkkkk...'
	]
};
export const heart: Sprite = ['.kk...kk.', 'krrk.krrk', 'krwrkrrrk', 'krrrrrrrk', '.krrrrrk.', '..krrrk..', '...krk...', '....k....'];

export const tree: Sprite = [
	'....kkkk....',
	'..kkggggkk..',
	'.kggGggggGk.',
	'kgggggGggggk',
	'kgGggggggGgk',
	'kggggGgggggk',
	'kGgggggggGGk',
	'.kGGggggGGk.',
	'..kkGGGGkk..',
	'....kttk....',
	'....kttk....',
	'....kttk....'
];
export const cactus: Sprite = [
	'...kkkk....',
	'..kggGgk...',
	'..kggGgk.k.',
	'.kkggGgkkgk',
	'kgkggGgkkgk',
	'kgkggGgkkgk',
	'kggggGggggk',
	'.kkggGgkkk.',
	'..kggGgk...',
	'..kggGgk...',
	'..kggGgk...'
];
export const fish: Sprite = [
	'k...kkkkk...',
	'kk.koooook..',
	'kokoooookwk.',
	'kooooooooook',
	'kokOOOOooook',
	'kk.kOOOOkk..',
	'k...kkkk....'
];
export const cloud: Sprite = [
	'......wwwww.........',
	'....wwwwwwwww.www...',
	'..wwwwwwwwwwwwwwww..',
	'.wwwwwwwwwwwwwwwwww.',
	'wwwwwwwwwwwwwwwwwwww',
	'.CCCCCCCCCCCCCCCCCC.'
];
export const torch: Sprite = [
	'...f....',
	'..ff.f..',
	'.fffff..',
	'.ffyff..',
	'.fywyf..',
	'..fyf...',
	'.kkkkk..',
	'.ktttk..',
	'..ktk...',
	'..ktk...',
	'..kkk...'
];

/** The same pixels as SVG paths, one per colour, for use in the page. */
export function outline(rows: Sprite) {
	const paths = new Map<string, string>();
	rows.forEach((row, y) => {
		for (let x = 0; x < row.length; ) {
			let end = x + 1;
			while (row[end] === row[x]) end++;
			const c = colors[row[x]];
			if (c) paths.set(c, `${paths.get(c) ?? ''}M${x} ${y}h${end - x}v1h${x - end}z`);
			x = end;
		}
	});
	return [...paths].map(([fill, d]) => ({ fill, d }));
}

const cache = new Map<string, HTMLCanvasElement>();
function kept(key: string, w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
	let c = cache.get(key);
	if (!c) {
		c = document.createElement('canvas');
		c.width = w;
		c.height = h;
		draw(c.getContext('2d', { willReadFrequently: true })!);
		cache.set(key, c);
	}
	return c;
}

/** Draws a sprite with its top left corner at a whole pixel. */
export function paint(ctx: CanvasRenderingContext2D, rows: Sprite, x: number, y: number) {
	const c = kept(rows.join(), rows[0].length, rows.length, (g) => {
		for (const { fill, d } of outline(rows)) {
			g.fillStyle = fill;
			g.fill(new Path2D(d));
		}
	});
	ctx.drawImage(c, Math.round(x), Math.round(y));
}

/** A logo in hard pixels: each one is either filled or empty. */
export function mark(ctx: CanvasRenderingContext2D, id: string, x: number, y: number, side: number, color: string) {
	const c = kept(`${id} ${side} ${color}`, side, side, (g) => {
		g.save();
		g.scale(side / icons[id].size, side / icons[id].size);
		g.fillStyle = color;
		g.fill(new Path2D(icons[id].path));
		g.restore();
		const image = g.getImageData(0, 0, side, side);
		for (let i = 3; i < image.data.length; i += 4) image.data[i] = image.data[i] > 105 ? 255 : 0;
		g.putImageData(image, 0, 0);
	});
	ctx.drawImage(c, Math.round(x), Math.round(y));
}

/** A block with a lit and a shaded edge. */
export function block(ctx: CanvasRenderingContext2D, x: number, y: number, side: number, face: string, light: string, shade: string) {
	const rect = (color: string, a: number, b: number, w: number, h: number) => {
		ctx.fillStyle = color;
		ctx.fillRect(Math.round(x) + a, Math.round(y) + b, w, h);
	};
	rect('#14121f', 0, 0, side, side);
	rect(shade, 1, 1, side - 2, side - 2);
	rect(light, 1, 1, side - 3, side - 3);
	rect(face, 2, 2, side - 4, side - 4);
}

/** White letters with a black edge. The font's own grid is 8 pixels high. */
export function words(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size = 8, color = '#fff') {
	ctx.font = `${size}px 'Press Start 2P'`;
	ctx.textBaseline = 'top';
	ctx.textAlign = 'left';
	const left = Math.round(x - (text.length * size) / 2);
	const top = Math.round(y);
	ctx.fillStyle = '#14121f';
	for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) ctx.fillText(text, left + a, top + b);
	ctx.fillStyle = color;
	ctx.fillText(text, left, top);
}

/** A small picture that is drawn first and then blown up with hard edges. */
export class Grid {
	private canvas = document.createElement('canvas');
	readonly ctx = this.canvas.getContext('2d')!;
	w = 1;
	h = 1;
	px = 1;

	fit(w: number, h: number, px: number) {
		this.px = px;
		this.canvas.width = this.w = Math.max(1, Math.ceil(w / px));
		this.canvas.height = this.h = Math.max(1, Math.ceil(h / px));
	}

	show(screen: CanvasRenderingContext2D) {
		screen.imageSmoothingEnabled = false;
		screen.drawImage(this.canvas, 0, 0, this.w * this.px, this.h * this.px);
	}
}

/** Rows of pixels as a CSS background that can repeat. */
export function tile(rows: Sprite, px: number, room = { left: 0, right: 0 }) {
	const w = room.left + rows[0].length + room.right;
	const art = outline(rows)
		.map((p) => `<path fill="${p.fill}" d="${p.d}"/>`)
		.join('');
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w * px}" height="${rows.length * px}" viewBox="${-room.left} 0 ${w} ${rows.length}" shape-rendering="crispEdges">${art}</svg>`;
	return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
