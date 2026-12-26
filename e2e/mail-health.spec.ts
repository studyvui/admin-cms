import { test, expect, type Page } from "@playwright/test";
import { loginAs, type SeedRole } from "./helpers/auth";
import { ApiMock } from "./helpers/mock-api";

const DUONG = /^\/admin\/mail-health$/;
const HONG = {
  trangThai: "do",
  tu: "2026-12-22T11:10:00.000Z",
  soHong: 8,
  theoMau: { "verify-email": 8 },
  maLoi: "BREVO_HTTP_401",
  hongGanNhat: "2026-12-25T16:40:56.000Z",
  phucHoiLuc: null,
};

async function mo(page: Page, res: unknown, status = 200, duong = "/courses") {
  let soLan = 0;
  const api = new ApiMock().onGet(DUONG, () => (soLan++, res), status);
  await api.install(page);
  await page.goto(duong);
  await expect(page.locator("main")).toBeVisible();
  return () => soLan;
}

test.describe("Cảnh báo gửi thư", () => {
  test.beforeEach(async ({ context }, info) => {
    await loginAs(context, (info.title.includes("editor") ? "editor" : "admin") as SeedRole);
  });

  test("đang hỏng: dải đỏ hiện trên nhiều trang, nằm trên nội dung", async ({ page }) => {
    await mo(page, HONG);
    for (const duong of ["/courses", "/users"]) {
      await page.goto(duong);
      const dai = page.getByRole("alert").filter({ hasText: "đang không gửi được thư" });
      await expect(dai).toContainText("18:10 ngày 22/12");
      await expect(dai).toContainText("8 mã xác minh email");
      await expect(dai).toContainText("Authorized IPs");
      const a = (await dai.boundingBox())!;
      const b = (await page.locator("main").boundingBox())!;
      expect(a.y + a.height).toBeLessThanOrEqual(b.y + 1);
    }
  });

  test("đã khôi phục: dải vàng", async ({ page }) => {
    await mo(page, { ...HONG, trangThai: "da-khoi-phuc", phucHoiLuc: "2026-12-25T16:52:47.000Z" });
    await expect(page.getByRole("status").filter({ hasText: "Đã gửi thư lại được từ 23:52 ngày 25/12" })).toBeVisible();
  });

  test("bình thường: không hiện gì", async ({ page }) => {
    const soLan = await mo(page, { ...HONG, trangThai: "binh-thuong", soHong: 0, theoMau: {} });
    await expect.poll(soLan).toBeGreaterThan(0);
    await expect(page.getByTestId("mail-health")).toHaveCount(0);
  });

  test("không đọc được tình trạng: báo nhẹ, trang vẫn dùng được", async ({ page }) => {
    await mo(page, { message: "x" }, 500);
    await expect(page.getByTestId("mail-health")).toContainText("Không kiểm tra được tình trạng gửi thư", { timeout: 15_000 });
  });

  test("editor không gọi API và không thấy cảnh báo", async ({ page }) => {
    const soLan = await mo(page, HONG);
    await page.waitForLoadState("networkidle");
    expect(soLan()).toBe(0);
    await expect(page.getByTestId("mail-health")).toHaveCount(0);
  });
});
