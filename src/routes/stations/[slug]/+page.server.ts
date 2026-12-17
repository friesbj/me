import { error } from '@sveltejs/kit';
import { portfolio } from '#lib/portfolio.js';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => portfolio.stations.map(({ slug }) => ({ slug }));

export const load: PageServerLoad = ({ params }) => {
	const station = portfolio.stations.find(({ slug }) => slug === params.slug);
	if (!station) error(404, 'Career checkpoint not found');
	const studies = portfolio.caseStudies.filter(({ slug }) => station.caseStudySlugs.includes(slug));
	return { station, studies };
};
