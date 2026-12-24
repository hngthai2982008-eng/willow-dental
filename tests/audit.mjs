import { chromium } from "@playwright/test";
import { launch } from "chrome-launcher";
import lighthouse from "lighthouse";
import { writeFileSync } from "node:fs";

export async function audit({ base }) {
  const chrome = await launch({
    chromePath: chromium.executablePath(),
    chromeFlags: [
      "--headless",
      "--disable-background-networking",
      "--disable-dev-shm-usage",
      "--no-first-run",
      "--disable-extensions",
    ],
  });
  try {
    const categories = [
      "performance",
      "accessibility",
      "best-practices",
      "seo",
    ];
    for (const [name, path] of [
      ["home", "/"],
      ["book", "/book"],
      ["services", "/services"],
    ]) {
      const { lhr } = await lighthouse(base + path, {
        port: chrome.port,
        logLevel: "error",
        onlyCategories: categories,
        output: "json",
      });
      writeFileSync(
        ".private/" + name + "-lighthouse.json",
        JSON.stringify(lhr),
      );
      const scores = categories.map((id) =>
        Math.round(lhr.categories[id].score * 100),
      );
      console.log(
        lhr.lighthouseVersion,
        name,
        lhr.configSettings.formFactor,
        lhr.configSettings.throttlingMethod,
        scores,
      );
      for (const category of categories)
        for (const { id, weight } of lhr.categories[category].auditRefs) {
          const a = lhr.audits[id];
          if (weight > 0 && a.score !== null && a.score < 0.95)
            console.log(id, a.score, a.displayValue ?? "");
        }
    }
  } finally {
    await chrome.kill();
  }
}
