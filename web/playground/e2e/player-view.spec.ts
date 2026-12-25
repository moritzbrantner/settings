// What a player sees without developer details: plain state, search feedback, saved changes, the
// Apply bar and the sample game screen.
import { expect, test, type Page } from '@playwright/test';
import {
  applyButton,
  boolControl,
  categoryNav,
  choiceControl,
  editToNonDefault,
  enterText,
  exactField,
  fixture,
  gotoSetting,
  label,
  openPlayerView,
  row,
  searchBox,
  searchFor,
  showDeveloperDetails,
  t,
  type Definition,
} from './playground';

const definition = (id: string): Definition => {
  const found = fixture.definitions.find((candidate) => candidate.id === id);
  if (!found) throw new Error(`fixture is missing ${id}`);
  return found;
};

const captions = definition('accessibility.captions');
const resetButton = (page: Page, id: string) =>
  row(page, id).getByRole('button', { name: `Reset ${label(id)} to default` });

test('keys, scopes and apply modes stay hidden until developer details are on', async ({ page }) => {
  await openPlayerView(page);
  const captionsRow = await gotoSetting(page, captions);
  await expect(captionsRow).not.toContainText(captions.id);
  await expect(captionsRow).not.toContainText('Immediate');

  await showDeveloperDetails(page);
  await expect(captionsRow).toContainText(captions.id);
  await expect(captionsRow).toContainText('Immediate');

  // The choice is remembered.
  await page.reload();
  await expect(row(page, captions.id)).toContainText(captions.id);
});

test('a changed setting is marked, saved across a reload and can be reset', async ({ page }) => {
  await openPlayerView(page);
  const captionsRow = await gotoSetting(page, captions);
  await expect(resetButton(page, captions.id)).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Reset all settings' })).toBeDisabled();

  await boolControl(captionsRow, captions).click();
  await expect(captionsRow).toContainText('Modified');
  await expect(captionsRow).toContainText('Default: off');
  await expect(page.getByRole('status').filter({ hasText: 'Captions saved.' })).toBeVisible();

  await page.reload();
  await expect(boolControl(row(page, captions.id), captions)).toBeChecked();

  await resetButton(page, captions.id).click();
  await expect(boolControl(row(page, captions.id), captions)).not.toBeChecked();
  await expect(boolControl(row(page, captions.id), captions), 'focus stays in the row').toBeFocused();
});

test('search counts and marks matches, explains keyword matches and offers a way out', async ({
  page,
}) => {
  await openPlayerView(page);
  await searchFor(page, 'music');
  await expect(page.getByRole('status').filter({ hasText: '1 setting matches “music”' })).toBeVisible();
  await expect(row(page, 'audio.music_volume').locator('mark').first()).toHaveText('Music');

  await searchFor(page, 'subtitles');
  await expect(page.getByRole('main')).toContainText('also found as “subtitles”');

  await searchFor(page, 'no such setting');
  await expect(page.getByRole('main')).toContainText('No setting matches “no such setting”');
  await page.getByRole('button', { name: 'Clear search' }).click();
  await expect(searchBox(page)).toHaveValue('');
  await expect(searchBox(page)).toBeFocused();
  await expect(page.locator('[data-setting-id]').first()).toBeVisible();
});

test('resetting everything waits for Apply and says so', async ({ page }) => {
  await openPlayerView(page);
  await boolControl(await gotoSetting(page, captions), captions).click();
  await page.getByRole('button', { name: 'Reset all settings' }).click();
  await expect(
    page.getByRole('status').filter({ hasText: 'Every setting goes back to its default when you press Apply' }),
  ).toBeVisible();
  await applyButton(page).click();
  await expect(boolControl(row(page, captions.id), captions)).not.toBeChecked();
  await expect(page.getByRole('button', { name: 'Reset all settings' })).toBeDisabled();
});

test('a restart setting says so and reloading puts it into effect', async ({ page }) => {
  await openPlayerView(page);
  const rate = definition('audio.sample_rate');
  const rateRow = await gotoSetting(page, rate);
  await expect(rateRow).toContainText('Takes effect after a restart.');
  await editToNonDefault(page, rateRow, rate);
  await applyButton(page).click();
  await expect(page.getByText('Restart required')).toBeVisible();
  await page.getByRole('button', { name: 'Reload page' }).click();
  await expect(page.getByText('Restart required')).toHaveCount(0);
});

test('the Apply bar stays in view with night mode and low contrast on', async ({ page }) => {
  await openPlayerView(page);
  const night = definition('appearance.night_mode');
  await boolControl(await gotoSetting(page, night), night).click();
  const contrast = definition('appearance.contrast');
  await choiceControl(row(page, contrast.id), contrast).selectOption('low');
  const fov = definition('video.fov');
  await enterText(exactField(await gotoSetting(page, fov), fov), '100');
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(applyButton(page)).toBeInViewport();
});

test('the sample game screen follows captions, motion and colour vision', async ({ page }) => {
  await openPlayerView(page);
  const sample = page.locator('[data-interface-preview]');
  await expect(sample).not.toContainText('Footsteps');
  await boolControl(await gotoSetting(page, captions), captions).click();
  await expect(sample).toContainText('Footsteps');

  await expect(sample.locator('[data-moving="true"]')).toBeVisible();
  const motion = definition('accessibility.reduce_motion');
  await boolControl(row(page, motion.id), motion).click();
  await expect(sample.locator('[data-moving="false"]')).toBeVisible();

  const vision = definition('appearance.color_vision');
  await choiceControl(await gotoSetting(page, vision), vision).selectOption('tritanopia');
  await expect(sample.locator('[data-color-vision="tritanopia"]')).toBeVisible();
});

test.describe('phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('categories open from a picker that names the current one', async ({ page }) => {
    await openPlayerView(page);
    await expect(categoryNav(page)).toBeHidden();
    const picker = page.getByRole('button', { name: /^Category:/ });
    await picker.click();
    const audio = t('settings.category.audio');
    await categoryNav(page).getByRole('button', { name: audio }).click();
    await expect(categoryNav(page)).toBeHidden();
    await expect(picker).toHaveText(new RegExp(audio));
    await expect(row(page, 'audio.master_volume')).toBeVisible();
  });
});
