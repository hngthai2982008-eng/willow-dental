import { chromium, expect } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { client, sample } from "./http.mjs";

export async function browser({ base, staffPass, db }) {
  const browser = await chromium.launch({
    channel: "chromium",
    headless: true,
    args: ["--disable-background-networking"],
  });
  const errors = [],
    issues = [];
  const api = client(base);
  const folder =
    process.env.CAPTURE === "1" ? "docs/screenshots" : ".private/shots";
  mkdirSync(folder, { recursive: true });
  const open = async (width, timezoneId) => {
    const ctx = await browser.newContext({
      viewport: { width, height: width < 700 ? 844 : 960 },
      timezoneId,
      reducedMotion: "reduce",
    });
    const p = await ctx.newPage();
    p.setDefaultTimeout(6000);
    p.on("console", (m) => {
      if (m.type() === "error")
        errors.push(m.text().replace(/[a-f0-9]{64}/g, "[link]"));
    });
    p.on("pageerror", (e) => errors.push(e.message));
    return p;
  };
  const check = async (p, name, shot = false) => {
    await p.evaluate(() => document.fonts.ready);
    const width = p.viewportSize().width;
    const overflow = await p.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    assert(overflow <= 0, name + " scroll " + overflow);
    if (name === "home")
      await p
        .locator("main img")
        .first()
        .evaluate((img) => img.decode());
    const { violations } = await new AxeBuilder({ page: p }).analyze();
    if (shot)
      await p.screenshot({
        path: folder + "/" + name + "-" + width + ".png",
        animations: "disabled",
      });
    for (const v of violations.filter((v) =>
      ["critical", "serious"].includes(v.impact),
    )) {
      issues.push([
        width,
        name,
        v.id,
        v.nodes[0].target,
        v.nodes[0].failureSummary,
      ]);
    }
    console.log(
      name,
      width,
      "overflow",
      overflow,
      "axe",
      violations.map((v) => v.id + "/" + v.impact),
    );
  };
  const button = (p, name) => p.getByRole("button", { name, exact: true });
  const tabTo = async (p, el) => {
    for (let n = 0; n < 24; n++) {
      if (await el.evaluate((e) => document.activeElement === e)) return;
      await p.keyboard.press("Tab");
    }
    throw Error("Keyboard could not reach " + (await el.textContent()));
  };
  // Hold the first real response until the form has rendered its pending state.
  async function pendingChoices() {
    const p = await open(1440, "America/Chicago");
    const held = Promise.withResolvers();
    const service = p.getByRole("combobox", { name: "Service" });
    const dentist = p.getByRole("combobox", { name: "Dentist" });
    await p.goto(base + "/book?service=cosmetic-consultation");
    await p.route(
      "**/api/slots?*",
      async (route) => {
        const response = await route.fetch();
        await held.promise;
        await route.fulfill({ response });
      },
      { times: 1 },
    );
    try {
      const received = p.waitForRequest("**/api/slots?*");
      await button(p, "Find openings").click();
      await button(p, "Checking…").waitFor();
      await received;
      await check(p, "checking", true);
      const locked = [await service.isDisabled(), await dentist.isDisabled()];
      if (!locked[0]) await service.selectOption("protective-crowns");
      if (!locked[1]) await dentist.selectOption("ellis");
      held.resolve();
      await p.getByRole("radio").first().press("Space");
      const summary = await p.locator("main p:has(strong)").innerText();
      console.log(
        "Delayed openings: service/dentist locked",
        locked,
        summary.replaceAll("\n", " "),
      );
      assert.deepEqual(
        locked,
        [true, true],
        "Choices changed while first openings request was pending",
      );
      await expect(p.getByText(/Dr. Ivy Reed · 45 minutes/)).toBeVisible();
      assert.match(summary, /8:00 AM – 8:45 AM/);
      await button(p, "Back").click();
      await service.selectOption("protective-crowns");
      await dentist.selectOption("ellis");
      await button(p, "Find openings").click();
      await p.getByRole("radio").first().press("Space");
      await expect(p.getByText(/Dr. Ellis May · 90 minutes/)).toBeVisible();
      await expect(p.locator("main p:has(strong)")).toContainText(
        "8:00 AM – 9:30 AM",
      );
      await expect(
        p.getByRole("radio", { name: "4:00 PM", exact: true }),
      ).toHaveCount(0);
      await check(p, "selected", true);
      await button(p, "Confirm demo visit").click();
      await p.waitForURL(/\/visit\//);
      await p.reload();
      await expect(p.locator("main p:has(strong)")).toContainText(
        "8:00 AM – 9:30 AM",
      );
      await button(p, "Cancel visit").click();
      await button(p, "Yes, cancel visit").click();
      await expect(p.getByText("Visit cancelled")).toBeVisible();
      console.log(
        "PASS delayed response, changed selection and confirmed duration",
      );
    } finally {
      held.resolve();
      await p.context().close();
    }
  }
  async function overlappingMoves() {
    const choice = { ...sample, service: "protective-crowns" };
    const at = (time) => "2027-03-09T" + time + ":00.000Z";
    const {
      data: { token },
    } = await api("book", { ...choice, start: at("14:00") }, 201);
    const {
      data: { token: neighbor },
    } = await api("book", { ...choice, start: at("16:30") }, 201);
    const visitor = await open(390, "Pacific/Auckland");
    const desk = await open(1440, "America/Chicago");
    const visible = async (p, page, name) => {
      await button(p, "Rebook").click();
      await expect(p.getByText("Currently booked")).toBeVisible();
      await expect(page.getByText("Your visit is confirmed")).toHaveCount(0);
      await check(page, name, true);
      await button(p, "Find openings").click();
      await p.getByRole("radio").first().waitFor();
      return p
        .getByRole("radio")
        .evaluateAll((nodes) => nodes.map((n) => n.value));
    };
    try {
      await visitor.goto(base + "/visit/" + token);
      const guestStarts = await visible(visitor, visitor, "guest-rebook");
      await desk.goto(base + "/staff/sign-in");
      await desk
        .getByRole("combobox", { name: "Staff email" })
        .selectOption("desk@example.com");
      await desk.getByLabel("Demo password").fill(staffPass.desk);
      await button(desk, "Sign in").click();
      await desk.waitForURL(base + "/staff");
      const first = desk.getByRole("article").first();
      const deskStarts = await visible(first, desk, "desk-rebook");
      const { data: publicSlots } = await api(
        "slots?service=protective-crowns&dentist=ivy",
        null,
        200,
      );
      const shown = (starts) =>
        ["14:00", "14:30", "15:00", "15:30", "16:30"].filter((t) =>
          starts.includes(at(t)),
        );
      const result = {
        guest: shown(guestStarts),
        desk: shown(deskStarts),
        public: shown(publicSlots.map((s) => s.start)),
      };
      console.log("Move options in UTC", JSON.stringify(result));
      assert.deepEqual(
        result,
        { guest: ["14:30", "15:00"], desk: ["14:30", "15:00"], public: [] },
        "Only authorized moves may overlap the original visit",
      );
      for (const [page, form, name] of [
        [visitor, visitor, "guest-move"],
        [desk, first, "desk-move"],
      ]) {
        await form
          .getByRole("radio", { name: "8:30 AM", exact: true })
          .press("Space");
        await expect(
          form.locator("p").filter({ hasText: /Currently booked/ }),
        ).toContainText("8:00 AM – 9:30 AM");
        await expect(
          form.locator("p").filter({ hasText: /Proposed time/ }),
        ).toContainText("8:30 AM – 10:00 AM");
        await expect(page.getByText("Your visit is confirmed")).toHaveCount(0);
        await form
          .locator("p")
          .filter({ hasText: /Proposed time/ })
          .evaluate((e) => e.scrollIntoView({ block: "center" }));
        await check(page, name, true);
      }
      await button(first, "Confirm new time").click();
      await desk.waitForURL(base + "/staff?date=2027-03-09&dentist=ivy");
      await expect(
        desk.getByRole("article").first().locator("p:has(strong)"),
      ).toContainText("8:30 AM – 10:00 AM");
      await visitor.reload();
      await expect(visitor.locator("main p:has(strong)")).toContainText(
        "8:30 AM – 10:00 AM",
      );
      console.log(
        "PASS guest and desk move options, public exclusions and overlapping desk move",
      );
    } finally {
      await visitor.context().close();
      await desk.context().close();
      await api("cancel", { token }, 200);
      await api("cancel", { token: neighbor }, 200);
    }
  }
  try {
    const failures = [];
    for (const scenario of [pendingChoices, overlappingMoves]) {
      try {
        await scenario();
      } catch (e) {
        console.error(scenario.name, e.message);
        failures.push(e);
      }
    }
    if (failures.length)
      throw new AggregateError(failures, "Booking regressions");
    for (const width of [360, 390, 768, 1440]) {
      const p = await open(width, "Asia/Ho_Chi_Minh");
      await p.goto(base);
      await check(p, "home", width === 1440 || width === 390);
      if (width === 1440) {
        await p.getByRole("button", { name: /quieter appointment/ }).click();
        const note = p.getByText(/does not collect preferences/);
        await expect(note).toBeVisible();
        await note.evaluate((el) => el.scrollIntoView({ block: "center" }));
        await check(p, "faq", true);
        await p.evaluate(() => scrollTo(0, 0));
      }
      assert(
        await p.evaluate(
          () =>
            matchMedia("(prefers-reduced-motion: reduce)").matches &&
            getComputedStyle(document.querySelector("header a"))
              .transitionDuration.split(",")
              .every((t) => parseFloat(t) < 0.001),
        ),
      );
      if (width < 860) {
        const menu = button(p, "Open navigation menu");
        await menu.click();
        const nav = p.getByRole("navigation", { name: "Mobile navigation" });
        await expect(nav.getByRole("link", { name: "Practice" })).toBeFocused();
        await p.keyboard.press("Escape");
        await expect(menu).toBeFocused();
        await menu.click();
        await nav.getByText("Services").click();
      } else await p.getByRole("link", { name: "See all services" }).click();
      await p.waitForURL(base + "/services");
      await button(p, "Restorative").click();
      await expect(
        p.getByRole("link", { name: /^Select for visit/ }),
      ).toHaveCount(2);
      await check(p, "services");
      await p.getByRole("link", { name: /Select for visit .*Crowns/ }).click();
      await expect(p.getByRole("combobox", { name: "Service" })).toHaveValue(
        "protective-crowns",
      );
      await check(p, "book", width === 390);
      await p.context().close();
    }
    for (const [index, tz] of [
      "Asia/Ho_Chi_Minh",
      "Pacific/Auckland",
    ].entries()) {
      const p = await open(index ? 390 : 1440, tz);
      await p.goto(base + "/book");
      await tabTo(p, p.getByRole("combobox", { name: "Service" }));
      await p.keyboard.press("Tab");
      await expect(p.getByRole("combobox", { name: "Dentist" })).toBeFocused();
      if (index) await p.keyboard.press("ArrowDown");
      await p.keyboard.press("Tab");
      await p.keyboard.press("Tab");
      await expect(button(p, "Find openings")).toBeFocused();
      await p.keyboard.press("Enter");
      await expect(
        p.getByRole("heading", { name: "Choose an opening" }),
      ).toBeFocused();
      await check(p, "openings", !index);
      await p.keyboard.press("Tab");
      await expect(p.getByLabel(/Weekday \(/)).toBeFocused();
      await p.keyboard.press("Tab");
      await p.keyboard.press("Tab");
      await p.keyboard.press("Enter");
      await expect(p.locator("main").getByRole("alert")).toBeFocused();
      await p.keyboard.press("Tab");
      await p.keyboard.press("Tab");
      await expect(p.getByRole("radio").first()).toBeFocused();
      await p.keyboard.press("Space");
      await p.keyboard.press("Tab");
      await p.keyboard.press("Enter");
      await p.waitForURL(/\/visit\//);
      await expect(p.locator('main div[tabindex="-1"]')).toBeFocused();
      const visitURL = p.url();
      await p.reload();
      await expect(
        p.getByText("Tue, Mar 9, 2027", { exact: true }),
      ).toBeVisible();
      await expect(
        p
          .locator("main p:has(strong)")
          .filter({ hasText: /8:00 AM – 9:00 AM/ }),
      ).toBeVisible();
      const dentist = index ? "ellis" : "ivy";
      assert.equal(
        (
          await db.query(
            "select lower(period) as instant from visits where status='active' and dentist_id=$1",
            [dentist],
          )
        ).rows[0].instant.toISOString(),
        "2027-03-09T14:00:00.000Z",
      );
      await p.locator("summary").click();
      await expect(p.getByText(/Demo visit confirmed/)).toBeVisible();
      await check(p, "confirmation", !index);
      console.log("PASS keyboard and refresh", tz);
      if (index) {
        await button(p, "Rebook").click();
        await button(p, "Find openings").click();
        await p
          .locator("label")
          .filter({ has: p.getByRole("radio") })
          .first()
          .click();
        await button(p, "Confirm new time").click();
        await p.waitForURL((url) => url.href !== visitURL);
        await button(p, "Cancel visit").click();
        await button(p, "Yes, cancel visit").click();
        await expect(p.getByText("Visit cancelled")).toBeVisible();
      }
      await p.context().close();
    }
    const p = await open(1440, "America/Chicago");
    await p.goto(base + "/book");
    await button(p, "Find openings").click();
    const current = p.getByRole("radio").first();
    const start = await current.inputValue();
    await current.press("Space");
    await api("book", { ...sample, start }, 201);
    await button(p, "Confirm demo visit").click();
    await expect(p.locator("main").getByRole("alert")).toBeFocused();
    await expect(p.locator("main").getByRole("alert")).toContainText(
      "Nearest opening",
    );
    assert(!(await p.locator('input[value="' + start + '"]').count()));
    await api("book", { ...sample, dentist: "ellis", start }, 201);
    await p.goto(base + "/staff");
    await expect(p).toHaveURL(base + "/staff/sign-in");
    await check(p, "signin");
    for (const role of ["ivy", "desk"]) {
      await p
        .getByRole("combobox", { name: "Staff email" })
        .selectOption(role + "@example.com");
      await p.getByLabel("Demo password").fill(staffPass[role]);
      await button(p, "Sign in").click();
      await p.waitForURL(base + "/staff");
      if (role === "ivy") {
        await expect(p.getByRole("article")).toHaveCount(2);
        await expect(p.getByText(/Dr. Ellis/)).toHaveCount(0);
        await expect(p.getByRole("combobox", { name: "Dentist" })).toHaveCount(
          0,
        );
      } else {
        await expect(p.getByRole("article")).toHaveCount(3);
        await check(p, "schedule", true);
        await p
          .getByRole("combobox", { name: "Dentist" })
          .selectOption("ellis");
        await button(p, "Show schedule").click();
        await expect(p.getByRole("article")).toHaveCount(1);
        await button(p, "Rebook").click();
        await button(p, "Find openings").click();
        await p.getByRole("radio").first().press("Space");
        await button(p, "Confirm new time").click();
        await expect(
          p
            .locator("main p:has(strong)")
            .filter({ hasText: /8:00 AM – 9:00 AM/ }),
        ).toBeVisible();
        await button(p, "Cancel visit").click();
        await button(p, "Yes, cancel visit").click();
        await expect(
          p.getByText("No visits scheduled for this day."),
        ).toBeVisible();
      }
      await button(p, "Sign out").click();
      await p.waitForURL(base + "/staff/sign-in");
    }
    const wrongHost = await open(1440, "America/Chicago");
    await wrongHost.goto(base.replace("127.0.0.1", "localhost") + "/book");
    await button(wrongHost, "Find openings").click();
    await wrongHost.getByRole("radio").first().press("Space");
    await button(wrongHost, "Confirm demo visit").click();
    await expect(wrongHost.locator("main").getByRole("alert")).toContainText(
      "http://127.0.0.1:4320",
    );
    await check(wrongHost, "local-address", true);
    await wrongHost.context().close();
    assert.deepEqual(issues, []);
    assert.deepEqual(errors, []);
    console.log(
      "PASS mobile menu, preselection, conflict, staff, console and axe",
    );
  } finally {
    if (errors.length || issues.length)
      console.log({ errors }, JSON.stringify(issues));
    await browser.close();
  }
}
