import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

interface TenantLoginFixture {
  slug: string;
  companyId: string;
  companyName: string;
  domainType: "BANKING" | "RETAIL" | "LOGISTICS";
  logoUrl?: string;
  expectedPath: string;
  portalTitle: string;
}

async function signInAsTenant(page: Page, tenant: TenantLoginFixture) {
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
          id: `${tenant.companyId}-user`,
          email: "admin@example.test",
          displayName: "Test User",
          mustChangePassword: false,
          companyId: tenant.companyId,
          companySlug: tenant.slug,
          companyName: tenant.companyName,
          domainType: tenant.domainType,
          logoUrl: tenant.logoUrl ?? null,
          primaryColor: "#df1e32",
          secondaryColor: "#03339f",
          accentColor: "#03339f",
          portalTitle: tenant.portalTitle,
          tagline: `${tenant.companyName} operations`
        }
      })
    })
  );
  await page.route("**/api/v1/dashboard/summary", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        companyCount: 1,
        branches: 2,
        roleAssignments: 1,
        companies: [{ id: tenant.companyId, name: tenant.companyName, branches: 2, roleAssignments: 1 }]
      })
    })
  );

  await page.goto(`/login/${tenant.slug}`);
  await page.getByLabel("Work email").fill("admin@example.test");
  await page.getByRole("textbox", { name: "Password" }).fill("long-and-strong-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(new RegExp(`${tenant.expectedPath.replaceAll("/", "\\/")}$`));
  await expect(page.getByRole("heading", { name: tenant.portalTitle })).toBeVisible();
  if (tenant.logoUrl) {
    await expect(page.locator("aside img")).toHaveAttribute("src", tenant.logoUrl);
    await expect(page.getByRole("img", { name: `${tenant.companyName} logo` }))
      .toHaveAttribute("src", tenant.logoUrl);
  }
}

interface QcLoginFixture {
  slug: string;
  companyId: string;
  companyName: string;
  portalTitle: string;
  email: string;
  logoUrl?: string;
}

async function signInAsQcTenant(page: Page, tenant: QcLoginFixture) {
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
          id: `${tenant.companyId}-user`,
          email: tenant.email,
          displayName: "QC User",
          mustChangePassword: false,
          companyId: tenant.companyId,
          companySlug: tenant.slug,
          companyName: tenant.companyName,
          domainType: "QUICK_COMMERCE_QC",
          logoUrl: tenant.logoUrl ?? null,
          primaryColor: "#6d28d9",
          secondaryColor: "#24133f",
          accentColor: "#f59e0b",
          portalTitle: tenant.portalTitle,
          tagline: "Quick delivery"
        }
      })
    })
  );
  await page.route(`**/api/v1/tenants/${tenant.slug}/branding`, (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        id: tenant.companyId,
        slug: tenant.slug,
        name: tenant.companyName,
        domainType: "QUICK_COMMERCE_QC",
        logoUrl: tenant.logoUrl ?? null,
        primaryColor: "#6d28d9",
        secondaryColor: "#24133f",
        accentColor: "#f59e0b",
        portalTitle: tenant.portalTitle,
        tagline: "Quick delivery",
        permissions: [
          "company.read",
          "qc.orders.read",
          "qc.orders.create",
          "qc.orders.update",
          "qc.pickers.read",
          "qc.pickers.create",
          "qc.pickers.update",
          "qc.cash.read",
          "qc.cash.create",
          "qc.cash.update",
          "audit.read"
        ]
      })
    })
  );
  await page.route("**/api/v1/qc/orders", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "[]" })
  );
  await page.route("**/api/v1/qc/workspace", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        id: tenant.companyId,
        slug: tenant.slug,
        name: tenant.companyName,
        domainType: "QUICK_COMMERCE_QC",
        logoUrl: tenant.logoUrl ?? null,
        primaryColor: "#6d28d9",
        secondaryColor: "#24133f",
        accentColor: "#f59e0b",
        portalTitle: tenant.portalTitle,
        tagline: "Quick delivery",
        permissions: [
          "company.read",
          "qc.orders.read",
          "qc.orders.create",
          "qc.orders.update",
          "qc.pickers.read",
          "qc.pickers.create",
          "qc.pickers.update",
          "qc.cash.read",
          "qc.cash.create",
          "qc.cash.update",
          "audit.read"
        ]
      })
    })
  );
  let overviewRequested = false;
  await page.route("**/api/v1/dashboard/summary", (route) => {
    overviewRequested = true;
    return route.fulfill({ status: 200, contentType: "application/json", body: "{}" });
  });

  await page.goto(`/login/${tenant.slug}`);
  await page.getByLabel("Work email").fill(tenant.email);
  await page.getByRole("textbox", { name: "Password" }).fill("long-and-strong-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/qc\/dashboard$/);
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await expect(page.getByText(tenant.portalTitle).first()).toBeVisible();
  if (tenant.logoUrl) {
    await expect(page.locator("aside img")).toHaveAttribute("src", tenant.logoUrl);
    await expect(page.locator("section[aria-label$='Quick Commerce workspace'] header img"))
      .toHaveAttribute("src", tenant.logoUrl);
  }
  return overviewRequested;
}

test.beforeEach(async ({ page }) => {
  await page.route("**/api/v1/tenants/*/branding", (route) => {
    const slug = new URL(route.request().url()).pathname.split("/").slice(-2, -1)[0] ?? "";
    const companyNames: Record<string, string> = {
      "reliance-retail": "Reliance Retail",
      "icici-bank": "ICICI Bank",
      blinkit: "Blinkit",
      xpressbees: "Xpressbees"
    };
    const domainTypes: Record<string, string> = {
      "reliance-retail": "RETAIL",
      "icici-bank": "BANKING",
      blinkit: "QUICK_COMMERCE_QC",
      xpressbees: "LOGISTICS"
    };
    if (!companyNames[slug]) {
      return route.fulfill({ status: 404, contentType: "application/json", body: '{"message":"Not found"}' });
    }
    const name = companyNames[slug] ?? "Tenant";
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        id: `tenant-${slug}`,
        slug,
        name,
        domainType: domainTypes[slug] ?? "RETAIL",
        logoUrl: null,
        primaryColor: "#2b8a15",
        secondaryColor: "#1e1f1e",
        accentColor: "#f7cb46",
        portalTitle: `${name} employee sign-in`,
        tagline: `${name} team workspace`
      })
    });
  });
});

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

  const logos = [
    ["ICICI Bank", "/brands/ICICI-Logo.png"],
    ["Reliance Retail", "/brands/Reliance-Retail-Logo.png"],
    ["Blinkit", "/brands/Blinkit-Logo.png"],
    ["Xpressbees", "/brands/Xpress-Bees-BlackX-Logo.png"]
  ] as const;
  for (const [companyName, logoUrl] of logos) {
    const logo = page.getByRole("link", { name: new RegExp(companyName) }).locator("img");
    await expect(logo).toHaveAttribute("src", logoUrl);
    await expect.poll(() =>
      logo.evaluate((image) => (image as HTMLImageElement).naturalWidth)
    ).toBeGreaterThan(0);
  }
});

test("uses the mapped assets on Xpressbees and Blinkit sign-in headers", async ({ page }) => {
  await page.route("**/api/v1/auth/me", (route) =>
    route.fulfill({ status: 401, contentType: "application/json", body: '{"message":"Unauthorized"}' })
  );
  await page.route("**/api/v1/auth/refresh", (route) =>
    route.fulfill({ status: 401, contentType: "application/json", body: '{"message":"Unauthorized"}' })
  );
  await page.route("**/api/v1/tenants/xpressbees/branding", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        id: "xpressbees-company",
        slug: "xpressbees",
        name: "Xpressbees",
        domainType: "LOGISTICS",
        logoUrl: "/brands/Xpress-Bees-BlackX-Logo.png",
        primaryColor: "#f16628",
        secondaryColor: "#1e1f1e",
        accentColor: "#f16628",
        portalTitle: "Xpressbees workspace",
        tagline: "Logistics"
      })
    })
  );
  await page.route("**/api/v1/tenants/blinkit/branding", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        id: "blinkit-company",
        slug: "blinkit",
        name: "Blinkit",
        domainType: "QUICK_COMMERCE_QC",
        logoUrl: "/brands/Blinkit-Logo.png",
        primaryColor: "#2b8a15",
        secondaryColor: "#1e1f1e",
        accentColor: "#f7cb46",
        portalTitle: "Blinkit workspace",
        tagline: "Quick commerce"
      })
    })
  );

  await page.goto("/login/xpressbees");
  const xpressbeesLogo = page.locator(".branded-login__brand-logo");
  await expect(xpressbeesLogo).toHaveAttribute("src", "/brands/Xpress-Bees-BlackX-Logo.png");
  await expect(xpressbeesLogo).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await page.goto("/login/blinkit");
  const blinkitLogo = page.locator(".branded-login__brand-logo");
  await expect(blinkitLogo).toHaveAttribute("src", "/brands/Blinkit-Logo.png");
  await expect(blinkitLogo).not.toHaveClass(/light-surface/);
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

  for (const [name, slug, heading, logoUrl] of [
    ["Reliance Retail", "reliance-retail", "Sign in to Reliance Retail", "/brands/Reliance-Retail-Logo.png"],
    ["ICICI Bank", "icici-bank", "Sign in to ICICI Bank", "/brands/ICICI-Logo.png"],
    ["Blinkit", "blinkit", "Blinkit workspace sign-in", "/brands/Blinkit-Logo.png"],
    ["Xpressbees", "xpressbees", "Sign in to Xpressbees", "/brands/Xpress-Bees-BlackX-Logo.png"]
  ]) {
    await page.goto(`/login/${slug}`);
    await expect(page).toHaveTitle(`${name} employee sign-in | ERP workspace`);
    await expect(page.locator("main.branded-login")).toHaveAttribute("data-company", slug);
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
    await expect(page.locator(".branded-login__brand-logo")).toHaveAttribute("src", logoUrl);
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

test("redirects after sign-in to the authenticated tenant's industry workspace", async ({ page }) => {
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
          domainType: "RETAIL",
          logoUrl: "/brands/Reliance-Retail-Logo.png",
          primaryColor: "#df1e32",
          secondaryColor: "#03339f",
          accentColor: "#03339f",
          portalTitle: "Example Retail",
          tagline: "Retail operations",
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

  await expect(page).toHaveURL(/\/workspaces\/retail$/);
  await expect(page.getByRole("heading", { name: "Example Retail" })).toBeVisible();
  await expect(page.getByRole("option", { name: "Example Company" })).toBeAttached();
  await expect(page.locator("aside img")).toHaveAttribute("src", "/brands/Reliance-Retail-Logo.png");
  await expect(page.getByRole("img", { name: "Example Company logo" }))
    .toHaveAttribute("src", "/brands/Reliance-Retail-Logo.png");
});

test("routes banking and logistics tenants to their own industry workspaces", async ({ page }) => {
  for (const tenant of [
    {
      slug: "icici-bank",
      companyId: "icici-company",
      companyName: "ICICI Bank",
      domainType: "BANKING" as const,
      logoUrl: "/brands/ICICI-Logo.png",
      expectedPath: "/workspaces/banking",
      portalTitle: "ICICI Bank Treasury"
    },
    {
      slug: "xpressbees",
      companyId: "xpressbees-company",
      companyName: "Xpressbees",
      domainType: "LOGISTICS" as const,
      logoUrl: "/brands/Xpress-Bees-BlackX-Logo.png",
      expectedPath: "/workspaces/logistics",
      portalTitle: "Xpressbees Logistics"
    }
  ]) {
    await signInAsTenant(page, tenant);
  }
});

test("blocks a direct route into a different tenant domain", async ({ page }) => {
  const tenant = {
    slug: "reliance-retail",
    companyId: "retail-company",
    companyName: "Reliance Retail",
    domainType: "RETAIL" as const,
    logoUrl: "/brands/Reliance-Retail-Logo.png",
    expectedPath: "/workspaces/retail",
    portalTitle: "Reliance Retail"
  };
  await signInAsTenant(page, tenant);

  await page.evaluate(() => {
    window.history.pushState({}, "", "/qc/dashboard");
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
  await expect(page.getByRole("heading", { name: "403 · Workspace access denied" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Open your Retail workspace/ })).toHaveAttribute(
    "href",
    "/workspaces/retail"
  );
});

test("routes Blinkit to the QC workspace", async ({ page }) => {
  const overviewRequested = await signInAsQcTenant(page, {
    slug: "blinkit",
    companyId: "blinkit-company",
    companyName: "Blinkit",
    portalTitle: "Blinkit QC Ops",
    email: "qc@example.test",
    logoUrl: "/brands/Blinkit-Logo.png"
  });
  expect(overviewRequested).toBe(false);
});

test("routes any future QC tenant to the shared QC workspace", async ({ page }) => {
  const overviewRequested = await signInAsQcTenant(page, {
    slug: "future-qc",
    companyId: "qc-company",
    companyName: "RapidCart",
    portalTitle: "RapidCart QC Ops",
    email: "qc@example.test"
  });
  expect(overviewRequested).toBe(false);
});

test("QC order actions use the API and persisted audit log view", async ({ page }) => {
  await signInAsQcTenant(page, {
    slug: "blinkit",
    companyId: "blinkit-company",
    companyName: "Blinkit",
    portalTitle: "Blinkit QC Ops",
    email: "qc@example.test"
  });

  let createdOrder: Record<string, unknown> | null = null;
  await page.route("**/api/v1/qc/orders", async (route) => {
    if (route.request().method() === "POST") {
      const body = route.request().postDataJSON() as Record<string, unknown>;
      createdOrder = {
        ...body,
        id: "order-1",
        status: "PLACED",
        placedAt: "2026-12-25T10:00:00.000Z"
      };
      await route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify(createdOrder) });
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(createdOrder ? [createdOrder] : [])
    });
  });
  await page.route("**/api/v1/qc/audit-logs", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([{
        id: "audit-1",
        action: "qc.order.created",
        entityType: "QcOrder",
        entityId: "order-1",
        metadata: { externalOrderId: "ORDER-1042" },
        createdAt: "2026-12-25T10:00:00.000Z",
        actor: { displayName: "QC User" }
      }])
    })
  );

  await page.getByLabel("External order ID").fill("ORDER-1042");
  await page.getByLabel("Location reference").fill("store-7");
  await page.getByLabel("Total amount in INR").fill("459.00");
  await page.getByRole("button", { name: "Create order" }).click();
  await expect(page.getByText("ORDER-1042")).toBeVisible();
  expect(createdOrder).toMatchObject({
    externalOrderId: "ORDER-1042",
    locationRef: "store-7",
    totalAmount: "459.00"
  });
  expect(createdOrder).not.toHaveProperty("companyId");

  await page.getByRole("link", { name: "Audit Log" }).click();
  await expect(page.getByText("qc.order.created")).toBeVisible();
  await expect(page.getByText("QcOrder · QC User", { exact: true })).toBeVisible();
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
          domainType: "RETAIL",
          logoUrl: null,
          primaryColor: "#df1e32",
          secondaryColor: "#03339f",
          accentColor: "#03339f",
          portalTitle: "Example Retail",
          tagline: "Retail operations",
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
