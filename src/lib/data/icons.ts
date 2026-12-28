import {
	siAngular, siApacheavro, siApachekafka, siClaude, siClaudecode, siCss, siDjango, siDocker,
	siFastapi, siGit, siGithubcopilot, siGrafana, siHtml5, siHuggingface, siJavascript, siKubernetes,
	siLangchain, siLanggraph, siModelcontextprotocol, siMongodb, siNextdotjs, siOllama,
	siOpentelemetry, siPostgresql, siPrometheus, siPython, siReact, siRedis, siSpring, siSvelte,
	siTimescale, siTypescript
} from 'simple-icons';
import { extraIcons } from './extra-icons.ts';

export interface Icon {
	size: number;
	path: string;
}

const from = (icon: { path: string }): Icon => ({ size: 24, path: icon.path });

export const icons: Record<string, Icon> = {
	...extraIcons,
	angular: from(siAngular),
	avro: from(siApacheavro),
	kafka: from(siApachekafka),
	claude: from(siClaude),
	claudecode: from(siClaudecode),
	css: from(siCss),
	django: from(siDjango),
	docker: from(siDocker),
	fastapi: from(siFastapi),
	git: from(siGit),
	copilot: from(siGithubcopilot),
	grafana: from(siGrafana),
	html: from(siHtml5),
	huggingface: from(siHuggingface),
	javascript: from(siJavascript),
	kubernetes: from(siKubernetes),
	langchain: from(siLangchain),
	langgraph: from(siLanggraph),
	mcp: from(siModelcontextprotocol),
	mongodb: from(siMongodb),
	nextjs: from(siNextdotjs),
	ollama: from(siOllama),
	otel: from(siOpentelemetry),
	postgres: from(siPostgresql),
	prometheus: from(siPrometheus),
	python: from(siPython),
	react: from(siReact),
	redis: from(siRedis),
	spring: from(siSpring),
	svelte: from(siSvelte),
	timescale: from(siTimescale),
	typescript: from(siTypescript)
};
