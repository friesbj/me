<script lang="ts">
	import { resolve } from '$app/paths';
	import EvidenceTags from '#lib/EvidenceTags.svelte';
	import { period, portfolio } from '#lib/portfolio.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let station = $derived(data.station);
</script>

<svelte:head>
	<title>{station.title}, {station.organization} | {portfolio.profile.name}</title>
	<meta name="description" content={station.summary} />
</svelte:head>

<article class="prose">
	<p class="eyebrow">Career checkpoint / {period(station)}</p>
	<h1>{station.title}</h1>
	<p class="lead">{station.organization}</p>
	<p>{station.summary}</p>

	<section class="section-block" aria-labelledby="checkpoint-evidence">
		<h2 id="checkpoint-evidence">Skills and technologies</h2>
		<EvidenceTags ids={station.tagIds} anchors />
	</section>

	{#if data.studies.length}
		<section class="section-block" aria-labelledby="checkpoint-case-studies">
			<h2 id="checkpoint-case-studies">Case studies</h2>
			<ul>
				{#each data.studies as study (study.slug)}
					<li><a href={resolve('/case-studies/[slug]', { slug: study.slug })}>{study.title}</a></li>
				{/each}
			</ul>
		</section>
	{/if}
</article>
