<script lang="ts">
	import { resolve } from '$app/paths';
	import EvidenceTags from '#lib/EvidenceTags.svelte';
	import { matchesTag, portfolio } from '#lib/portfolio.js';

	let { selected, track = false }: { selected: string; track?: boolean } = $props();
	const shown = (
		entry: (typeof portfolio.caseStudies)[number] | (typeof portfolio.sideQuests)[number]
	) => track || matchesTag(entry, selected);
</script>

<section class="section-block" aria-labelledby="case-studies">
	<p class="eyebrow">01 / Selected work</p>
	<h2 id="case-studies">Case studies</h2>
	{#if portfolio.caseStudies.some(shown)}
		<div class="card-grid">
			{#each portfolio.caseStudies.filter(shown) as study (study.slug)}
				{@const href = resolve('/case-studies/[slug]', { slug: study.slug })}
				<article class="card" class:match={track && selected && matchesTag(study, selected)}>
					<p class="eyebrow">{study.label}</p>
					<h3><a {href}>{study.title}</a></h3>
					<EvidenceTags ids={study.tagIds} evidence={href} />
				</article>
			{/each}
		</div>
	{:else}
		<p class="muted">No case studies match this filter.</p>
	{/if}
</section>

<section class="section-block" aria-labelledby="side-quests">
	<p class="eyebrow">02 / Beyond work</p>
	<h2 id="side-quests">Side quests</h2>
	{#if portfolio.sideQuests.some(shown)}
		<div class="card-grid">
			{#each portfolio.sideQuests.filter(shown) as quest (quest.slug)}
				<article class="card" class:match={track && selected && matchesTag(quest, selected)}>
					<h3 id={quest.slug}>{quest.title}</h3>
					<p class="muted">{quest.summary}</p>
					{#if quest.source}<a href={quest.source.href} rel="external">{quest.source.label}</a>{/if}
					<EvidenceTags ids={quest.tagIds} />
				</article>
			{/each}
		</div>
	{:else}
		<p class="muted">No side quests match this filter.</p>
	{/if}
</section>

<style>
	.match {
		border-color: var(--green);
		background: var(--green-surface);
	}

	article .eyebrow {
		margin-bottom: 0.65rem;
	}
</style>
