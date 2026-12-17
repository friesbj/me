<script lang="ts">
	import { resolve } from '$app/paths';
	import EvidenceFilter from '#lib/EvidenceFilter.svelte';
	import EvidenceSections from '#lib/EvidenceSections.svelte';
	import EvidenceTags from '#lib/EvidenceTags.svelte';
	import { matchesStation, period, portfolio, stations } from '#lib/portfolio.js';

	let selected = $state('');
	const latestFirst = [...stations].reverse();
	let matchingStations = $derived(latestFirst.filter((entry) => matchesStation(entry, selected)));
	const { profile } = portfolio;
</script>

<svelte:head>
	<title>CV | {profile.name}</title>
	<meta name="description" content={`${profile.name}'s career, skills, and selected work.`} />
</svelte:head>

<header class="page-header">
	<p class="eyebrow">Classic CV</p>
	<h1>{profile.name}</h1>
	<p class="lead">{profile.headline}</p>
	<p class="muted">Next role: {profile.targetRole}</p>
	<p class="muted">Supporting strengths: {profile.supportingStrengths.join(' · ')}</p>
</header>

<section class="section-block" aria-labelledby="career">
	<h2 id="career">Career timeline</h2>
	<EvidenceFilter bind:selected />

	{#if matchingStations.length}
		<ol class="timeline" aria-label="Career checkpoints, newest first">
			{#each matchingStations as station (station.slug)}
				{@const href = resolve('/stations/[slug]', { slug: station.slug })}
				<li class="card timeline-entry">
					<p class="eyebrow">{period(station)}</p>
					<div>
						<h3><a {href}>{station.title}</a></h3>
						<p class="organization">{station.organization}</p>
						<p class="muted">{station.summary}</p>
						<EvidenceTags ids={station.tagIds} evidence={href} />
					</div>
				</li>
			{/each}
		</ol>
	{:else}
		<p class="muted">
			No career checkpoints match this filter. Check the evidence below or clear the filter.
		</p>
	{/if}
</section>

<EvidenceSections {selected} />

<style>
	.timeline {
		display: grid;
		gap: 0.65rem;
		padding: 0;
		list-style: none;
	}

	.timeline-entry {
		display: grid;
		grid-template-columns: minmax(9rem, 0.23fr) 1fr;
		gap: 0.45rem 1.5rem;
	}

	.organization {
		margin: 0.2rem 0 0;
		font-weight: 600;
	}

	@media (max-width: 40rem) {
		.timeline-entry {
			grid-template-columns: 1fr;
		}
	}
</style>
