import { expect, test } from '@playwright/test';
import career from '#lib/content/career.json' with { type: 'json' };

const chronological = [...career.stations].sort((a, b) => a.start.localeCompare(b.start));

test('the starting line and first checkpoint are the home page', async ({ page, isMobile }) => {
	await page.goto('/');
	await expect(page).toHaveURL('/');
	await expect(page.getByLabel('Filter by skill, technology, or theme')).toBeVisible();
	await expect(page.getByText('Career Circuit / Start line')).toBeInViewport({ ratio: 1 });
	await expect(page.getByRole('link', { name: 'View CV', exact: true })).toBeInViewport({
		ratio: 1
	});
	await expect(
		page.getByRole('heading', { name: 'I build software with the people who use it.' })
	).toBeInViewport();

	const track = page.getByRole('region', { name: 'Career circuit track' });
	const stops = track
		.getByRole('listitem')
		.filter({ has: page.getByRole('heading', { level: 3 }) });
	await expect(stops).toHaveCount(career.stations.length);
	await expect(stops.first().getByRole('link', { name: chronological[0].title })).toBeInViewport({
		ratio: 1
	});

	const bounds = await track.evaluate((element) => {
		const cards = [...element.querySelectorAll('article')].map((card) =>
			card.getBoundingClientRect()
		);
		return {
			deltaX: Math.abs(cards[1].left - cards[0].left),
			deltaY: Math.abs(cards[1].top - cards[0].top),
			trackOverflow: element.scrollWidth > element.clientWidth,
			pageOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth
		};
	});

	expect(bounds.pageOverflow).toBe(false);
	expect(bounds.trackOverflow).toBe(!isMobile);
	expect(isMobile ? bounds.deltaY : bounds.deltaX).toBeGreaterThan(200);
	expect(isMobile ? bounds.deltaX : bounds.deltaY).toBeLessThan(2);
});

test('filters highlight related evidence on the track and narrow the classic CV', async ({
	page
}) => {
	await page.goto('/');
	const filter = page.getByLabel('Filter by skill, technology, or theme');
	const track = page.getByRole('region', { name: 'Career circuit track' });
	await filter.selectOption({ label: 'Azure AI Foundry' });
	await expect(page.getByRole('status')).toContainText('All stops remain available.');
	await expect(
		track.locator('[data-match="true"]').getByRole('heading', { name: 'Service Owner AI Services' })
	).toBeVisible();
	await expect(track.getByRole('heading', { level: 3 })).toHaveCount(career.stations.length);
	await page.getByRole('button', { name: 'Clear' }).click();
	await expect(track.locator('[data-match="true"]')).toHaveCount(0);

	await page.getByRole('link', { name: 'View CV', exact: true }).click();
	await expect(page).toHaveURL('/cv');
	const timeline = page.getByRole('list', { name: 'Career checkpoints, newest first' });
	await expect(timeline.getByRole('heading', { level: 3 }).first()).toHaveText(
		chronological[chronological.length - 1].title
	);
	await filter.selectOption({ label: 'Intrexx' });
	await expect(
		timeline.getByRole('heading', { name: 'Software Consultant', exact: true })
	).toBeVisible();
	await expect(timeline.getByRole('heading', { name: 'Service Owner AI Services' })).toHaveCount(0);
	await filter.selectOption({ label: 'SvelteKit' });
	await expect(
		page.getByRole('link', { name: 'Home Agent – talk to your smart home, stay in control' })
	).toBeVisible();
	await page.getByRole('button', { name: 'Clear' }).click();
	await expect(timeline.getByRole('heading', { level: 3 })).toHaveCount(career.stations.length);
});

test('keyboard users can take the direct CV path with reduced motion', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/');
	const skip = page.getByRole('link', { name: 'Skip to content' });
	await page.keyboard.press('Tab');
	await expect(skip).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL('/#main');

	const cv = page.getByRole('link', { name: 'View CV', exact: true });
	await page.keyboard.press('Tab');
	await expect(cv).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL('/cv');
});

test.describe('prerendered evidence without JavaScript', () => {
	test.use({ javaScriptEnabled: false });

	test('checkpoint and case-study links support fresh page loads', async ({ page }) => {
		await page.goto('/');
		const track = page.getByRole('region', { name: 'Career circuit track' });
		const studies = page.getByRole('region', { name: 'Case studies' });
		const links = await track
			.or(studies)
			.getByRole('heading', { level: 3 })
			.getByRole('link')
			.evaluateAll((anchors) =>
				anchors.map((anchor) => {
					const href = anchor.getAttribute('href');
					if (!href || !anchor.textContent?.trim()) throw new Error('Evidence link is incomplete');
					return { url: new URL(href, document.baseURI).href, title: anchor.textContent.trim() };
				})
			);
		expect(links).toHaveLength(career.stations.length + career.caseStudies.length);
		for (const { url, title } of links) {
			const target = new URL(url);
			expect(target.origin).toBe(new URL(page.url()).origin);
			expect(target.pathname).toMatch(/^\/(stations|case-studies)\//);
			const response = await page.goto(url);
			expect(response?.ok(), url).toBe(true);
			await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
		}

		await page.goto('/');
		await track
			.getByRole('listitem')
			.filter({ has: page.getByRole('heading', { name: 'B.Sc. Embedded Systems Engineering' }) })
			.getByRole('link', { name: 'Java', exact: true })
			.click();
		await expect(page).toHaveURL('/stations/freiburg-embedded-systems#skill-java');
		await expect(page.getByRole('heading', { level: 1 })).toHaveText(
			'B.Sc. Embedded Systems Engineering'
		);
		await expect(page.locator(':target')).toHaveText('Java');
	});
});
