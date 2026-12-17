<script lang="ts">
	import { resolve } from '$app/paths';
	import EvidenceFilter from '#lib/EvidenceFilter.svelte';
	import EvidenceSections from '#lib/EvidenceSections.svelte';
	import EvidenceTags from '#lib/EvidenceTags.svelte';
	import { matchesStation, period, portfolio, stations } from '#lib/portfolio.js';

	const { profile } = portfolio;
	let selected = $state('');
</script>

<svelte:head>
	<title>Career Circuit | {profile.name}</title>
	<meta name="description" content={profile.headline} />
</svelte:head>

<header class="opening">
	<svg class="circuit-art" viewBox="0 0 580 300" fill="none" aria-hidden="true">
		<path
			d="M-30 260H137Q177 260 195 223L225 160Q241 128 278 128H395Q432 128 432 98Q432 68 395 68H321Q287 68 287 38Q287 8 324 8H620"
			class="art-edge"
		/>
		<path
			d="M-30 260H137Q177 260 195 223L225 160Q241 128 278 128H395Q432 128 432 98Q432 68 395 68H321Q287 68 287 38Q287 8 324 8H620"
			class="art-road"
		/>
		<path
			d="M-30 260H137Q177 260 195 223L225 160Q241 128 278 128H395Q432 128 432 98Q432 68 395 68H321Q287 68 287 38Q287 8 324 8H620"
			class="art-line"
		/>
		<circle cx="102" cy="260" r="13" />
		<circle cx="340" cy="128" r="10" />
		<circle cx="505" cy="8" r="10" />
	</svg>

	<p class="eyebrow"><span class="flag" aria-hidden="true"></span> Career Circuit / Start line</p>
	<h1>{profile.headline}</h1>
	<p class="direction"><span>Next role</span> {profile.targetRole}</p>
	<div class="opening-actions">
		<a class="button" href={resolve('/cv')}>View CV</a>
		<a class="button secondary" href="#track">
			Explore the track <span aria-hidden="true">↓</span>
		</a>
	</div>
</header>

<section class="track" id="track" aria-labelledby="checkpoints">
	<div class="track-heading">
		<div>
			<h2 id="checkpoints">Career checkpoints</h2>
			<p class="muted">{profile.throughLine}</p>
			<p class="muted">Skill collectibles link to the work behind them.</p>
		</div>
		<p class="eyebrow">
			{stations.length} checkpoints <span class="scroll-hint">/ Scroll to explore →</span>
		</p>
	</div>

	<EvidenceFilter bind:selected track />

	<div class="track-window" role="region" aria-label="Career circuit track">
		<ol class="track-list" aria-label="Career checkpoints, earliest first">
			{#each stations as station, index (station.slug)}
				{@const href = resolve('/stations/[slug]', { slug: station.slug })}
				{@const match = selected !== '' && matchesStation(station, selected)}
				<li class="checkpoint" data-match={match ? 'true' : undefined}>
					<div class="rail" aria-hidden="true">
						<svg viewBox="0 0 280 42" preserveAspectRatio="none">
							<path d="M0 21H280" class="rail-edge" />
							<path d="M0 21H280" class="rail-road" />
							<path d="M0 21H280" class="rail-line" />
						</svg>
						<span>{String(index + 1).padStart(2, '0')}</span>
					</div>
					<article class="card station-card" class:match>
						<p class="eyebrow">
							{period(station)}
							{#if match}<span class="match-label"> / Match</span>{/if}
						</p>
						<h3><a {href}>{station.title}</a></h3>
						<p class="organization">{station.organization}</p>
						<p class="muted summary">{station.summary}</p>
						<EvidenceTags ids={station.tagIds} evidence={href} />
						{#each portfolio.caseStudies.filter( ({ slug }) => station.caseStudySlugs.includes(slug) ) as study (study.slug)}
							<a class="highlight" href={resolve('/case-studies/[slug]', { slug: study.slug })}>
								<span>Case study</span>
								{study.label}
							</a>
						{/each}
					</article>
				</li>
			{/each}
		</ol>
	</div>
</section>

<section class="section-block about card" aria-labelledby="about">
	<div>
		<p class="eyebrow">From the starting grid</p>
		<h2 id="about">Building with the people who use it</h2>
		<p class="muted">{profile.supportingStrengths.join(' · ')}</p>
		{#each profile.intro as paragraph (paragraph)}
			<p class="muted">{paragraph}</p>
		{/each}
	</div>
	<div class="metric">
		<a href={resolve('/case-studies/[slug]', { slug: profile.metricCaseStudySlug })}>
			{profile.metric}
		</a>
		<p>{profile.metricDescription}</p>
	</div>
</section>

<EvidenceSections {selected} track />

<style>
	.opening {
		position: relative;
		isolation: isolate;
		overflow: hidden;
		border: 1px solid var(--line);
		border-radius: 0.9rem;
		background:
			linear-gradient(90deg, #121b26, #132235a8),
			repeating-linear-gradient(90deg, transparent 0 39px, #2d4665 39px 40px);
		padding: clamp(1.05rem, 3.5vw, 2.85rem);
	}

	.circuit-art {
		position: absolute;
		inset: 0 0 auto auto;
		z-index: -1;
		width: min(58%, 40rem);
		height: 100%;
		opacity: 0.58;
		pointer-events: none;
	}

	.circuit-art circle {
		fill: var(--background);
		stroke: var(--green);
		stroke-width: 4;
	}

	.art-edge {
		stroke: #456282;
		stroke-width: 32;
	}

	.art-road {
		stroke: #121b26;
		stroke-width: 27;
	}

	.art-line {
		stroke: var(--accent);
		stroke-dasharray: 6 10;
		stroke-width: 1.5;
	}

	.opening .eyebrow,
	.opening-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
	}

	.flag {
		width: 1.05rem;
		height: 0.78rem;
		border: 1px solid var(--green);
		background: conic-gradient(var(--green) 25%, #13251e 0 50%, var(--green) 0 75%, #13251e 0) 0 0 /
			0.48rem 0.48rem;
	}

	h1 {
		max-width: 20ch;
		margin-top: 0.7rem;
	}

	.direction {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: 0.5rem;
		color: var(--text);
	}

	.direction span {
		color: var(--muted);
		font: 0.75rem var(--mono);
		text-transform: uppercase;
	}

	.opening-actions {
		margin-top: 1rem;
	}

	.opening-actions .secondary {
		gap: 0.4rem;
	}

	.track {
		margin-top: 1.3rem;
		scroll-margin-top: 1rem;
	}

	.track-heading {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.3rem 1rem;
	}

	.track-heading p {
		margin: 0.35rem 0 0;
	}

	.track-window {
		overflow-x: auto;
		scrollbar-color: #506478 var(--background);
		border-radius: 0.5rem;
	}

	.track-list {
		display: grid;
		grid-auto-columns: clamp(17rem, 27vw, 22rem);
		grid-auto-flow: column;
		margin: 0;
		padding: 0 0 0.65rem;
		list-style: none;
	}

	.checkpoint {
		display: flex;
		min-width: 0;
		flex-direction: column;
	}

	.rail {
		position: relative;
		height: 3rem;
	}

	.rail svg {
		width: 100%;
		height: 100%;
	}

	.rail-edge {
		stroke: #415268;
		stroke-width: 20;
	}

	.rail-road {
		stroke: #171f2a;
		stroke-width: 16;
	}

	.rail-line {
		stroke: #6a869f;
		stroke-width: 1.5;
		stroke-dasharray: 5 5;
	}

	.rail span {
		position: absolute;
		inset: 50% auto auto 1rem;
		display: grid;
		width: 2rem;
		height: 2rem;
		place-items: center;
		transform: translateY(-50%);
		border: 2px solid var(--green);
		border-radius: 50%;
		background: var(--background);
		color: var(--green);
		font: 700 0.8rem var(--mono);
	}

	.station-card {
		flex: 1;
		margin-inline: 0.3rem;
	}

	.match,
	.checkpoint[data-match] .rail span {
		border-color: var(--green);
		background: var(--green-surface);
	}

	.station-card h3 {
		margin-top: 0.45rem;
	}

	.station-card h3 a {
		display: inline-flex;
		min-height: 2rem;
		align-items: center;
	}

	.organization {
		margin: 0.25rem 0 0;
		font-weight: 600;
	}

	.summary {
		font-size: 0.92rem;
	}

	.highlight {
		display: flex;
		flex-wrap: wrap;
		gap: 0.15rem 0.55rem;
		align-items: center;
		min-height: 2.75rem;
		margin-top: 0.75rem;
		border-top: 1px solid var(--line);
		padding-top: 0.45rem;
	}

	.highlight span {
		color: var(--muted);
		font: 0.73rem var(--mono);
		text-transform: uppercase;
	}

	.about {
		display: grid;
		grid-template-columns: minmax(0, 3fr) minmax(10rem, 1fr);
		align-items: center;
		gap: 1.1rem 2rem;
		padding: clamp(1rem, 3vw, 2rem);
	}

	.about .eyebrow {
		margin-bottom: 0.5rem;
	}

	.metric a {
		color: var(--green);
		font: 750 clamp(2.4rem, 5vw, 3.5rem) var(--mono);
	}

	@media (max-width: 42rem) {
		h1 {
			max-width: 15ch;
			text-wrap: wrap;
		}

		.scroll-hint {
			display: none;
		}

		.opening {
			background: linear-gradient(150deg, #17273a, #111923);
		}

		.circuit-art {
			width: 77%;
			opacity: 0.24;
		}

		.track-window {
			overflow: visible;
		}

		.track-list {
			grid-auto-flow: row;
			grid-auto-columns: auto;
			gap: 0;
			padding-top: 0.7rem;
		}

		.checkpoint {
			position: relative;
			padding: 0 0 0.65rem 2.55rem;
		}

		.rail {
			position: absolute;
			inset: 0 auto 0 0.88rem;
			width: 0.6rem;
			height: auto;
			border-inline: 1px solid #415268;
			background: repeating-linear-gradient(#6a869f 0 4px, #171f2a 4px 10px) center / 1px 100%
				no-repeat #171f2a;
		}

		.checkpoint:last-child .rail {
			bottom: auto;
			height: 2.5rem;
		}

		.rail svg {
			display: none;
		}

		.rail span {
			inset: 0.5rem auto auto 50%;
			transform: translateX(-50%);
		}

		.station-card {
			margin: 0;
		}

		.station-card h3 a {
			min-height: 2.75rem;
		}

		.about {
			grid-template-columns: 1fr;
		}
	}
</style>
