<script module lang="ts">
	import { SvelteSet } from 'svelte/reactivity';

	const visited = new SvelteSet<number>();
</script>

<script lang="ts">
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import EvidenceFilter from '#lib/EvidenceFilter.svelte';
	import EvidenceSections from '#lib/EvidenceSections.svelte';
	import EvidenceTags from '#lib/EvidenceTags.svelte';
	import { matchesStation, period, portfolio, stations, tagLabel } from '#lib/portfolio.js';

	const { profile } = portfolio;
	let selected = $state('');
	let enhanced = $state(false);
	let active = $state(0);
	let drive = $state<HTMLElement>();
	let collectionList = $state<HTMLUListElement>();
	let roadOffset = $state(0);
	let current = $derived(stations[active]);
	let collected = $derived(
		[current, ...stations.filter((_, index) => index !== active && visited.has(index))].flatMap(
			(station) =>
				station.tagIds.map((id) => ({
					id,
					station: station.slug,
					href: resolve('/stations/[slug]', { slug: station.slug })
				}))
		)
	);

	function updatePosition() {
		if (!drive) return;
		const step = drive.offsetHeight / stations.length;
		const progress = Math.max(0, -drive.getBoundingClientRect().top / step);
		roadOffset = progress * -38;
		const position = Math.max(0, Math.min(stations.length - 1, Math.floor(progress + 0.1)));
		if (position === active && visited.has(position)) return;
		for (let index = Math.min(active, position); index <= Math.max(active, position); index++) {
			visited.add(index);
		}
		active = position;
		if (collectionList) collectionList.scrollLeft = 0;
	}

	function goTo(index: number) {
		if (!drive || index < 0 || index >= stations.length) return;
		const top = window.scrollY + drive.getBoundingClientRect().top;
		window.scrollTo({
			top: top + (drive.offsetHeight / stations.length) * index,
			behavior: 'instant'
		});
		updatePosition();
	}

	onMount(() => {
		enhanced = true;
		visited.add(0);
		window.addEventListener('scroll', updatePosition, { passive: true });
		window.addEventListener('resize', updatePosition);
		requestAnimationFrame(updatePosition);
		return () => {
			window.removeEventListener('scroll', updatePosition);
			window.removeEventListener('resize', updatePosition);
		};
	});
</script>

<svelte:head>
	<title>Career Circuit | {profile.name}</title>
	<meta name="description" content={profile.headline} />
</svelte:head>

{#if enhanced}
	<section
		class="drive"
		bind:this={drive}
		style:--stops={stations.length}
		aria-label="Career circuit drive"
	>
		<div class="stage" style:--road-offset={`${roadOffset}px`}>
			<svg
				class="scene"
				viewBox="0 0 1200 800"
				preserveAspectRatio="xMidYMid slice"
				aria-hidden="true"
			>
				<defs>
					<linearGradient id="sky" x1="0" x2="0" y1="0" y2="1">
						<stop stop-color="#213c5c" />
						<stop offset="1" stop-color="#93b9bd" />
					</linearGradient>
					<linearGradient id="hood" x1="0" x2="0" y1="0" y2="1">
						<stop stop-color="#5cae91" />
						<stop offset="1" stop-color="#132f35" />
					</linearGradient>
				</defs>
				<path fill="url(#sky)" d="M0 0H1200V510H0z" />
				<circle cx="970" cy="140" r="52" fill="#e1cf9f" opacity=".8" />
				<path
					fill="#315458"
					d="M0 360 160 270 270 335 410 240 530 350 700 265 830 330 980 245 1200 360V800H0z"
				/>
				<path
					fill="#294748"
					d="M0 415 180 345 320 410 500 320 650 410 840 335 1010 395 1200 315V800H0z"
				/>
				<path fill="#344c43" d="M0 420H1200V800H0z" />
				<path fill="#d2c7a6" d="M555 385H645L1200 800H0z" />
				<path data-testid="road" fill="#28343b" d="M563 385H637L1150 800H50z" />
				<path
					class="road-lines"
					d="M600 395V800"
					stroke="#e9ddbb"
					stroke-width="5"
					stroke-dasharray="14 24"
				/>
				<path d="M50 800 563 385M1150 800 637 385" stroke="#eee1c6" stroke-width="4" />
				<path
					data-testid="hood"
					fill="url(#hood)"
					stroke="#9cd1b5"
					stroke-width="5"
					d="M90 800Q180 706 360 692Q600 665 840 692Q1020 706 1110 800z"
				/>
				<path
					d="M360 692Q600 727 840 692M600 710V800"
					fill="none"
					stroke="#bce2cc"
					stroke-opacity=".55"
					stroke-width="4"
				/>
			</svg>

			<header class="drive-header">
				<a class="brand" href={resolve('/')}>Career Circuit <span>/ {profile.name}</span></a>
				<a class="button" href={resolve('/cv')}>View CV</a>
			</header>

			<div class="stage-content">
				<div class="intro">
					<p class="eyebrow">Career Circuit / Start line</p>
					<h1>{profile.headline}</h1>
					<p>Next role: {profile.targetRole}</p>
				</div>

				<article
					class="checkpoint card"
					aria-label="Current checkpoint"
					aria-live="polite"
					aria-atomic="true"
				>
					<p class="eyebrow">Checkpoint {active + 1} / {stations.length} · {period(current)}</p>
					<h2>
						<a href={resolve('/stations/[slug]', { slug: current.slug })}>{current.title}</a>
					</h2>
					<p class="organization">{current.organization}</p>
					<p class="summary">{current.summary}</p>
					{#each portfolio.caseStudies.filter( ({ slug }) => current.caseStudySlugs.includes(slug) ) as study (study.slug)}
						<a class="study" href={resolve('/case-studies/[slug]', { slug: study.slug })}>
							Case study: {study.label}
						</a>
					{/each}
				</article>

				<div class="collection card" aria-label="Collected skills">
					<p class="eyebrow">
						Collected pickups <span>({collected.length}) / Scroll sideways</span>
					</p>
					<ul bind:this={collectionList}>
						{#each collected as pickup (`${pickup.station}-${pickup.id}`)}
							<li class:current-pickup={pickup.station === current.slug}>
								<a href="{pickup.href}#skill-{pickup.id}">{tagLabel(pickup.id)}</a>
							</li>
						{/each}
					</ul>
				</div>
			</div>

			<nav class="drive-controls" aria-label="Drive controls">
				<button
					class="button secondary"
					type="button"
					aria-disabled={active === 0}
					onclick={() => goTo(active - 1)}
				>
					Previous
				</button>
				<p>Scroll to drive <span aria-hidden="true">↕</span></p>
				<button
					class="button secondary"
					type="button"
					aria-disabled={active === stations.length - 1}
					onclick={() => goTo(active + 1)}
				>
					Next
				</button>
			</nav>
		</div>
	</section>
{:else}
	<header class="fallback-header shell">
		<p class="eyebrow">Career Circuit / Start line</p>
		<h1>{profile.headline}</h1>
		<p>Next role: {profile.targetRole}</p>
		<a class="button" href={resolve('/cv')}>View CV</a>
	</header>
{/if}

<div class="shell">
	<section class="section-block" id="track" aria-labelledby="checkpoints">
		<h2 id="checkpoints">Career checkpoints</h2>
		<p class="muted">{profile.throughLine}</p>
		<p class="muted">Skill collectibles link to the work behind them.</p>
		<EvidenceFilter bind:selected track />
		<ol class="checkpoint-list" aria-label="Career checkpoints, earliest first">
			{#each stations as station (station.slug)}
				{@const href = resolve('/stations/[slug]', { slug: station.slug })}
				{@const match = selected !== '' && matchesStation(station, selected)}
				<li class="card" class:match data-match={match ? 'true' : undefined}>
					<p class="eyebrow">{period(station)}</p>
					<h3><a {href}>{station.title}</a></h3>
					<p class="organization">{station.organization}</p>
					<p class="muted">{station.summary}</p>
					<EvidenceTags ids={station.tagIds} evidence={href} />
					{#each portfolio.caseStudies.filter( ({ slug }) => station.caseStudySlugs.includes(slug) ) as study (study.slug)}
						<p>
							<a href={resolve('/case-studies/[slug]', { slug: study.slug })}>
								Case study: {study.label}
							</a>
						</p>
					{/each}
				</li>
			{/each}
		</ol>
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
</div>

<style>
	.drive {
		height: calc(var(--stops) * 100vh);
		height: calc(var(--stops) * 100svh);
	}

	.stage {
		position: sticky;
		top: 0;
		display: flex;
		height: 100vh;
		height: 100svh;
		flex-direction: column;
		overflow: hidden;
		background: #182b36;
	}

	.scene {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}

	.road-lines {
		stroke-dashoffset: var(--road-offset);
	}

	.drive-header,
	.stage-content,
	.drive-controls {
		position: relative;
		z-index: 1;
	}

	.drive-header,
	.drive-controls {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: max(0.75rem, env(safe-area-inset-top)) max(1rem, env(safe-area-inset-right)) 0
			max(1rem, env(safe-area-inset-left));
	}

	.brand {
		color: #fff;
		font-weight: 800;
		text-decoration: none;
		text-shadow: 0 1px 5px #000;
	}

	.brand span {
		font-weight: 500;
	}

	.stage-content {
		display: grid;
		width: min(100% - 2rem, 84rem);
		margin: auto;
		grid-template-columns: minmax(0, 1fr) minmax(19rem, 27rem);
		gap: 0.7rem 2rem;
		align-items: start;
	}

	.intro {
		grid-row: span 2;
		text-shadow: 0 2px 8px #000;
	}
	.intro h1 {
		max-width: 13ch;
	}
	.intro p:not(.eyebrow) {
		color: #fff;
		font-weight: 600;
	}
	.intro .eyebrow {
		color: #b7f1cf;
	}
	.checkpoint,
	.collection {
		background: #101b24ed;
	}
	.checkpoint h2 {
		margin-top: 0.5rem;
		font-size: clamp(1.25rem, 2.5vw, 1.8rem);
	}
	.organization {
		margin: 0.25rem 0 0;
		font-weight: 700;
	}
	.summary {
		font-size: 0.9rem;
	}
	.study {
		display: inline-block;
		margin-top: 0.5rem;
	}
	.collection {
		min-height: 0;
	}
	.collection ul {
		display: flex;
		gap: 0.35rem;
		overflow-x: auto;
		overflow-y: hidden;
		margin: 0.55rem 0 0;
		padding: 0 0 0.25rem;
		list-style: none;
	}
	.collection li {
		flex: none;
	}
	.collection a {
		display: inline-flex;
		align-items: center;
		min-height: 2rem;
		border: 1px solid var(--line);
		border-radius: 0.3rem;
		background: var(--surface);
		padding: 0.2rem 0.45rem;
		font: 0.75rem var(--mono);
	}
	.current-pickup a {
		border-color: var(--green);
		color: #b7f1cf;
	}
	.drive-controls {
		padding: 0.75rem max(1rem, env(safe-area-inset-right)) max(0.75rem, env(safe-area-inset-bottom))
			max(1rem, env(safe-area-inset-left));
	}
	.drive-controls p {
		margin: 0;
		color: #fff;
		font-weight: 700;
		text-shadow: 0 1px 5px #000;
	}
	button[aria-disabled='true'] {
		opacity: 0.6;
		cursor: default;
	}
	.fallback-header {
		padding-top: 2rem;
	}
	.fallback-header .button {
		margin-top: 1rem;
	}
	.checkpoint-list {
		display: grid;
		gap: 0.75rem;
		padding: 0;
		list-style: none;
	}
	.checkpoint-list h3 {
		margin-top: 0.45rem;
	}
	.match {
		border-color: var(--green);
		background: var(--green-surface);
	}
	.about {
		display: grid;
		grid-template-columns: minmax(0, 3fr) minmax(10rem, 1fr);
		align-items: center;
		gap: 1.1rem 2rem;
	}
	.about .eyebrow {
		margin-bottom: 0.5rem;
	}
	.metric a {
		color: var(--green);
		font: 750 clamp(2.4rem, 5vw, 3.5rem) var(--mono);
	}

	@media (max-width: 42rem) {
		.stage-content {
			grid-template-columns: 1fr;
			gap: 0.5rem;
		}
		.intro {
			grid-row: auto;
		}
		.intro h1 {
			font-size: clamp(1.45rem, 6vw, 2rem);
			max-width: 19ch;
		}
		.intro p:not(.eyebrow) {
			margin-top: 0.3rem;
			font-size: 0.85rem;
		}
		.checkpoint,
		.collection {
			padding: 0.65rem;
		}
		.checkpoint h2 {
			margin-top: 0.25rem;
			font-size: 1.15rem;
		}
		.summary {
			margin-top: 0.25rem;
			font-size: 0.8rem;
		}
		.collection a {
			min-height: 2.25rem;
		}
		.about {
			grid-template-columns: 1fr;
		}
	}

	@media (max-height: 600px) {
		.intro h1 {
			font-size: 1.3rem;
		}
		.intro p:not(.eyebrow),
		.summary {
			display: none;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.road-lines {
			stroke-dashoffset: 0;
		}
	}
</style>
