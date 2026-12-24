import { expect, test } from "@playwright/test";

test("shows the company picker with stable direct sign-in routes", async ({ page }) => {
  await page.route("**/api/v1/auth/me", (route) =>
    route.fulfill({ status: 401, contentType: "application/json", body: '{"message":"Unauthorized"}' })
  );
  await page.route("**/api/v1/auth/refresh", (route) =>
    route.fulfill({ status: 401, contentType: "application/json", body: '{"message":"Unauthorized"}' })
  );

  await page.goto("/login");
  await expect(page.getByRole("heading", { name: "Find your workspace" })).toBeVisible();
  for (const [name, slug] of [
    ["Reliance Retail", "reliance-retail"],
    ["ICICI Bank", "icici-bank"],
    ["Blinkit", "blinkit"],
    ["Xpressbees", "xpressbees"]
  ]) {
    await expect(page.getByRole("link", { name: new RegExp(name) })).toHaveAttribute("href", `/login/${slug}`);
  }
});

test("redirects unknown company slugs to the safe company picker", async ({ page }) => {
  await page.goto("/login/not-a-company");
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("heading", { name: "Find your workspace" })).toBeVisible();
});

test("renders a separate configured page for every direct company URL", async ({ page }) => {
  await page.route("**/api/v1/auth/me", (route) =>
    route.fulfill({ status: 401, contentType: "application/json", body: '{"message":"Unauthorized"}' })
  );
  await page.route("**/api/v1/auth/refresh", (route) =>
    route.fulfill({ status: 401, contentType: "application/json", body: '{"message":"Unauthorized"}' })
  );

  for (const [name, slug, heading] of [
    ["Reliance Retail", "reliance-retail", "Sign in to Reliance Retail"],
    ["ICICI Bank", "icici-bank", "Sign in to ICICI Bank"],
    ["Blinkit", "blinkit", "Blinkit workspace sign-in"],
    ["Xpressbees", "xpressbees", "Sign in to Xpressbees"]
  ]) {
    await page.goto(`/login/${slug}`);
    await expect(page).toHaveTitle(`${name} employee sign-in | ERP workspace`);
    await expect(page.locator("main.branded-login")).toHaveAttribute("data-company", slug);
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
  }
});

test("keeps branded login usable at a narrow mobile width", async ({ page }) => {
  await page.route("**/api/v1/auth/me", (route) =>
    route.fulfill({ status: 401, contentType: "application/json", body: '{"message":"Unauthorized"}' })
  );
  await page.route("**/api/v1/auth/refresh", (route) =>
    route.fulfill({ status: 401, contentType: "application/json", body: '{"message":"Unauthorized"}' })
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/login/xpressbees");

  await expect(page.getByRole("heading", { name: "Sign in to Xpressbees" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
  const bodyWidth = await page.locator("body").evaluate((element) => element.scrollWidth);
  expect(bodyWidth).toBeLessThanOrEqual(390);
});

test("signs in and loads live workspace summary", async ({ page }) => {
  await page.route("**/api/v1/auth/me", (route) =>
    route.fulfill({ status: 401, contentType: "application/json", body: '{"message":"Unauthorized"}' })
  );
  await page.route("**/api/v1/auth/refresh", (route) =>
    route.fulfill({ status: 401, contentType: "application/json", body: '{"message":"Unauthorized"}' })
  );
  await page.route("**/api/v1/auth/login", (route) => {
    expect(route.request().postDataJSON()).toMatchObject({ companySlug: "reliance-retail" });
    return route.fulfill({
      status: 201,
      contentType: "application/json",
      body: JSON.stringify({
        mustChangePassword: false,
        user: {
          id: "user-1",
          email: "admin@example.test",
          displayName: "Test User",
          mustChangePassword: false,
          companyId: "company-1",
          companySlug: "reliance-retail",
          companyName: "Example Company",
          roles: [{ name: "Employee", companyId: "company-1", companyName: "Example Company" }]
        }
      })
    })
  });
  await page.route("**/api/v1/dashboard/summary", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        companyCount: 1,
        branches: 2,
        roleAssignments: 1,
        companies: [{ id: "company-1", name: "Example Company", branches: 2, roleAssignments: 1 }]
      })
    })
  );

  await page.goto("/login/reliance-retail");
  await page.getByLabel("Work email").fill("admin@example.test");
  await page.getByRole("textbox", { name: "Password" }).fill("long-and-strong-password");
  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(page.getByRole("heading", { name: "Good to see you, Test" })).toBeVisible();
  await expect(page.getByRole("option", { name: "Example Company" })).toBeAttached();
  await expect(page.getByRole("heading", { name: "Company overview" })).toBeVisible();
  await expect(page.getByText("Role assignments", { exact: true })).toBeVisible();
});

test("clears the authenticated session when refresh fails", async ({ page }) => {
  await page.route("**/api/v1/auth/me", (route) =>
    route.fulfill({ status: 401, contentType: "application/json", body: '{"message":"Unauthorized"}' })
  );
  await page.route("**/api/v1/auth/refresh", (route) =>
    route.fulfill({ status: 401, contentType: "application/json", body: '{"message":"Unauthorized"}' })
  );
  await page.route("**/api/v1/auth/login", (route) =>
    route.fulfill({
      status: 201,
      contentType: "application/json",
      body: JSON.stringify({
        mustChangePassword: false,
        user: {
          id: "user-1",
          email: "admin@example.test",
          displayName: "Test User",
          mustChangePassword: false,
          companyId: "company-1",
          companySlug: "reliance-retail",
          companyName: "Example Company",
          roles: [{ name: "Employee", companyId: "company-1", companyName: "Example Company" }]
        }
      })
    })
  );
  await page.route("**/api/v1/dashboard/summary", (route) =>
    route.fulfill({ status: 401, contentType: "application/json", body: '{"message":"Unauthorized"}' })
  );

  await page.goto("/login/reliance-retail");
  await page.getByLabel("Work email").fill("admin@example.test");
  await page.getByRole("textbox", { name: "Password" }).fill("long-and-strong-password");
  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("heading", { name: "Find your workspace" })).toBeVisible();
});

test("requests password recovery without exposing account lookup results", async ({ page }) => {
  await page.route("**/api/v1/auth/me", (route) =>
    route.fulfill({ status: 401, contentType: "application/json", body: '{"message":"Unauthorized"}' })
  );
  await page.route("**/api/v1/auth/refresh", (route) =>
    route.fulfill({ status: 401, contentType: "application/json", body: '{"message":"Unauthorized"}' })
  );
  await page.route("**/api/v1/auth/password-reset/request", (route) =>
    route.fulfill({
      status: 201,
      contentType: "application/json",
      body: '{"accepted":true}'
    })
  );

  await page.goto("/login/reliance-retail");
  await page.getByRole("link", { name: "Forgot password?" }).click();
  await page.getByLabel("Work email").fill("admin@example.test");
  await page.getByRole("button", { name: "Send reset link" }).click();

  await expect(page.getByRole("status")).toContainText("If an account exists");
});

test("submits a new password from a valid reset link", async ({ page }) => {
  await page.route("**/api/v1/auth/password-reset/confirm", (route) =>
    route.fulfill({
      status: 201,
      contentType: "application/json",
      body: '{"accepted":true}'
    })
  );

  await page.goto(`/reset-password?token=${"a".repeat(43)}`);
  await page.getByRole("textbox", { name: "New password", exact: true }).fill("a-new-secure-password");
  await page.getByLabel("Confirm new password").fill("a-new-secure-password");
  await page.getByRole("button", { name: "Update password" }).click();

  await expect(page.getByText("Your password has been updated. Sign in with the new password.")).toBeVisible();
});
