const { test, expect } = require('@playwright/test');
const { HomePage } = require('./pages/home');

test.describe('Negative Test - Invalid city search', () => {
  test('Shows alert when user enters an invalid city', async ({ page }) => {
    const home = new HomePage(page);

    await home.goto();

    const invalidCity = 'asldkfjasldkfjasdf'; 

    // Listen for alert popup
    page.once('dialog', async dialog => {
      expect(dialog.message()).toContain('City not found');
      console.log(`✅ Alert shown correctly: ${dialog.message()}`);
      await dialog.dismiss();
    });

    await home.search(invalidCity);

    // Wait briefly to ensure alert fired
    await page.waitForTimeout(1000);
  });
});
