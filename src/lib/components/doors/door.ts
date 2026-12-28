/** `slide` doors draw two halves, `left` and `right`. The others draw one `leaf`. */
export type DoorPart = 'frame' | 'hole' | 'leaf' | 'left' | 'right';

export interface DoorKind {
	/** On hinges, apart like a lift, or up like a hatch. */
	opens: 'swing' | 'slide' | 'lift';
	/** The light that falls on the floor in front of the door. */
	glow: string;
	/** Where the opening starts, if not 7% from the top. */
	top?: string;
	/** The rounding of the opening, for arches and hatches. */
	radius?: string;
}
