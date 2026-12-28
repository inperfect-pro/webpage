import * as THREE from 'three';
import { groups, techs } from '../data/content.ts';
import { icons } from '../data/icons.ts';

/** Length of the street before it repeats, and how far ahead anything can be seen. */
const LOOP = 420;
const NIGHT = new THREE.Color('#1c0838');

const shared = /* glsl */ `
	uniform float uTravel;
	uniform float uTime;
	varying float vDepth;
	const float LOOP = ${LOOP.toFixed(1)};
	float along(float z, float speed) { return mod(z + uTravel * speed, LOOP) - LOOP + 24.0; }
	float rnd(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
`;
const haze = /* glsl */ `
	uniform vec3 uNight;
	vec3 fogged(vec3 c, float glow) {
		float f = smoothstep(40.0, 390.0, vDepth);
		vec3 far = mix(uNight, vec3(0.86, 0.12, 0.42), glow * 0.85);
		return mix(c, far, f);
	}
`;

/** A night flight down a wet street. Every billboard is one of the technologies. */
export class City {
	private renderer: THREE.WebGLRenderer;
	private scene = new THREE.Scene();
	private camera = new THREE.PerspectiveCamera(62, 1, 0.5, 600);
	private uniforms = { uTravel: { value: 0 }, uTime: { value: 0 }, uNight: { value: NIGHT } };
	private signs: { mesh: THREE.Group; z: number; seed: number }[] = [];
	private speed = 1;
	private boost = 0;
	private aim = { x: 0, y: 0 };
	private look = { x: 0, y: 0 };
	private frame = 0;
	private last = 0;
	private visible = true;
	private paused = false;

	/** Throws when the browser has no WebGL. */
	constructor(
		canvas: HTMLCanvasElement,
		private still: boolean
	) {
		this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
		this.renderer.setClearColor(NIGHT);
		this.camera.position.set(0, 15, 0);
		this.sky();
		this.towers();
		this.street();
		this.traffic();
		this.rain();
		this.billboards();
	}

	private material(vertexShader: string, fragmentShader: string, options: THREE.ShaderMaterialParameters = {}) {
		return new THREE.ShaderMaterial({
			uniforms: this.uniforms,
			vertexShader: shared + vertexShader,
			fragmentShader: shared + haze + fragmentShader,
			...options
		});
	}

	private add(object: THREE.Object3D) {
		// Shaders move things along the street, so three can't tell what is in view.
		object.frustumCulled = false;
		this.scene.add(object);
	}

	private sky() {
		const mesh = new THREE.Mesh(
			new THREE.PlaneGeometry(1400, 520),
			this.material(
				`varying vec2 vUv; void main() { vUv = uv; vDepth = 0.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
				`varying vec2 vUv;
				void main() {
					float y = (vUv.y - 0.5) * 520.0;
					vec3 c = mix(vec3(0.86, 0.12, 0.42), uNight, smoothstep(-10.0, 150.0, y));
					vec2 p = vec2((vUv.x - 0.5) * 1400.0, y - 52.0);
					float d = length(p);
					float bands = step(0.0, sin(p.y * 0.42 + uTime * 0.7) + 0.35 + p.y * 0.03);
					vec3 sun = mix(vec3(1.0, 0.16, 0.45), vec3(1.0, 0.86, 0.1), smoothstep(-55.0, 55.0, p.y));
					c = mix(c, sun, smoothstep(73.0, 71.5, d) * bands);
					c += vec3(1.0, 0.25, 0.5) * 0.35 * smoothstep(210.0, 60.0, d) * step(72.0, d);
					gl_FragColor = vec4(c, 1.0);
				}`,
				{ depthWrite: false }
			)
		);
		mesh.position.set(0, 0, -460);
		mesh.renderOrder = -1;
		this.add(mesh);
	}

	private towers() {
		const box = new THREE.BoxGeometry(1, 1, 1);
		box.translate(0, 0.5, 0);
		const geometry = new THREE.InstancedBufferGeometry();
		geometry.index = box.index;
		geometry.attributes = { ...box.attributes };
		const place: number[] = [];
		const size: number[] = [];
		const seeds: number[] = [];
		for (let row = 0; row < 5; row++)
			for (const side of [-1, 1])
				for (let z = 0; z < LOOP; z += 17) {
					const width = 11 + Math.random() * 9;
					place.push(side * (25 + row * 21 + Math.random() * 5), 0, z + Math.random() * 6);
					size.push(width, 18 + Math.random() ** 2 * 62 + row * 12, 10 + Math.random() * 6);
					seeds.push(Math.random());
				}
		geometry.setAttribute('aPlace', new THREE.InstancedBufferAttribute(new Float32Array(place), 3));
		geometry.setAttribute('aSize', new THREE.InstancedBufferAttribute(new Float32Array(size), 3));
		geometry.setAttribute('aSeed', new THREE.InstancedBufferAttribute(new Float32Array(seeds), 1));
		this.add(
			new THREE.Mesh(
				geometry,
				this.material(
					`attribute vec3 aPlace; attribute vec3 aSize; attribute float aSeed;
					varying vec2 vWall; varying float vSeed; varying float vUp; varying vec2 vEdge; varying float vHeight;
					void main() {
						vec3 p = position * aSize;
						vWall = abs(normal.x) > 0.5 ? vec2(p.z, p.y) : vec2(p.x, p.y);
						vEdge = abs(normal.x) > 0.5 ? vec2(position.z, aSize.z) : vec2(position.x, aSize.x);
						vUp = normal.y; vSeed = aSeed; vHeight = aSize.y;
						p.x += aPlace.x; p.z += along(aPlace.z, 1.0);
						vec4 view = modelViewMatrix * vec4(p, 1.0);
						vDepth = -view.z;
						gl_Position = projectionMatrix * view;
					}`,
					`varying vec2 vWall; varying float vSeed; varying float vUp; varying vec2 vEdge; varying float vHeight;
					void main() {
						vec2 grid = vWall / vec2(1.7, 2.3);
						vec2 cell = floor(grid);
						vec2 inside = fract(grid);
						float r = rnd(cell + floor(vSeed * 97.0));
						float on = step(0.6, r) * step(0.02, fract(r * 91.0 + uTime * 0.03));
						float pane = step(0.18, inside.x) * step(inside.x, 0.82) * step(0.25, inside.y) * step(inside.y, 0.75);
						// Far windows blur into an even glow, which also stops them shimmering.
						float fine = smoothstep(190.0, 70.0, vDepth);
						vec3 lamp = r > 0.93 ? vec3(1.0, 0.16, 0.43) : r > 0.84 ? vec3(0.1, 0.89, 1.0) : vec3(1.0, 0.78, 0.38);
						vec3 wall = mix(vec3(0.075, 0.03, 0.16), vec3(0.15, 0.06, 0.29), vSeed);
						vec3 neon = vSeed > 0.5 ? vec3(1.0, 0.16, 0.43) : vec3(0.1, 0.89, 1.0);
						vec3 c = wall + neon * 0.55 * exp(-vWall.y * 0.11);
						c += lamp * mix(0.13, on * pane * 0.95, fine) * step(vUp, 0.5);
						float edge = min(vEdge.x + 0.5, 0.5 - vEdge.x) * vEdge.y;
						c += neon * step(0.72, fract(vSeed * 13.0)) * smoothstep(0.34, 0.12, edge) * step(vUp, 0.5);
						c += neon * smoothstep(1.0, 0.2, vHeight - vWall.y) * step(0.45, fract(vSeed * 7.0)) * step(vUp, 0.5);
						gl_FragColor = vec4(fogged(c, exp(-vWall.y * 0.018)), 1.0);
					}`
				)
			)
		);
	}

	private street() {
		const plane = new THREE.PlaneGeometry(320, LOOP + 60, 1, 1);
		plane.rotateX(-Math.PI / 2);
		plane.translate(0, 0, -LOOP / 2);
		this.add(
			new THREE.Mesh(
				plane,
				this.material(
					`varying vec3 vAt; void main() { vAt = position; vec4 view = modelViewMatrix * vec4(position, 1.0); vDepth = -view.z; gl_Position = projectionMatrix * view; }`,
					`varying vec3 vAt;
					void main() {
						float z = vAt.z - uTravel;
						float x = abs(vAt.x);
						vec3 c = vec3(0.05, 0.02, 0.11);
						// Neon smeared across wet asphalt, rippling where the rain lands
						float ripple = sin(z * 1.7 + sin(vAt.x * 2.3) * 2.0) * 0.5 + sin(z * 0.41 + vAt.x) * 0.9;
						float lane = floor((vAt.x + ripple) / 3.1);
						float r = rnd(vec2(lane, floor(z / 26.0)));
						vec3 neon = r > 0.66 ? vec3(1.0, 0.16, 0.43) : r > 0.33 ? vec3(0.1, 0.89, 1.0) : vec3(1.0, 0.85, 0.1);
						float smear = sin(fract(z / 26.0) * 3.1416);
						c += neon * smear * smear * step(0.25, fract(r * 7.0)) * (0.1 + 0.3 * smoothstep(4.0, 19.0, x));
						c += vec3(0.99, 0.93, 0.04) * step(x, 0.16) * step(0.5, fract(z / 9.0));
						c += vec3(0.1, 0.89, 1.0) * smoothstep(0.3, 0.1, abs(x - 13.0));
						gl_FragColor = vec4(fogged(c, 0.85), 1.0);
					}`
				)
			)
		);
	}

	private traffic() {
		const box = new THREE.BoxGeometry(1, 1, 1);
		const geometry = new THREE.InstancedBufferGeometry();
		geometry.index = box.index;
		geometry.attributes = { ...box.attributes };
		const place: number[] = [];
		const kind: number[] = [];
		for (let i = 0; i < 90; i++) {
			const oncoming = i % 2 === 0;
			const flying = i % 3 !== 0;
			const lane = (oncoming ? -1 : 1) * (3.5 + Math.random() * 7);
			place.push(lane, flying ? 9 + Math.floor(Math.random() * 5) * 6 : 0.9, Math.random() * LOOP);
			kind.push(oncoming ? 2.1 + Math.random() * 0.5 : 0.35 + Math.random() * 0.25);
		}
		geometry.setAttribute('aPlace', new THREE.InstancedBufferAttribute(new Float32Array(place), 3));
		geometry.setAttribute('aSpeed', new THREE.InstancedBufferAttribute(new Float32Array(kind), 1));
		this.add(
			new THREE.Mesh(
				geometry,
				this.material(
					`attribute vec3 aPlace; attribute float aSpeed; varying float vSpeed; varying vec3 vIn;
					void main() {
						vSpeed = aSpeed; vIn = position;
						vec3 p = position * (aSpeed > 1.0 ? vec3(0.9, 0.26, 9.0) : vec3(1.1, 0.26, 5.0));
						p += vec3(aPlace.x, aPlace.y + sin(uTime + aPlace.z) * 0.3, along(aPlace.z, aSpeed));
						vec4 view = modelViewMatrix * vec4(p, 1.0);
						vDepth = -view.z;
						gl_Position = projectionMatrix * view;
					}`,
					`varying float vSpeed; varying vec3 vIn;
					void main() {
						bool oncoming = vSpeed > 1.0;
						float tail = oncoming ? vIn.z + 0.5 : 0.5 - vIn.z;
						tail = oncoming ? tail : 1.0 - tail;
						vec3 c = oncoming ? vec3(0.8, 0.97, 1.0) : vec3(1.0, 0.1, 0.25);
						gl_FragColor = vec4(c, tail * tail * smoothstep(380.0, 160.0, vDepth));
					}`,
					{ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }
				)
			)
		);
	}

	private rain() {
		const drops: number[] = [];
		const ends: number[] = [];
		for (let i = 0; i < 1100; i++) {
			const at = [(Math.random() - 0.5) * 70, Math.random() * 50, -Math.random() * 90];
			drops.push(...at, ...at);
			ends.push(0, 1);
		}
		const geometry = new THREE.BufferGeometry();
		geometry.setAttribute('position', new THREE.Float32BufferAttribute(drops, 3));
		geometry.setAttribute('aEnd', new THREE.Float32BufferAttribute(ends, 1));
		this.add(
			new THREE.LineSegments(
				geometry,
				this.material(
					`attribute float aEnd; varying float vEnd;
					void main() {
						vEnd = aEnd;
						vec3 p = position;
						p.y = mod(p.y - uTime * 42.0, 50.0) - 6.0 + aEnd * 1.5;
						p.z = -mod(-p.z - uTravel, 90.0) - aEnd * 0.35;
						vec4 view = modelViewMatrix * vec4(p, 1.0);
						vDepth = -view.z;
						gl_Position = projectionMatrix * view;
					}`,
					`varying float vEnd; void main() { gl_FragColor = vec4(0.7, 0.85, 1.0, vEnd * 0.42); }`,
					{ transparent: true, depthWrite: false }
				)
			)
		);
	}

	private billboards() {
		// The agent tools first, then one from each other group in turn.
		const chosen = [...techs].sort((a, b) => Number(b.group === 'agents') - Number(a.group === 'agents')).slice(0, 10);
		const others = techs.filter((t) => !chosen.includes(t));
		for (let i = 0; i < 10; i++) chosen.push(others[Math.floor((i * others.length) / 10)]);
		chosen.forEach((tech, i) => {
			const color = groups.find((g) => g.id === tech.group)!.color;
			const texture = new THREE.CanvasTexture(neonSign(icons[tech.id], tech.name, color));
			texture.colorSpace = THREE.SRGBColorSpace;
			texture.anisotropy = 4;
			const face = new THREE.Mesh(
				new THREE.PlaneGeometry(9, 13.5),
				new THREE.MeshBasicMaterial({ map: texture, transparent: true, side: THREE.DoubleSide })
			);
			const halo = new THREE.Mesh(
				new THREE.PlaneGeometry(24, 28),
				new THREE.MeshBasicMaterial({
					map: glow(color),
					transparent: true,
					depthWrite: false,
					blending: THREE.AdditiveBlending,
					opacity: 0.55
				})
			);
			halo.position.z = -0.3;
			const mesh = new THREE.Group();
			mesh.add(halo, face);
			const side = i % 2 ? 1 : -1;
			mesh.position.set(side * 14.5, 12 + ((i * 7) % 5) * 3.6, 0);
			mesh.rotation.y = -side * 0.42;
			this.signs.push({ mesh, z: (i / 20) * LOOP, seed: Math.random() * 10 });
			this.scene.add(mesh);
		});
	}

	resize(w: number, h: number) {
		this.renderer.setPixelRatio(Math.min(1.75, devicePixelRatio || 1));
		this.renderer.setSize(w, h, false);
		this.camera.aspect = w / h;
		// Keep the street about as wide on a phone as on a desktop.
		this.camera.fov = Math.min(84, Math.max(56, 78 - this.camera.aspect * 13));
		// Lift the horizon clear of the text at the bottom.
		this.camera.setViewOffset(w, h, 0, h * 0.13, w, h);
		this.camera.updateProjectionMatrix();
		this.draw();
	}

	steer(x: number, y: number) {
		this.aim = { x, y };
	}

	/** Scrolling pushes the throttle. */
	push(amount: number) {
		this.boost = Math.min(3.5, this.boost + amount);
	}

	start() {
		if (this.frame || this.still || this.paused || !this.visible) return;
		this.last = performance.now();
		const tick = (now: number) => {
			this.frame = requestAnimationFrame(tick);
			this.step(Math.min(0.05, (now - this.last) / 1000));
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

	destroy() {
		this.stop();
		this.scene.traverse((o) => {
			if (!(o instanceof THREE.Mesh || o instanceof THREE.LineSegments)) return;
			o.geometry.dispose();
			const material = o.material as THREE.Material & { map?: THREE.Texture };
			material.map?.dispose();
			material.dispose();
		});
		this.renderer.dispose();
	}

	private step(dt: number) {
		this.boost *= Math.exp(-1.6 * dt);
		this.speed = 1 + this.boost;
		this.uniforms.uTime.value += dt;
		this.uniforms.uTravel.value += dt * 15 * this.speed;
		const ease = 1 - Math.exp(-3 * dt);
		this.look.x += (this.aim.x - this.look.x) * ease;
		this.look.y += (this.aim.y - this.look.y) * ease;
	}

	private draw() {
		const time = this.uniforms.uTime.value;
		const travel = this.uniforms.uTravel.value;
		for (const s of this.signs) {
			s.mesh.position.z = ((s.z + travel) % LOOP) - LOOP + 24;
			const depth = -s.mesh.position.z;
			const far = 1 - Math.min(1, Math.max(0, (depth - 150) / 220));
			// A tube that is about to go: mostly steady, now and then a stutter
			const stutter = Math.sin(time * 1.3 + s.seed) > 0.985 && Math.sin(time * 60) > 0 ? 0.35 : 1;
			const [halo, face] = s.mesh.children as THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>[];
			halo.material.opacity = 0.55 * far * stutter;
			face.material.opacity = far * (0.6 + 0.4 * stutter);
		}
		this.camera.position.x = this.look.x * 5 + Math.sin(time * 0.35) * 1.2;
		this.camera.position.y = 15 - this.look.y * 5 + Math.sin(time * 0.5) * 0.6;
		this.camera.rotation.set(-this.look.y * 0.05, -this.look.x * 0.12, -this.look.x * 0.05);
		this.renderer.render(this.scene, this.camera);
	}
}

function neonSign(icon: { size: number; path: string }, name: string, color: string) {
	const canvas = document.createElement('canvas');
	canvas.width = 256;
	canvas.height = 384;
	const ctx = canvas.getContext('2d')!;
	ctx.fillStyle = '#120524';
	ctx.fillRect(0, 0, 256, 384);
	ctx.strokeStyle = color;
	ctx.shadowColor = color;
	ctx.shadowBlur = 18;
	ctx.lineWidth = 7;
	ctx.strokeRect(14, 14, 228, 356);
	ctx.save();
	ctx.translate(58, 66);
	ctx.scale(140 / icon.size, 140 / icon.size);
	ctx.fillStyle = color;
	ctx.fill(new Path2D(icon.path));
	ctx.restore();
	ctx.fillStyle = '#fff';
	ctx.textAlign = 'center';
	const words = name.length > 11 ? name.split(' ') : [name];
	let size = 46;
	ctx.font = `700 ${size}px Tektur, sans-serif`;
	const widest = Math.max(...words.map((w) => ctx.measureText(w).width));
	size = Math.min(46, (46 * 200) / widest);
	ctx.font = `700 ${size}px Tektur, sans-serif`;
	words.forEach((w, i) => ctx.fillText(w, 128, 296 + (i - (words.length - 1) / 2) * size * 1.05 + size * 0.3));
	return canvas;
}

function glow(color: string) {
	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = 64;
	const ctx = canvas.getContext('2d')!;
	const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 32);
	g.addColorStop(0, color);
	g.addColorStop(1, '#000');
	ctx.fillStyle = g;
	ctx.fillRect(0, 0, 64, 64);
	const texture = new THREE.CanvasTexture(canvas);
	texture.colorSpace = THREE.SRGBColorSpace;
	return texture;
}
