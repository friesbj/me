import { error } from '@sveltejs/kit';
import { portfolio } from '#lib/portfolio.js';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => portfolio.caseStudies.map(({ slug }) => ({ slug }));

export const load: PageServerLoad = ({ params }) => {
	const study = portfolio.caseStudies.find(({ slug }) => slug === params.slug);
	if (!study) error(404, 'Case study not found');
	const stations = portfolio.stations.filter(({ caseStudySlugs }) =>
		caseStudySlugs.includes(study.slug)
	);
	return { study, stations };
};
