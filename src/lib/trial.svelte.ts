import { parts, tell, verdictsOf, type PartId, type Telling } from './harness.ts';

/** The harness run as a themed page shows it: four switches and what follows from them. */
export class Trial {
	on = $state<Record<PartId, boolean>>({ context: true, permissions: true, verification: true, evals: true });
	readonly parts: { id: PartId; name: string; text: string }[];
	readonly verdicts: string[];

	constructor(readonly telling: Telling) {
		this.parts = parts.map(({ id }) => ({ id, ...telling.parts[id] }));
		this.verdicts = verdictsOf(telling);
	}

	get result() {
		return tell(this.telling, this.on);
	}
	get missing() {
		return Object.values(this.on).filter((on) => !on).length;
	}
}
