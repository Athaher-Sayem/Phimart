import { expect, test } from "@playwright/test";

const PASSWORD = "shopper-Pass-8316";

// Any uncaught error or broken request on a page fails the test that saw it.
test.beforeEach(async ({ page }) => {
  page.on("pageerror", (error) => {
    throw error;
  });
});

const register = async (page) => {
  const email = `shopper-${crypto.randomUUID()}@example.com`;
  await page.getByLabel("First name").fill("Sadia");
  await page.getByLabel("Last name").fill("Rahman");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByLabel("Repeat password").fill(PASSWORD);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText("Your account is ready")).toBeVisible();
  await logIn(page, email, PASSWORD);
};

const logIn = async (page, email, password) => {
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
};

const fillDelivery = async (page) => {
  await page.getByLabel("Delivery address").fill("12 Lake Road, Dhaka");
  await page.getByLabel("Phone number").fill("+8801700000000");
};

test("a new customer finds a product, buys it and cancels the order", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Shop products" }).first().click();
  await page.getByLabel("Search").fill("smartphone");
  await page.getByLabel("Search").press("Enter");
  await page.getByRole("link", { name: /Smartphone/ }).first().click();

  // Visitors are sent to log in, then returned to the product.
  await page.getByRole("button", { name: "Add to cart" }).click();
  await page.getByRole("link", { name: "Create an account" }).click();
  await register(page);
  await expect(page.getByRole("heading", { level: 1, name: /Smartphone/ })).toBeVisible();

  await page.getByRole("button", { name: "Increase quantity" }).click();
  await page.getByRole("button", { name: "Add to cart" }).click();
  await page.getByRole("link", { name: "View cart" }).click();
  await expect(page.getByRole("link", { name: "Cart, 2 items" })).toBeVisible();
  const forTwo = await page.getByTestId("cart-total").textContent();

  await page.getByRole("button", { name: "Decrease quantity" }).click();
  await expect(page.getByTestId("cart-total")).not.toHaveText(forTwo);
  const total = await page.getByTestId("cart-total").textContent();

  await page.getByRole("link", { name: "Go to checkout" }).click();
  await fillDelivery(page);
  await page.getByRole("button", { name: "Place order" }).click();
  await expect(page.getByText("Your order has been placed")).toBeVisible();
  await expect(page.getByText(`Total ${total}`)).toBeVisible();
  await expect(page.getByRole("link", { name: "Cart, 0 items" })).toBeVisible();

  await page.getByRole("button", { name: "Cancel order" }).click();
  await expect(page.getByText("Canceled")).toBeVisible();
  await expect(page.getByRole("button", { name: "Cancel order" })).toHaveCount(0);
});

test("a customer backs out of an online payment, then pays", async ({ page }) => {
  await page.goto("/register");
  await register(page);
  await expect(page.getByRole("heading", { name: "Hello, Sadia" })).toBeVisible();
  await page.goto("/shop/2");
  await page.getByRole("button", { name: "Add to cart" }).click();
  await page.getByRole("link", { name: "View cart" }).click();
  await page.getByRole("link", { name: "Go to checkout" }).click();

  await page.getByRole("button", { name: "Place order" }).click();
  await expect(page.getByText("Enter the delivery address")).toBeVisible();
  await fillDelivery(page);
  await page.getByLabel("Card or mobile banking").check();
  await page.getByLabel("Coupon").fill("nonsense");
  await page.getByLabel("Coupon").press("Enter");
  await expect(page.getByText("This coupon is not valid")).toBeVisible();
  await page.getByLabel("Coupon").fill("welcome10");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page.getByText("Coupon WELCOME10 applied")).toBeVisible();
  await page.getByRole("button", { name: "Place order" }).click();

  await page.getByRole("button", { name: "Go back" }).click();
  await expect(page.getByText("The payment was not completed")).toBeVisible();
  await page.getByRole("button", { name: "Pay now" }).click();
  await page.getByRole("button", { name: "Pay", exact: true }).click();
  await expect(page.getByText("Your payment is confirmed")).toBeVisible();
  await expect(page.getByText("Ready To Ship")).toBeVisible();
  await expect(page.getByText("Discount")).toBeVisible();
  await expect(page.getByRole("button", { name: /Pay now|Cancel order/ })).toHaveCount(0);
});

test("filters survive a refresh and the back button", async ({ page }) => {
  await page.goto("/shop");
  await page.getByLabel("Category").selectOption({ label: "Fashion" });
  await expect(page).toHaveURL(/category=2/);
  const count = page.getByText(/^\d+ products$/);
  const filtered = await count.textContent();
  await page.reload();
  await expect(count).toHaveText(filtered);
  await expect(page.getByLabel("Category")).toHaveValue("2");
  await page.getByRole("link", { name: /\$/ }).first().click();
  await page.goBack();
  await expect(count).toHaveText(filtered);
});

test("account pages ask visitors to log in and keep members in after a refresh", async ({ page }) => {
  await page.goto("/dashboard/orders");
  await expect(page.getByRole("heading", { name: "Log in" })).toBeVisible();
  await logIn(page, "staff@example.com", "wrong-password");
  await expect(page.getByRole("alert")).toContainText("No active account");
  await logIn(page, "staff@example.com", "staff-Pass-2741");
  await expect(page.getByRole("heading", { name: "All orders" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "All orders" })).toBeVisible();
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page.getByRole("heading", { name: "Log in" })).toBeVisible();
});

test("pages fit the screen without sideways scrolling", async ({ page }, info) => {
  for (const path of ["/", "/shop", "/shop/1", "/login", "/register", "/nowhere"]) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow, path).toBeLessThanOrEqual(0);
    await page.screenshot({ path: info.outputPath(`${path.replaceAll("/", "_")}.png`) });
  }
});

test("staff add a product, sell it and see the sale", async ({ page }) => {
  const name = `Desk lamp ${crypto.randomUUID().slice(0, 8)}`;
  await page.goto("/login");
  await logIn(page, "staff@example.com", "staff-Pass-2741");
  await expect(page.getByRole("heading", { name: "Shop overview" })).toBeVisible();

  await page.getByRole("link", { name: "Products", exact: true }).click();
  await page.getByRole("link", { name: "Add product" }).click();
  await page.getByLabel("Name").fill(name);
  await page.getByLabel("Description").fill("A small lamp for reading.");
  await page.getByLabel("Price (USD)").fill("20");
  await page.getByLabel("Stock").fill("3");
  await page.getByLabel("Category").selectOption({ label: "Electronics" });
  await page.getByRole("button", { name: "Add product" }).click();
  await expect(page.getByRole("heading", { name: "Edit product" })).toBeVisible();
  await page.getByLabel("Price (USD)").fill("25");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("The product is saved")).toBeVisible();

  const productId = page.url().split("/").pop();
  await page.goto(`/shop/${productId}`);
  await expect(page.getByText("$25.00")).toBeVisible();
  await page.getByRole("button", { name: "Add to cart" }).click();
  await page.getByRole("link", { name: "View cart" }).click();
  await page.getByRole("link", { name: "Go to checkout" }).click();
  await fillDelivery(page);
  await page.getByRole("button", { name: "Place order" }).click();
  const order = page.getByRole("article").filter({ hasText: name });
  for (const step of ["Ready To Ship", "Shipped", "Delivered"]) {
    await order.getByRole("button", { name: `Mark as ${step}` }).click();
  }
  await expect(order.getByText("Paid in cash")).toBeVisible();

  await order.getByRole("link", { name }).click();
  await page.getByLabel("Your rating").selectOption("4");
  await page.getByLabel("Your review").fill("Bright and quiet.");
  await page.getByRole("button", { name: "Post review" }).click();
  await expect(page.getByText("Bright and quiet.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Post review" })).toHaveCount(0);
  await page.getByRole("button", { name: "Save to wishlist" }).click();
  await expect(page.getByRole("button", { name: "Remove from wishlist" })).toBeVisible();
  await page.getByRole("link", { name: "Account" }).click();
  await page.getByRole("link", { name: "Wishlist" }).click();
  await expect(page.getByRole("heading", { name })).toBeVisible();
  await page.getByRole("link", { name: "Overview" }).click();
  await expect(page.getByText(name).first()).toBeVisible();
  await page.getByText("Show as a table").click();
  await expect(page.getByRole("table")).toContainText("$");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBeLessThanOrEqual(0);
  await page.screenshot({ path: test.info().outputPath("overview.png"), fullPage: true });
});

test("a visitor shops in Bangla and the choice is remembered", async ({ page }, info) => {
  await page.goto("/shop/1");
  await page.getByRole("button", { name: "বাংলা" }).click();
  await expect(page.getByRole("button", { name: "কার্টে যোগ করুন" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "bn");
  await page.screenshot({ path: info.outputPath("bangla-product.png") });

  for (const path of ["/", "/shop", "/register"]) {
    await page.goto(path);
    await expect(page.getByRole("link", { name: "লগ ইন" }).first()).toBeVisible();
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
  await page.goto("/shop");
  await expect(page.getByText(/^\d+টি পণ্য$/)).toBeVisible();
  await page.screenshot({ path: info.outputPath("bangla-shop.png") });
  await page.getByRole("button", { name: "English" }).click();
  await expect(page.getByRole("heading", { name: "Shop", exact: true })).toBeVisible();
});
