<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import favicon from '#lib/assets/favicon.svg';
	import { portfolio } from '#lib/portfolio.js';
	import '../app.css';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
	const { profile } = portfolio;
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<meta name="theme-color" content="#0d1117" />
</svelte:head>

<a class="skip" href="#main">Skip to content</a>
{#if page.route.id !== '/'}
	<header class="site-header">
		<div class="shell header-inner">
			<a class="brand" href={resolve('/')}>
				<span class="brand-mark" aria-hidden="true">CC</span>
				<span>{profile.name}</span>
			</a>
			<nav aria-label="Main navigation">
				<a href={resolve('/')}>Track</a>
				<a href={resolve('/cv')} aria-current={page.route.id === '/cv' ? 'page' : undefined}>CV</a>
			</nav>
		</div>
	</header>
{/if}

<main class:home={page.route.id === '/'} class:shell={page.route.id !== '/'} id="main">
	{@render children()}
</main>

<footer class="shell footer">
	<div>
		<p class="eyebrow">Contact</p>
		<p>{profile.name}</p>
	</div>
	<ul aria-label="Contact links">
		{#each profile.contact as link (link.href)}
			<li><a href={link.href} rel="external">{link.label}</a></li>
		{/each}
	</ul>
</footer>

<style>
	.site-header {
		border-bottom: 1px solid var(--line);
		background: var(--surface);
	}

	.header-inner,
	.footer {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem 1rem;
	}

	.header-inner {
		min-height: 3.6rem;
	}

	.brand,
	nav,
	.footer ul {
		display: flex;
		align-items: center;
		gap: 0.65rem;
	}

	.brand {
		color: var(--text);
		font-weight: 750;
		text-decoration: none;
	}

	.brand-mark {
		border: 1px solid var(--line);
		border-radius: 0.35rem;
		background: var(--background);
		padding: 0.2rem 0.4rem;
		color: var(--green);
		font: 700 0.83rem var(--mono);
	}

	nav a,
	.footer a {
		display: inline-flex;
		min-height: 2.75rem;
		align-items: center;
		padding: 0.25rem 0.45rem;
	}

	nav a[aria-current='page'] {
		color: var(--text);
		font-weight: 750;
	}

	main {
		padding-block: clamp(1rem, 3vw, 2.5rem) 2rem;
	}

	main.home {
		padding: 0 0 2rem;
	}

	.footer {
		border-top: 1px solid var(--line);
		padding-block: 1.4rem;
	}

	.footer ul {
		flex-wrap: wrap;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.skip {
		position: fixed;
		z-index: 10;
		top: 0.5rem;
		left: 0.5rem;
		transform: translateY(-150%);
		background: var(--surface);
		padding: 0.65rem;
	}

	.skip:focus {
		transform: none;
	}
</style>
