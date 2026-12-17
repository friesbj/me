import career from '#lib/content/career.json' with { type: 'json' };

type Link = { label: string; href: string };
type Tag = { id: string; label: string };
type Evidence = { slug: string; title: string; summary: string; tagIds: string[] };

type Station = Evidence & {
	start: string;
	end: string | null;
	organization: string;
	caseStudySlugs: string[];
};

type CaseStudy = Evidence & {
	label: string;
	sections: { heading: string; text: string }[];
	steps?: { label: string; text: string }[];
	source?: Link;
};

type SideQuest = Evidence & { source?: Link };

type Portfolio = {
	profile: {
		name: string;
		targetRole: string;
		supportingStrengths: string[];
		headline: string;
		intro: string[];
		metric: string;
		metricDescription: string;
		metricCaseStudySlug: string;
		throughLine: string;
		contact: Link[];
	};
	tags: { skills: Tag[]; technologies: Tag[]; themes: Tag[] };
	stations: Station[];
	caseStudies: CaseStudy[];
	sideQuests: SideQuest[];
};

export const portfolio: Portfolio = career;
export const stations = [...portfolio.stations].sort((a, b) => a.start.localeCompare(b.start));
export const tagGroups = [
	{ label: 'Skills', tags: portfolio.tags.skills },
	{ label: 'Technologies', tags: portfolio.tags.technologies },
	{ label: 'Themes', tags: portfolio.tags.themes }
];

const tags = new Map(tagGroups.flatMap((group) => group.tags.map((tag) => [tag.id, tag])));

export function tagLabel(id: string) {
	const tag = tags.get(id);
	if (!tag) throw new Error(`Unknown career tag: ${id}`);
	return tag.label;
}

export function matchesTag(entry: Pick<Evidence, 'tagIds'>, selected: string) {
	return selected === '' || entry.tagIds.includes(selected);
}

export function matchesStation(station: Station, selected: string) {
	return (
		matchesTag(station, selected) ||
		portfolio.caseStudies.some(
			(study) => station.caseStudySlugs.includes(study.slug) && matchesTag(study, selected)
		)
	);
}

export function period({ start, end }: Station) {
	const display = (date: string) => `${date.slice(5)}/${date.slice(0, 4)}`;
	return `${display(start)} – ${end ? display(end) : 'today'}`;
}

function assertIdentifiers(kind: string, ids: string[]) {
	const seen = new Set<string>();
	for (const id of ids) {
		if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || seen.has(id)) {
			throw new Error(`Invalid or duplicate ${kind}: "${id}"`);
		}
		seen.add(id);
	}
}

export function validatePortfolio() {
	const { stations, caseStudies, sideQuests, profile } = portfolio;
	const entries = [...stations, ...caseStudies, ...sideQuests];
	const allTags = tagGroups.flatMap((group) => group.tags);
	assertIdentifiers(
		'tag ID',
		allTags.map((tag) => tag.id)
	);
	assertIdentifiers(
		'station slug',
		stations.map((station) => station.slug)
	);
	assertIdentifiers(
		'case study slug',
		caseStudies.map((study) => study.slug)
	);
	assertIdentifiers(
		'side quest slug',
		sideQuests.map((quest) => quest.slug)
	);

	if (
		stations.length === 0 ||
		!profile.intro.length ||
		Object.values(profile).some((value) => typeof value === 'string' && !value.trim())
	) {
		throw new Error('Career content needs a profile and at least one checkpoint.');
	}
	for (const entry of entries) {
		if (!entry.title.trim() || !entry.summary.trim()) {
			throw new Error(`Career entry ${entry.slug} needs a title and summary.`);
		}
		assertIdentifiers(`tag on ${entry.slug}`, entry.tagIds);
		for (const tag of entry.tagIds) tagLabel(tag);
	}
	for (const tag of allTags) {
		if (!tag.label.trim() || !entries.some((entry) => entry.tagIds.includes(tag.id))) {
			throw new Error(`Career tag ${tag.id} needs a label and evidence.`);
		}
	}
	const month = /^\d{4}-(0[1-9]|1[0-2])$/;
	const studySlugs = new Set(caseStudies.map((study) => study.slug));
	if (!studySlugs.has(profile.metricCaseStudySlug)) {
		throw new Error(
			`The profile metric references missing case study ${profile.metricCaseStudySlug}.`
		);
	}
	for (const station of stations) {
		if (
			!station.organization.trim() ||
			!month.test(station.start) ||
			(station.end !== null && (!month.test(station.end) || station.end < station.start))
		) {
			throw new Error(`Checkpoint ${station.slug} has an invalid organization or period.`);
		}
		assertIdentifiers(`case study reference on ${station.slug}`, station.caseStudySlugs);
		for (const slug of station.caseStudySlugs) {
			if (!studySlugs.has(slug)) {
				throw new Error(`Checkpoint ${station.slug} references missing case study ${slug}.`);
			}
		}
	}
	for (const study of caseStudies) {
		if (
			!study.label.trim() ||
			!study.sections.length ||
			study.sections.some(({ heading, text }) => !heading.trim() || !text.trim())
		) {
			throw new Error(`Case study ${study.slug} needs a label and complete sections.`);
		}
	}
	const links = [
		...profile.contact,
		...[...caseStudies, ...sideQuests].flatMap(({ source }) => (source ? [source] : []))
	];
	for (const link of links) {
		if (!link.label.trim() || !/^(?:https:\/\/|mailto:).+/.test(link.href)) {
			throw new Error(`Invalid public link: ${link.label}`);
		}
	}
}
