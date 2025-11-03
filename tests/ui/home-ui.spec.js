const { test, expect } = require('@playwright/test');
const { HomePage } = require('../pages/home');

test.describe('UI Test - Search weather successfully', () => {
  test('User can search for a valid city and see weather results', async ({ page }) => {
    const home = new HomePage(page);

    await home.goto();

    const testCity = 'Paris';
    await home.search(testCity);
    await home.waitForWeatherResult();

    await expect(home.cityName).toHaveText(new RegExp(testCity, 'i'), { timeout: 8000 });

    const cityText = await home.cityName.innerText();
    const tempText = await home.temp.innerText();
    const conditionText = await home.condition.innerText();

    expect(tempText).not.toContain('--');
    expect(/-?\d+°/.test(tempText)).toBeTruthy(); 
    expect(conditionText.length).toBeGreaterThan(1);

    console.log(`Weather loaded for ${cityText} — Temp: ${tempText} — Condition: ${conditionText}`);
  });
});
