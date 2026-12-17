import { expect, test } from '@playwright/test';
import career from '#lib/content/career.json' with { type: 'json' };

const chronological = [...career.stations].sort((a, b) => a.start.localeCompare(b.start));

test('the first viewport contains the drive, controls, and direct CV access', async ({ page }) => {
	await page.goto('/');
	const drive = page.getByRole('region', { name: 'Career circuit drive' });
	const stage = drive.locator('.stage');
	const bounds = await stage.boundingBox();
	const viewport = page.viewportSize();
	expect(bounds).not.toBeNull();
	expect(viewport).not.toBeNull();
	expect(bounds!.x).toBe(0);
	expect(bounds!.y).toBe(0);
	expect(bounds!.width).toBe(viewport!.width);
	expect(bounds!.height).toBe(viewport!.height);
	await expect(page.getByTestId('road')).toBeInViewport();
	await expect(page.getByTestId('hood')).toBeInViewport();
	await expect(page.getByRole('link', { name: 'View CV', exact: true })).toBeInViewport();
	await expect(page.getByRole('button', { name: 'Previous' })).toBeInViewport();
	await expect(page.getByRole('button', { name: 'Next' })).toBeInViewport();
	await expect(drive.getByRole('heading', { name: chronological[0].title })).toBeInViewport();
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport!.width);
});

test('buttons and native scrolling move through checkpoints and retain evidence pickups', async ({
	page,
	isMobile
}) => {
	await page.goto('/');
	const drive = page.getByRole('region', { name: 'Career circuit drive' });
	const next = page.getByRole('button', { name: 'Next' });
	const previous = page.getByRole('button', { name: 'Previous' });
	const collection = page.getByLabel('Collected skills');
	const first = chronological[0];
	const second = chronological[1];
	const firstTag = career.tags.technologies.find((tag) => tag.id === first.tagIds[0])!;
	await expect(previous).toHaveAttribute('aria-disabled', 'true');
	await expect(collection.getByRole('link', { name: firstTag.label, exact: true })).toHaveAttribute(
		'href',
		`/stations/${first.slug}#skill-${firstTag.id}`
	);

	if (isMobile) await next.tap();
	else await next.click();
	await expect(drive.getByRole('heading', { name: second.title })).toBeVisible();
	await expect(collection.getByRole('link', { name: firstTag.label, exact: true })).toBeAttached();
	await previous.focus();
	await page.keyboard.press('Enter');
	await expect(drive.getByRole('heading', { name: first.title })).toBeVisible();
	await expect(collection.getByRole('link', { name: firstTag.label, exact: true })).toBeVisible();
	await expect(
		collection.locator(`a[href^="/stations/${second.slug}#skill-"]`).first()
	).toBeAttached();

	const collectionBounds = await collection.boundingBox();
	expect(collectionBounds).not.toBeNull();
	const startX = collectionBounds!.x + collectionBounds!.width / 2;
	const startY = collectionBounds!.y + collectionBounds!.height / 2;
	if (isMobile) {
		const client = await page.context().newCDPSession(page);
		await client.send('Input.dispatchTouchEvent', {
			type: 'touchStart',
			touchPoints: [{ x: startX, y: startY }]
		});
		await client.send('Input.dispatchTouchEvent', {
			type: 'touchMove',
			touchPoints: [{ x: startX, y: Math.max(0, startY - 350) }]
		});
		await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
		await client.detach();
	} else {
		await page.mouse.move(startX, startY);
		await page.mouse.wheel(0, 900);
	}
	await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
	await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
	await expect(page.getByRole('contentinfo')).toBeVisible();
	await page.evaluate(() => window.scrollTo(0, 0));
	await expect(drive.getByRole('heading', { name: first.title })).toBeVisible();
	await expect(
		collection.locator(`a[href^="/stations/${second.slug}#skill-"]`).first()
	).toBeAttached();
});

test('guided navigation reaches every stop and keeps the current pickups visible', async ({
	page
}) => {
	await page.goto('/');
	const current = page.getByRole('article', { name: 'Current checkpoint' });
	const collection = page.getByLabel('Collected skills');
	const next = page.getByRole('button', { name: 'Next' });
	const previous = page.getByRole('button', { name: 'Previous' });
	for (const station of chronological.slice(1)) {
		await next.click();
		await expect(current.getByRole('heading', { name: station.title })).toBeVisible();
		await expect(
			collection.locator(`a[href^="/stations/${station.slug}#skill-"]`).first()
		).toBeInViewport();
	}
	await expect(next).toHaveAttribute('aria-disabled', 'true');
	const pickupCount = await collection.locator('li').count();
	await collection
		.locator(`a[href^="/stations/${chronological.at(-1)!.slug}#skill-"]`)
		.first()
		.click();
	await expect(page).toHaveURL(new RegExp(`/stations/${chronological.at(-1)!.slug}#skill-`));
	await page.goBack();
	await expect(collection.locator('li')).toHaveCount(pickupCount);
	await expect(current.getByRole('heading', { name: chronological.at(-1)!.title })).toBeVisible();
	await next.focus();
	await page.keyboard.press('Enter');
	await expect(current.getByRole('heading', { name: chronological.at(-1)!.title })).toBeVisible();
	for (const station of chronological.slice(0, -1).reverse()) {
		await previous.click();
		await expect(current.getByRole('heading', { name: station.title })).toBeVisible();
	}
	await expect(previous).toHaveAttribute('aria-disabled', 'true');
	await expect(
		collection.locator(`a[href^="/stations/${chronological.at(-1)!.slug}#skill-"]`).first()
	).toBeAttached();
});

test('controls remain reachable in a short viewport', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 500 });
	await page.goto('/');
	await expect(page.getByRole('link', { name: 'View CV', exact: true })).toBeInViewport();
	await expect(page.getByRole('button', { name: 'Previous' })).toBeInViewport();
	await expect(page.getByRole('button', { name: 'Next' })).toBeInViewport();
	await expect(page.getByRole('article', { name: 'Current checkpoint' })).toBeInViewport();
});

test('reduced motion uses discrete checkpoints and keyboard navigation', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/');
	await page.keyboard.press('Tab');
	await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
	await page.keyboard.press('Enter');
	const next = page.getByRole('button', { name: 'Next' });
	await next.focus();
	await page.keyboard.press('Enter');
	await expect(
		page.getByRole('article', { name: 'Current checkpoint' }).getByRole('heading', {
			name: chronological[1].title
		})
	).toBeVisible();
	await expect(page.locator('.road-lines')).toHaveCSS('stroke-dashoffset', '0px');
	await expect(page.getByRole('link', { name: 'View CV', exact: true })).toBeInViewport();
	await page.getByRole('link', { name: 'View CV', exact: true }).click();
	await expect(page).toHaveURL('/cv');
});

test('filters highlight related evidence on the track and narrow the classic CV', async ({
	page
}) => {
	await page.goto('/');
	const filter = page.getByLabel('Filter by skill, technology, or theme');
	const track = page.getByRole('list', { name: 'Career checkpoints, earliest first' });
	await filter.selectOption({ label: 'Azure AI Foundry' });
	await expect(page.getByRole('status')).toContainText('All stops remain available.');
	await expect(
		track.locator('[data-match="true"]').getByRole('heading', { name: 'Service Owner AI Services' })
	).toBeVisible();
	await expect(track.getByRole('heading', { level: 3 })).toHaveCount(career.stations.length);
	await page.getByRole('button', { name: 'Clear' }).click();
	await expect(track.locator('[data-match="true"]')).toHaveCount(0);

	await page.getByRole('link', { name: 'View CV', exact: true }).click();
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

test.describe('prerendered evidence without JavaScript', () => {
	test.use({ javaScriptEnabled: false });

	test('checkpoint and case-study links support fresh page loads', async ({ page }) => {
		await page.goto('/');
		await expect(page.getByRole('link', { name: 'View CV', exact: true })).toBeVisible();
		const track = page.getByRole('list', { name: 'Career checkpoints, earliest first' });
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
		await expect(page.locator(':target')).toHaveText('Java');
	});
});
