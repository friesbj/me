import { validatePortfolio } from '#lib/portfolio.js';

export const prerender = true;

export function load() {
	validatePortfolio();
}
