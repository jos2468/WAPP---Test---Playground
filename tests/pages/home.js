class HomePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.searchInput = page.locator('#locationInput .search');
    this.submitButton = page.locator('#locationInput button[type="submit"]');

    // UI weather elements
    this.temp = page.locator('.temp');
    this.cityName = page.locator('.name');
    this.condition = page.locator('.condition');
  }

  async goto() {
    await this.page.goto('/');
    await this.page.waitForLoadState('domcontentloaded');
  }

  async search(city) {
    await this.searchInput.fill(city);
    await this.submitButton.click();
  }

  async waitForWeatherResult() {
    await this.page.waitForFunction(() => {
      const el = document.querySelector('.temp');
      return el && el.innerText && !el.innerText.includes('--');
    }, null, { timeout: 10000 });
  }
}

module.exports = { HomePage };
