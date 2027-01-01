// Capture anonymous public views only. Keep the last good file on any failure.
const { chromium } = require('playwright');
const { PNG } = require('pngjs');
const fs = require('node:fs');
const pages = [
    ['landing', '/', /machine learning|\bML\b/i],
    ['rlhf', '/concepts/rlhf', /RLHF|reinforcement learning/i],
    ['rope', '/studio/figures/rope-rotation', /rotary position|RoPE/i],
];

// GitHub's machines have no graphics card, and the homepage leaves out its grid on those. Hide that from the
// page: with reduced motion it draws the grid once, which a processor can manage.
function allowSoftwareDrawing() {
    const { getContext } = HTMLCanvasElement.prototype, { getExtension } = WebGL2RenderingContext.prototype;
    HTMLCanvasElement.prototype.getContext = function (type, options) {
        return getContext.call(this, type, { ...options, failIfMajorPerformanceCaveat: false });
    };
    WebGL2RenderingContext.prototype.getExtension = function (name) {
        return name === 'WEBGL_debug_renderer_info' ? null : getExtension.call(this, name);
    };
}

function changed(file, image) {
    if (!fs.existsSync(file)) return true;
    const old = PNG.sync.read(fs.readFileSync(file));
    const next = PNG.sync.read(image);
    if (old.width !== next.width || old.height !== next.height) return true;
    // Ignore subpixel variation in the animated artwork.
    let different = 0;
    for (let i = 0; i < next.data.length; i += 4) {
        if ([0, 1, 2].some(c => Math.abs(old.data[i+c] - next.data[i+c]) > 20)) different++;
    }
    return different > next.width * next.height * .001;
}

async function capture(browser, [name, path, expected]) {
    const page = await browser.newPage({
        viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce', colorScheme: 'dark'
    });
    try {
        await page.addInitScript(allowSoftwareDrawing);
        const url = 'https://liminalml.com' + path;
        const response = await page.goto(url, { waitUntil: 'load', timeout: 45000 });
        if (!response?.ok() || page.url() !== url) throw Error('Unexpected response for ' + url);
        await page.locator('h1').first().waitFor({ timeout: 12000 });
        const decline = page.getByRole('button', { name: 'Decline', exact: true });
        await decline.waitFor({ timeout: 3000 }).catch(() => {});
        if (await decline.isVisible()) await decline.click();
        await page.waitForFunction(() => !/preparing the scientific figure|we use cookies/i.test(document.body.innerText),
            null, { timeout: 15000 });
        if (name === 'landing') await page.locator('.hl-world[data-ready]').waitFor({ timeout: 30000 });
        await page.evaluate(() => document.fonts.ready);
        const body = await page.locator('body').innerText();
        if (!expected.test(body) || body.length < 200 || /application error|we use cookies/i.test(body)) {
            throw Error('Incomplete preview for ' + url);
        }
        const image = await page.screenshot({ animations: 'disabled', type: 'png' });
        if (image.length < (name === 'landing' ? 110000 : 25000)) throw Error('Empty preview for ' + url);
        const file = 'assets/liminalml/' + name + '.png';
        if (changed(file, image)) {
            fs.writeFileSync(file + '.tmp', image);
            fs.renameSync(file + '.tmp', file);
            console.log('Updated', file);
        } else console.log('Unchanged', file);
    } finally {
        await page.close();
    }
}

(async () => {
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
    try {
        for (const entry of pages) {
            try { await capture(browser, entry); }
            catch (error) { console.error(error); process.exitCode = 1; }
        }
    } finally { await browser.close(); }
})();
