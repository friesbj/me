<script lang="ts">
	import { onMount } from 'svelte';
	import { matchesStation, matchesTag, portfolio, tagGroups } from '#lib/portfolio.js';

	let { selected = $bindable(''), track = false }: { selected?: string; track?: boolean } =
		$props();
	let enhanced = $state(false);
	let stationCount = $derived(
		portfolio.stations.filter((entry) => matchesStation(entry, selected)).length
	);
	let studyCount = $derived(
		portfolio.caseStudies.filter((entry) => matchesTag(entry, selected)).length
	);
	let questCount = $derived(
		portfolio.sideQuests.filter((entry) => matchesTag(entry, selected)).length
	);

	onMount(() => {
		enhanced = true;
	});
</script>

{#if enhanced}
	<div class="filter">
		<div class="controls">
			<label for="career-filter">Filter by skill, technology, or theme</label>
			<div class="field">
				<select id="career-filter" bind:value={selected}>
					<option value="">All evidence</option>
					{#each tagGroups as group (group.label)}
						<optgroup label={group.label}>
							{#each group.tags as tag (tag.id)}
								<option value={tag.id}>{tag.label}</option>
							{/each}
						</optgroup>
					{/each}
				</select>
				<button
					class="button secondary"
					type="button"
					disabled={!selected}
					onclick={() => (selected = '')}
				>
					Clear
				</button>
			</div>
		</div>
		<p class="muted filter-result" role="status">
			{#if selected}
				{stationCount}
				{stationCount === 1 ? 'checkpoint' : 'checkpoints'},
				{studyCount}
				{studyCount === 1 ? 'case study' : 'case studies'},
				{questCount}
				{questCount === 1 ? 'side quest' : 'side quests'} match.
				{#if track}All stops remain available.{/if}
			{/if}
		</p>
	</div>
{/if}

<style>
	.filter {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem 1rem;
		align-items: end;
		margin: 1rem 0;
	}

	label {
		display: block;
		color: var(--muted);
		font-size: 0.85rem;
		font-weight: 600;
		margin-bottom: 0.3rem;
	}

	.field {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	select {
		min-height: 2.75rem;
		max-width: 100%;
		border: 1px solid var(--line);
		border-radius: 0.45rem;
		background: var(--surface);
		color: var(--text);
		padding: 0.35rem 1.75rem 0.35rem 0.65rem;
		font: inherit;
	}

	.filter-result {
		margin: 0;
		font-size: 0.85rem;
		align-self: center;
	}

	button:disabled {
		color: var(--muted);
		cursor: default;
	}
</style>
