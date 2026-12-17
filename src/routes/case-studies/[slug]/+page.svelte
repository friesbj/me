<script lang="ts">
	import { resolve } from '$app/paths';
	import EvidenceTags from '#lib/EvidenceTags.svelte';
	import { portfolio } from '#lib/portfolio.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let study = $derived(data.study);
</script>

<svelte:head>
	<title>{study.label} | {portfolio.profile.name}</title>
	<meta name="description" content={study.summary} />
</svelte:head>

<article class="prose">
	<p class="eyebrow">Case study / {study.label}</p>
	<h1>{study.title}</h1>
	<p class="lead">{study.summary}</p>
	{#if study.steps}
		<ol class="steps">
			{#each study.steps as step (step.label)}
				<li><strong>{step.label}</strong> – {step.text}</li>
			{/each}
		</ol>
	{/if}
	{#each study.sections as section (section.heading)}
		<section class="section-block">
			<h2>{section.heading}</h2>
			<p>{section.text}</p>
		</section>
	{/each}

	<section class="section-block" aria-labelledby="case-study-evidence">
		<h2 id="case-study-evidence">Skills and technologies</h2>
		<EvidenceTags ids={study.tagIds} anchors />
		{#if study.source}<p>
				<a href={study.source.href} rel="external">{study.source.label}</a>
			</p>{/if}
		{#each data.stations as station (station.slug)}
			<p>
				<a href={resolve('/stations/[slug]', { slug: station.slug })}>
					{station.title}, {station.organization}
				</a>
			</p>
		{/each}
	</section>
</article>

<style>
	.steps {
		display: grid;
		gap: 0.55rem;
	}
</style>
