import { test, expect } from "@playwright/test";
import { loginAs } from "./helpers/auth";
import { ApiMock } from "./helpers/mock-api";

// [PLAN.md muc 103 dot 2] Trang "Chuyen khoan": tra ma don (SV + 8 ky tu) roi xac nhan DA NHAN tien (nhap lai so tien tren sao ke)
// de kich hoat goi VIP. Spec: docs/superpowers/specs/2026-12-03-thanh-toan-qr-ma-don-design.md (repo STUDYVUI).

const MA = "SV7K3M9QX2";
const LOOKUP = new RegExp(`^/admin/payments/bank-transfer/${MA}$`);
const CONFIRM = new RegExp(`^/admin/payments/bank-transfer/${MA}/confirm$`);

function don(overrides: Record<string, unknown> = {}) {
  return {
    code: MA,
    status: "pending",
    expired: false,
    amountVnd: 399000,
    createdAt: "2026-12-03T10:00:00.000Z",
    user: { id: "u-student-0001", email: "student1@studyvui.vn", name: "Học sinh Một" },
    ...overrides,
  };
}

test.beforeEach(async ({ context }) => {
  await loginAs(context, "admin");
});

async function traMa(page: import("@playwright/test").Page, ma = MA) {
  await page.goto("/bank-transfer");
  await page.getByLabel("Mã đơn").fill(ma);
  await page.getByRole("button", { name: "Tra mã" }).click();
}

test("tra ma (go chu thuong) -> thay email, so tien, trang thai; nhap dung so tien -> POST {receivedAmountVnd} + bao da kich hoat", async ({ page }) => {
  const api = new ApiMock().onGet(LOOKUP, don()).onPost(CONFIRM, { code: MA, status: "succeeded", endsAt: "2027-12-03T10:00:00.000Z" });
  await api.install(page);
  await traMa(page, "sv7k3m9qx2");

  await expect(page.getByText("student1@studyvui.vn")).toBeVisible();
  await expect(page.getByText("399.000đ").first()).toBeVisible();
  await expect(page.getByText("Đang chờ tiền")).toBeVisible();

  await page.getByRole("button", { name: "Xác nhận đã nhận tiền" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel(/Số tiền thực nhận/).fill("399.000");
  await dialog.getByRole("button", { name: "Xác nhận đã nhận tiền" }).click();

  await expect.poll(() => api.find("POST", CONFIRM)?.body).toBeTruthy();
  expect(api.find("POST", CONFIRM)!.body).toEqual({ receivedAmountVnd: 399000 });
  await expect(dialog.getByText(/Đã kích hoạt/)).toBeVisible();
  await expect(dialog.getByText(/Hết hạn/)).toBeVisible();
});

test("nhap SAI so tien -> bao khong khop, nut xac nhan bi khoa, khong gui POST", async ({ page }) => {
  const api = new ApiMock().onGet(LOOKUP, don()).onPost(CONFIRM, {});
  await api.install(page);
  await traMa(page);

  await page.getByRole("button", { name: "Xác nhận đã nhận tiền" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel(/Số tiền thực nhận/).fill("100000");

  await expect(dialog.getByText(/Số tiền không khớp đơn/)).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Xác nhận đã nhận tiền" })).toBeDisabled();
  expect(api.find("POST", CONFIRM)).toBeUndefined();
});

test("don da kich hoat -> hien 'Da kich hoat', KHONG co nut xac nhan", async ({ page }) => {
  const api = new ApiMock().onGet(LOOKUP, don({ status: "succeeded" }));
  await api.install(page);
  await traMa(page);

  await expect(page.getByText("Đã kích hoạt")).toBeVisible();
  await expect(page.getByRole("button", { name: "Xác nhận đã nhận tiền" })).toHaveCount(0);
});

test("don pending da qua 15 phut -> canh bao 'qua 15 phut' nhung van xac nhan duoc", async ({ page }) => {
  const api = new ApiMock().onGet(LOOKUP, don({ expired: true }));
  await api.install(page);
  await traMa(page);

  await expect(page.getByText(/đã quá 15 phút/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Xác nhận đã nhận tiền" })).toBeEnabled();
});

test("ma sai dinh dang -> bao tai cho, khong goi API; ma khong ton tai (404) -> bao khong tim thay", async ({ page }) => {
  const api = new ApiMock().onGet(LOOKUP, { message: "Khong tim thay don chuyen khoan" }, 404);
  await api.install(page);
  await page.goto("/bank-transfer");

  await page.getByLabel("Mã đơn").fill("abc");
  await page.getByRole("button", { name: "Tra mã" }).click();
  await expect(page.getByText(/Mã đơn gồm SV \+ 8 ký tự/)).toBeVisible();

  await page.getByLabel("Mã đơn").fill(MA);
  await page.getByRole("button", { name: "Tra mã" }).click();
  await expect(page.getByText(/Không tìm thấy đơn/)).toBeVisible();
});

test("tai khoan khong phai admin -> khong co quyen truy cap trang", async ({ page, context }) => {
  await loginAs(context, "editor");
  const api = new ApiMock();
  await api.install(page);
  await page.goto("/bank-transfer");
  await expect(page.getByText("Bạn không có quyền truy cập trang này.")).toBeVisible();
  await expect(page.getByLabel("Mã đơn")).toHaveCount(0);
});
