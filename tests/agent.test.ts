import { describe, expect, it } from 'vitest';
import { record, techs } from '../src/lib/data/content.ts';
import { ask, complete, parse } from '../src/lib/themes/terminal-agent.ts';

describe('the terminal', () => {
	it('understands its commands', () => {
		expect(parse('run 2')).toMatchObject({ kind: 'run' });
		expect(parse('off permissions')).toEqual({ kind: 'switch', part: 'permissions', on: false });
		expect(parse('open linkedin')).toMatchObject({ kind: 'open', link: 'LinkedIn' });
		expect(parse('exit').kind).toBe('exit');
		expect(complete('har')).toBeTruthy();
	});
	it.each(record)('answers about $place from the record', ({ place, text }) => {
		expect(ask(`what did you do at ${place}?`).lines.join(' ')).toContain(text);
	});
	it.each(techs)('recognises $name', ({ name }) => {
		expect(ask(`do you know ${name}?`).lines.join(' ')).toContain(name);
	});
	it('says it is scripted, and copes with nonsense', () => {
		expect(ask('are you an AI?').lines.join(' ')).toMatch(/script|no model/i);
		expect(ask('qwxz blorp').lines.length).toBeGreaterThan(0);
	});
});
