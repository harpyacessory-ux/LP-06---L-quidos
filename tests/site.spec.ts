import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const forbidden = [
  /exclusiv[oa]/i,
  /distribuidora? autorizad[oa]/i,
  /representante oficial/i,
  /garante a segurança microbiológica/i,
];

test("página completa, SEO, palavra-chave, âncoras e claims proibidos", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page).toHaveTitle(/Filtro de líquidos industrial/);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("h1")).toContainText(/Filtro de líquidos\s*industrial/);
  await expect(page.locator(".solution-card")).toHaveCount(4);
  await expect(page.locator("#solucoes")).toHaveCount(1);
  await expect(page.locator("#cotacao")).toHaveCount(1);
  const badAnchors = await page
    .locator('a[href^="#"]')
    .evaluateAll((links) =>
      links
        .map((link) => link.getAttribute("href")!)
        .filter((href) => !document.getElementById(href.slice(1))),
    );
  expect(badAnchors).toEqual([]);
  const text = await page.locator("body").innerText();
  for (const claim of forbidden) expect(text).not.toMatch(claim);
  expect(
    await page
      .locator('script[type="application/ld+json"]')
      .evaluate((el) => JSON.parse(el.textContent || "{}")["@graph"].length),
  ).toBe(2);
  await expect(page.locator(".cookie-banner")).toBeHidden();
  expect(await page.locator('script[src*="googletagmanager"]').count()).toBe(0);
  expect(errors).toEqual([]);
});

test("FAQ e navegação móvel funcionam", async ({ page, isMobile }) => {
  await page.goto("/");
  if (isMobile) {
    await page.getByRole("button", { name: "Abrir menu" }).click();
    await expect(page.locator("#mobile-nav")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("#mobile-nav")).toBeHidden();
    await page.getByRole("button", { name: "Abrir menu" }).click();
    await page
      .locator("#mobile-nav")
      .getByRole("link", { name: "Linhas de produto" })
      .click();
    await expect(page.locator("#mobile-nav")).toBeHidden();
    await expect(page).toHaveURL(/#solucoes$/);
  }
  const question = page.locator(".faq-list details").first();
  await question.locator("summary").click();
  await expect(question).toHaveAttribute("open", "");
});

test("produto escolhido pré-preenche a cotação sem sobrescrever", async ({
  page,
}) => {
  await page.goto("/");
  const field = page.locator("#challenge");
  await page.getByRole("link", { name: "Cotar BEVPOR PH" }).click();
  await expect(field).toHaveValue(/BEVPOR PH/);
  await field.fill("Minha mensagem deve ser preservada.");
  await page.getByRole("link", { name: "Cotar PREPOR GP" }).click();
  await expect(field).toHaveValue("Minha mensagem deve ser preservada.");
  await field.fill("");
  await page.getByRole("link", { name: "Testar a integridade" }).click();
  await expect(field).toHaveValue(/PORECHECK IV/);
});

test("formulário exige consentimento e não envia dados", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Seu nome").fill("Pessoa de Teste");
  await page.getByLabel("Empresa", { exact: false }).fill("Indústria Teste");
  await page.getByLabel("E-mail profissional").fill("teste@example.com");
  await page.locator("#challenge").fill("Água, 2 m³/h, 0,2 µm.");
  const submit = page.locator("#contact-form button[type=submit]");
  await submit.click();
  await expect(page.locator("#form-feedback")).toBeEmpty();
  await page.getByRole("checkbox").check();
  await submit.click();
  await expect(page.locator("#form-feedback")).toContainText("não foram enviados");
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
});

test("análise WCAG", async ({ page }) => {
  await page.goto("/");
  await page.emulateMedia({ reducedMotion: "reduce" });
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(result.violations).toEqual([]);
});

test("layout sem rolagem horizontal", async ({ page }) => {
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      `overflow em ${width}px`,
    ).toBe(true);
  }
});
