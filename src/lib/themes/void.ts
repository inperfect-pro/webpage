import { techs } from '../data/content.ts';
import type { PartId } from '../harness.ts';

/**
 * The roast behind the vortex. The jobs and numbers are the ones in the
 * track record. Everything else is abuse.
 */

/** One for each entry of `record`, oldest first, because that is how the wheel turns. */
export const jobs: { years: string; short: string; roast: string }[] = [
	{
		years: '2015 to 2018',
		short: 'Reactors',
		roast:
			'He starts out in 2015, and somebody lets him near nuclear facilities. More than twenty of them! With a CRM. Customer relationship management, for a reactor. What’s the relationship? “Please don’t melt.” And none of them did, which is still the best review he’s ever had.'
	},
	{
		years: '2018 to 2021',
		short: 'Signatures',
		roast:
			'Then it’s electronic signatures. Three years of work so that people can agree to things they haven’t read, faster. He starts an architects’ guild. A guild! No robes, no candles, just grown men and women fighting over which way an arrow points. Then he leads R&D, which is where you put a man when you want him to be wrong on a budget.'
	},
	{
		years: '2021',
		short: 'Shopping',
		roast:
			'Next, online shopping. He builds a framework that makes launching in a new language 40% faster. This is a Polish speaker. Seven grammatical cases, words with no vowels in sight, and he looks up and says: you know what we need? More languages. Quicker.'
	},
	{
		years: '2022',
		short: 'Microservices',
		roast:
			'Then he leads five people into an old shopping system, and they cut parts of it into microservices. You know what microservices are? It’s the same mess, with a network in it. You had one big problem you could see. Now you’ve got forty little ones, and they phone each other at night.'
	},
	{
		years: '2022 to 2025',
		short: 'Crypto',
		roast:
			'Three years on a crypto exchange. His part? Guaranteed delivery of transaction alerts. Not guaranteed money. Guaranteed alerts! You could lose the house, the car and the dog, and thanks to this man, you’d be the first to know.'
	},
	{
		years: '2025 to 2026',
		short: 'Agents',
		roast:
			'And now it’s AI. He builds an agent for the support desk, and tickets drop by 30%. Big applause. Nobody asks about the other 70. I’ve met the other 70. They’re down here. They’ve got seats at the front.'
	}
];

export const rack = [
	{ from: 0, title: 'Java developer', text: 'He came in like this. Compact. Fits in a meeting room.' },
	{ from: 25, title: 'Senior Java developer', text: 'Senior! On the bus, that gets you a discount. Here it gets you the bug nobody else wants.' },
	{ from: 50, title: 'Staff Engineer', text: 'Staff. Like the canteen. You’re the staff now. Be proud.' },
	{ from: 75, title: 'Principal Engineer', text: 'There it is. Longer title, same trousers. And the same null pointer.' }
];

export const phrases = [
	{ said: 'Technical debt', truth: 'Debt is when you plan to pay it back.' },
	{ said: 'Legacy code', truth: 'Code whose author got out alive.' },
	{ said: 'A two-week sprint', truth: 'He’s been sprinting for over a decade. That’s not a sprint. Something is chasing him.' },
	{ said: 'It works on my machine', truth: 'Nobody asked. Nobody has ever met your machine.' },
	{ said: 'The model hallucinated', truth: 'It made something up, sounded sure and took no blame. You’ve built a consultant.' },
	{ said: 'Eventually consistent', truth: 'So is a stopped clock.' }
];

/** Said as the pile grows. `from` is the number of tools on him. */
export const pile = [
	{ from: 0, text: 'Comfortable? That won’t last.' },
	{ from: 1, text: 'He says he’s used that one in production. They all say that.' },
	{ from: 8, text: 'Now he’s explaining that it’s about the right tool for the job.' },
	{ from: 16, text: 'Java, JavaScript and TypeScript. Three names, and two of them aren’t related.' },
	{ from: 24, text: 'That sound was a rib, or the build.' },
	{ from: 32, text: 'He can’t breathe, but he can still recommend a framework.' },
	{ from: techs.length, text: 'And there you have it, folks. Full stack.' }
];

export const straps: Record<PartId, string> = {
	context: 'He’s only told what he needs to know. He doesn’t need to know what year it is.',
	permissions: 'He may look at the exit. Read-only.',
	verification: 'He says he’s sorry. We’re checking that against the logs.',
	evals: 'Same questions every night, and we keep the scores. It’s not going up.'
};

/** It starts again at 03:14, because it always does. */
export const alerts = [
	{ at: '03:14', text: 'Disk full. It’s the logs. The logs say the disk is full.' },
	{ at: '03:15', text: 'The certificate expired. The reminder was on the server with the certificate.' },
	{ at: '03:16', text: 'Somebody replied to all. Somebody replied to all to say stop replying to all.' },
	{ at: '03:17', text: 'The build is green. Nobody knows why. Don’t touch it.' },
	{ at: '03:18', text: 'Monitoring is down. On the bright side, everything looks fine.' },
	{ at: '03:19', text: 'Your temporary fix has turned five. It would like a cake.' },
	{ at: '03:20', text: 'It isn’t DNS.' },
	{ at: '03:21', text: 'It was DNS.' }
];

/** What each course leaves behind. */
export const courses = [
	'Lesson one: how to use the pause button. Forty minutes. He took notes.',
	'Lesson two: installing everything. The video is two years old, and every version has moved. He learned three new error messages. That’s the most he’ll learn all week.',
	'Now build a to-do app. It’s his ninth. “Finish the course” isn’t on any of them.',
	'Six services, a queue and a gateway, all to say hello to one user. He took that one straight to work.',
	'The complete guide to AI. Complete! It was out of date before the man had finished saying hello.',
	'He watched the last ten hours at double speed. Now he knows nothing, but faster.',
	'And you get a certificate. It proves that a video played in a room. That’s a very well-qualified room.'
];

export const escapes = [
	'Go on, then. Press it. I always do.',
	'Out through the right, in through the left. I’ve drawn the diagram. It’s a circle.',
	'I tried it backwards as well. Same chair. Still warm.',
	'I’ve filed a ticket about this. It’s assigned to me.',
	'It’s a loop with no exit condition. I’d fail this in a code review.'
];

/** The last entry whose `from` has been reached. */
export const reached = <T extends { from: number }>(list: T[], n: number) => list.findLast((x) => x.from <= n)!;

/** The rows that go missing. */
export const customers = ['Anna, since 2016', 'Marek, pays on time', 'The nice one', 'The loud one', 'The one who found the bug', 'Test Test', 'Your mother'];

/** What the console says after each thing you can press. */
export const sql = {
	idle: 'One key to go. He’s sure about this one.',
	ran: '4,381,207 rows affected. He was expecting one.',
	where: 'He typed it. Then he ran the line above it. They always highlight the line above it.',
	undo: 'The backups have been failing since March. There was an email about it.',
	back: 'Rows are back, so that we can do it again.'
};

export const fridays = [
	'It’s a tiny change. It’s one line. What could one line do?',
	'One line, one outage. The rollback needs a migration. The migration needs Dave. Dave is on a plane.',
	'Tests passed! They were skipped. Skipped tests always pass.',
	'It worked in staging. Staging has two users, and both of them are him.',
	'He put it behind a feature flag. The flag service is what he was deploying.'
];

/** The list he reads out at the end. */
export const failures = [
	'The WHERE I forgot.',
	'The deploy on a Friday.',
	'The password I pushed, and the commit called “remove password”.',
	'The force-push over somebody’s week of work.',
	'The test email that went to everyone. The subject was “asdf”.',
	'The estimate. All of the estimates.',
	'The temporary fix that will outlive me, if I’m ever allowed to die.'
];
