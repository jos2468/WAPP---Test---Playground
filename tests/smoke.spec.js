const { test, expect } = require('@playwright/test');
const { HomePage } = require('./pages/home');

test.describe('Smoke Test', () => {
  test('Home page loads and main UI is visible', async ({ page }) => {
    const home = new HomePage(page);

    await home.goto();

    //Title should match real page title
    await expect(page).toHaveTitle(/Home|WeatherApp/i);

    //All locators exist in HomePage
    await expect(home.temp).toBeVisible();
    await expect(home.cityName).toBeVisible();
    await expect(home.searchInput).toBeVisible();
    await expect(home.submitButton).toBeVisible();
  });
});
