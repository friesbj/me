<script lang="ts">
	import type { ResolvedPathname } from '$app/types';
	import { tagLabel } from '#lib/portfolio.js';

	let {
		ids,
		evidence,
		anchors = false
	}: { ids: string[]; evidence?: ResolvedPathname; anchors?: boolean } = $props();
</script>

{#if ids.length}
	<ul class="tags" aria-label="Skills, technologies, and themes">
		{#each ids as id (id)}
			<li id={anchors ? `skill-${id}` : undefined}>
				{#if evidence}
					<a href="{evidence}#skill-{id}">{tagLabel(id)}</a>
				{:else}
					<span>{tagLabel(id)}</span>
				{/if}
			</li>
		{/each}
	</ul>
{/if}

<style>
	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin: 0.75rem 0 0;
		padding: 0;
		list-style: none;
	}

	.tags a,
	.tags span {
		display: block;
		border: 1px solid var(--line);
		border-radius: 0.3rem;
		background: var(--surface);
		padding: 0.2rem 0.45rem;
		font-family: var(--mono);
		font-size: 0.75rem;
	}

	.tags a {
		display: flex;
		min-height: 2rem;
		align-items: center;
		gap: 0.4rem;
	}

	.tags a::before {
		width: 0.36rem;
		height: 0.36rem;
		flex: none;
		transform: rotate(45deg);
		border: 1px solid currentColor;
		content: '';
	}

	.tags li:target span {
		border-color: var(--accent);
		background: var(--accent-surface);
	}

	@media (pointer: coarse) {
		.tags a {
			min-height: 2.75rem;
		}
	}
</style>
