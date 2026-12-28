/**
 * Every word and claim on the site lives here.
 *
 * `placeholder: true` marks a claim that did not come from the previous site or
 * CV. It is never shown on the page. Confirm it and drop the flag, or delete it.
 * To list them all: grep -n "placeholder: true" src/lib/data/content.ts
 */
export type GroupId = 'agents' | 'backend' | 'data' | 'frontend' | 'platform';

export interface Tech {
	id: string;
	name: string;
	group: GroupId;
	placeholder?: true;
}

export interface Group {
	id: GroupId;
	name: string;
	/** Fireworks get their colour from metal salts, and so do the groups. */
	color: string;
	shell: 'chrysanthemum' | 'peony' | 'willow' | 'ring' | 'palm';
	note: string;
}

export const profile = {
	name: 'Jarosław Krzemiński',
	role: 'Principal Engineer',
	url: 'https://inperfect.pro',
	links: {
		LinkedIn: 'https://www.linkedin.com/in/inperfect/',
		GitHub: 'https://github.com/inperfect-pro',
		Udemy: 'https://www.udemy.com/user/jaroslaw-krzeminski/',
		Facebook: 'https://www.facebook.com/krzeminskijarek'
	}
};

/** The entrance shows one door for each. */
export const flavours = [
	{ id: 'medieval', name: 'Medieval', text: 'Stone, steel and a knight with a grudge against bad quality.' },
	{ id: 'cyberpunk', name: 'Cyberpunk', text: 'A night flight through a neon city that runs on agents.' },
	{ id: 'modern', name: 'Modern', text: 'Flat colour, big type and a sky full of fireworks.' },
	{ id: 'space', name: 'Space', text: 'Mission control, distress calls and a star map of everything I know.' },
	{ id: 'arcade', name: '8-bit arcade', text: 'Jump the bugs, grab the power-ups, beat Legacy Code.' },
	{ id: 'terminal', name: 'Terminal', text: 'A blinking cursor. Type something, and it answers.' },
	{ id: 'noir', name: 'Film noir', text: 'Rain, red string and four cases nobody else would take.' },
	{ id: 'steampunk', name: 'Steampunk', text: 'Pull a lever and the machine puts itself together.' },
	{ id: 'deepsea', name: 'Deep sea', text: 'Scroll to dive. Things start to glow further down.' },
	{ id: 'ink', name: 'Ink painting', text: 'A quiet scroll that paints itself as you move.' }
] as const;

export type FlavourId = (typeof flavours)[number]['id'];

export const groups: Group[] = [
	{
		id: 'agents',
		name: 'Agents and models',
		color: '#ff5a4a',
		shell: 'chrysanthemum',
		note: 'Around these: harness design, context engineering, tool use, sub-agents, retrieval, evals, guardrails and prompt caching.'
	},
	{
		id: 'backend',
		name: 'Backend',
		color: '#ffc93c',
		shell: 'peony',
		note: 'Over a decade of it, mostly microservices shaped by domain-driven design, CQRS and event sourcing.'
	},
	{
		id: 'data',
		name: 'Data and streaming',
		color: '#4fd09a',
		shell: 'willow',
		note: 'Where an agent gets its facts, and where most integrations are won or lost.'
	},
	{
		id: 'frontend',
		name: 'Frontend',
		color: '#8cc4ff',
		shell: 'ring',
		note: 'Enough of it to put a working tool in front of its users the same week.'
	},
	{
		id: 'platform',
		name: 'Platform and operations',
		color: '#d3adff',
		shell: 'palm',
		note: 'So it can be deployed, watched and rolled back by the people who keep it.'
	}
];

export const techs: Tech[] = [
	{ id: 'claude', name: 'Claude', group: 'agents', placeholder: true },
	{ id: 'claudecode', name: 'Claude Code', group: 'agents', placeholder: true },
	{ id: 'codex', name: 'Codex', group: 'agents', placeholder: true },
	{ id: 'copilot', name: 'GitHub Copilot', group: 'agents', placeholder: true },
	{ id: 'openai', name: 'OpenAI', group: 'agents' },
	{ id: 'mcp', name: 'Model Context Protocol', group: 'agents', placeholder: true },
	{ id: 'langchain', name: 'LangChain', group: 'agents' },
	{ id: 'langgraph', name: 'LangGraph', group: 'agents' },
	{ id: 'openspec', name: 'OpenSpec', group: 'agents' },
	{ id: 'speckit', name: 'Spec Kit', group: 'agents' },

	{ id: 'java', name: 'Java', group: 'backend' },
	{ id: 'spring', name: 'Spring', group: 'backend' },
	{ id: 'python', name: 'Python', group: 'backend' },
	{ id: 'django', name: 'Django', group: 'backend' },
	{ id: 'fastapi', name: 'FastAPI', group: 'backend' },
	{ id: 'grpc', name: 'gRPC', group: 'backend' },

	{ id: 'kafka', name: 'Kafka', group: 'data' },
	{ id: 'postgres', name: 'PostgreSQL', group: 'data' },
	{ id: 'mongodb', name: 'MongoDB', group: 'data' },
	{ id: 'timescale', name: 'Timescale', group: 'data' },
	{ id: 'redis', name: 'Redis', group: 'data' },
	{ id: 'avro', name: 'Avro', group: 'data' },

	{ id: 'typescript', name: 'TypeScript', group: 'frontend' },
	{ id: 'svelte', name: 'Svelte', group: 'frontend' },
	{ id: 'react', name: 'React', group: 'frontend' },
	{ id: 'nextjs', name: 'Next.js', group: 'frontend' },
	{ id: 'angular', name: 'Angular', group: 'frontend' },
	{ id: 'javascript', name: 'JavaScript', group: 'frontend' },
	{ id: 'html', name: 'HTML', group: 'frontend' },
	{ id: 'css', name: 'CSS', group: 'frontend' },

	{ id: 'docker', name: 'Docker', group: 'platform' },
	{ id: 'kubernetes', name: 'Kubernetes', group: 'platform' },
	{ id: 'terraform', name: 'Terraform', group: 'platform' },
	{ id: 'azure', name: 'Azure', group: 'platform' },
	{ id: 'grafana', name: 'Grafana', group: 'platform' },
	{ id: 'prometheus', name: 'Prometheus', group: 'platform' },
	{ id: 'otel', name: 'OpenTelemetry', group: 'platform' },
	{ id: 'git', name: 'Git', group: 'platform' }
];

export interface Scenario {
	id: string;
	problem: string;
	/** Columns of the system, from the user's side to the operations side. */
	layers: string[][];
	edges: [string, string][];
	steps: { text: string; lights: string[] }[];
}

/**
 * Example designs, not client work. The page says so. Every edge has to be a
 * connection that exists in practice, pointing the way the data goes. An agent
 * framework stands for the service that is built with it.
 */
export const scenarios: Scenario[] = [
	{
		id: 'support',
		problem: 'Support tickets keep piling up',
		layers: [['react'], ['fastapi', 'kafka'], ['langgraph'], ['claude', 'mcp'], ['postgres'], ['grafana']],
		edges: [
			['react', 'fastapi'],
			['fastapi', 'kafka'],
			['kafka', 'langgraph'],
			['langgraph', 'claude'],
			['langgraph', 'mcp'],
			['mcp', 'postgres'],
			// LangGraph's checkpointer keeps every run in Postgres, which Grafana can read.
			['langgraph', 'postgres'],
			['postgres', 'grafana']
		],
		steps: [
			{ text: 'New tickets arrive on a stream the team already runs.', lights: ['react', 'fastapi', 'kafka'] },
			{ text: 'An agent looks up the account through read-only tools.', lights: ['langgraph', 'mcp', 'postgres'] },
			{ text: 'It answers the routine ones and hands over the rest with notes.', lights: ['claude', 'langgraph'] },
			{ text: 'Every answer is saved, scored and open to review.', lights: ['postgres', 'grafana'] }
		]
	},
	{
		id: 'legacy',
		problem: 'Nobody dares touch the legacy code',
		layers: [['git'], ['openspec'], ['claudecode', 'codex'], ['java'], ['docker', 'postgres'], ['kubernetes']],
		edges: [
			['git', 'openspec'],
			['openspec', 'claudecode'],
			['claudecode', 'codex'],
			['claudecode', 'java'],
			['java', 'docker'],
			['docker', 'postgres'],
			['docker', 'kubernetes']
		],
		steps: [
			{ text: 'Agents write down what the code does today, as specs and tests.', lights: ['git', 'openspec', 'claudecode'] },
			{ text: 'One agent changes a module while another reviews it.', lights: ['claudecode', 'codex', 'java'] },
			{ text: 'Each change runs against a copy of the real database.', lights: ['java', 'docker', 'postgres'] },
			{ text: 'Old and new run side by side until the numbers match.', lights: ['docker', 'kubernetes'] }
		]
	},
	{
		id: 'data',
		problem: 'Our data is stuck in three systems',
		// Avro is the format of the events on Kafka, not a stop on the way.
		layers: [['mongodb', 'postgres', 'timescale'], ['kafka'], ['python'], ['mcp'], ['openai'], ['svelte']],
		edges: [
			['mongodb', 'kafka'],
			['postgres', 'kafka'],
			['timescale', 'kafka'],
			['kafka', 'python'],
			['python', 'mcp'],
			['mcp', 'openai'],
			['openai', 'svelte']
		],
		steps: [
			{ text: 'Changes stream out of each system, with no big migration.', lights: ['mongodb', 'postgres', 'timescale', 'kafka'] },
			{ text: 'Shared Avro schemas settle what a customer or an order is.', lights: ['kafka', 'python'] },
			{ text: 'Tools expose the joined data under existing permissions.', lights: ['python', 'mcp'] },
			{ text: 'People ask in plain language and see where answers came from.', lights: ['mcp', 'openai', 'svelte'] }
		]
	},
	{
		id: 'demo',
		problem: 'Our agent demo never reached production',
		layers: [['nextjs', 'terraform'], ['fastapi', 'kubernetes'], ['redis', 'langchain'], ['claude', 'otel'], ['prometheus']],
		edges: [
			['nextjs', 'fastapi'],
			['fastapi', 'redis'],
			['fastapi', 'langchain'],
			['langchain', 'claude'],
			['langchain', 'otel'],
			['otel', 'prometheus'],
			['terraform', 'kubernetes'],
			['kubernetes', 'fastapi']
		],
		steps: [
			{ text: 'Real failures from the demo become the first eval set.', lights: ['claude', 'langchain'] },
			{ text: 'Limits, retries and a cache go in front of the model.', lights: ['nextjs', 'fastapi', 'redis'] },
			{ text: 'Every step is traced, with its cost and latency.', lights: ['langchain', 'otel', 'prometheus'] },
			{ text: 'It ships to a few users first, then to everyone.', lights: ['terraform', 'kubernetes', 'fastapi'] }
		]
	}
];

/** Taken from the previous CV. The UBS role ended in December 2026. */
export const record = [
	{
		years: '2025 to 2026',
		place: 'UBS',
		role: 'Senior Java developer and architect',
		text: 'Built an LLM support agent with a multi-skill toolset that cut support tickets by 30%, and connected an AI agents platform to internal tenants through Kafka.'
	},
	{
		years: '2022 to 2025',
		place: 'Cryptocurrency Software Solutions',
		role: 'Senior Java developer and architect',
		text: 'Architected an exchange platform on reactive microservices and Kafka, with tenant isolation and guaranteed delivery of transaction alerts.'
	},
	{
		years: '2022',
		place: 'Circle K',
		role: 'Senior Java developer',
		text: 'Led a team of five rebuilding parts of a legacy shopping system as microservices.'
	},
	{
		years: '2021',
		place: 'Allegro',
		role: 'Senior Java developer',
		text: 'Built core e-commerce components for high transaction volumes, and a framework that made launching in a new language 40% faster.'
	},
	{
		years: '2018 to 2021',
		place: 'Autenti',
		role: 'Staff Engineer',
		text: 'Built an electronic signature platform for enterprise clients, founded the architects’ guild and led the R&D team.'
	},
	{
		years: '2015 to 2018',
		place: 'UBS, ABB and Luxoft',
		role: 'Java developer',
		text: 'Shipped a CRM used across more than 20 nuclear facilities, and a content platform for investment teams.'
	}
];
