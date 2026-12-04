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

// ── Danh sách đơn (PLAN muc 103 dot 2): xem + loc + xac nhan ngay tai dong ──────────────────────────────────
const LIST = /^\/admin\/payments\/bank-transfer$/;
const MA_A = "SVAAAAAAAA";
const MA_B = "SVBBBBBBBB";
const MA_C = "SVCCCCCCCC";
const confirmCua = (ma: string) => new RegExp(`^/admin/payments/bank-transfer/${ma}/confirm$`);

function danhSach(items: unknown[]) {
  return { items, total: items.length, page: 1, limit: 20 };
}

function bangDon(items: unknown[]) {
  const urls: URLSearchParams[] = [];
  const api = new ApiMock().onGet(LIST, (url: URL) => {
    urls.push(url.searchParams);
    return danhSach(items);
  });
  return { api, urls };
}

const BA_DON = () => [
  don({ code: MA_A, user: { id: "u1", email: "aaa@studyvui.vn", name: "Bé A" } }),
  don({ code: MA_B, expired: true, user: { id: "u2", email: "bbb@studyvui.vn", name: "Bé B" } }),
  don({ code: MA_C, status: "succeeded", user: { id: "u3", email: "ccc@studyvui.vn", name: "Bé C" } }),
];

test("danh sach don: du cot, giu thu tu server, nut Xac nhan chi o don dang cho", async ({ page }) => {
  const { api } = bangDon(BA_DON());
  await api.install(page);
  await page.goto("/bank-transfer");

  const bang = page.getByRole("table");
  await expect(bang.getByText(MA_A)).toBeVisible();
  await expect(bang.getByText(MA_B)).toBeVisible();
  await expect(bang.getByText(MA_C)).toBeVisible();
  await expect(page.getByRole("row").nth(1)).toContainText(MA_A); // hang du lieu dau tien = phan tu dau cua items (moi nhat truoc)
  await expect(bang.getByText("aaa@studyvui.vn")).toBeVisible();
  await expect(bang.getByText("399.000đ").first()).toBeVisible();
  await expect(bang.getByText("Đang chờ tiền")).toHaveCount(1);
  await expect(bang.getByText(/Quá 15 phút/)).toHaveCount(1);
  await expect(bang.getByText("Đã kích hoạt")).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Xác nhận", exact: true })).toHaveCount(2);
});

test("loc theo email / trang thai / so ngay gui dung tham so", async ({ page }) => {
  const { api, urls } = bangDon(BA_DON());
  await api.install(page);
  await page.goto("/bank-transfer");
  await expect.poll(() => urls.length).toBeGreaterThan(0);
  const dau = urls[0];
  expect(dau.get("status")).toBe("pending");
  expect(dau.get("days")).toBe("7");
  expect(dau.get("page")).toBe("1");
  expect(dau.get("limit")).toBe("20");
  expect(dau.has("q")).toBe(false);

  await page.getByLabel("Lọc theo email").fill("be@example.com");
  await expect.poll(() => urls.some((p) => p.get("q") === "be@example.com" && p.get("status") === "pending" && p.get("days") === "7")).toBe(true);

  await page.getByRole("combobox", { name: "Trạng thái" }).click();
  await page.getByRole("option", { name: "Tất cả" }).click();
  await expect.poll(() => urls.some((p) => p.get("status") === "all" && p.get("q") === "be@example.com")).toBe(true);

  await page.getByRole("combobox", { name: "Khoảng thời gian" }).click();
  await page.getByRole("option", { name: "Tất cả" }).click();
  await expect.poll(() => urls.some((p) => p.get("days") === "0" && p.get("status") === "all")).toBe(true);
});

test("xac nhan ngay tai dong: phai nhap lai so tien; xong thi danh sach duoc goi lai", async ({ page }) => {
  const { api, urls } = bangDon(BA_DON());
  api.onPost(confirmCua(MA_A), { code: MA_A, status: "succeeded", endsAt: "2027-12-04T10:00:00.000Z" });
  await api.install(page);
  await page.goto("/bank-transfer");
  await expect(page.getByRole("table").getByText(MA_A)).toBeVisible();

  await page.getByRole("row").nth(1).getByRole("button", { name: "Xác nhận", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText(MA_A);
  await expect(dialog).toContainText("aaa@studyvui.vn");

  await dialog.getByLabel(/Số tiền thực nhận/).fill("100000");
  await expect(dialog.getByText(/Số tiền không khớp đơn/)).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Xác nhận đã nhận tiền" })).toBeDisabled();
  expect(api.find("POST", confirmCua(MA_A))).toBeUndefined();

  const truoc = urls.length;
  await dialog.getByLabel(/Số tiền thực nhận/).fill("399.000");
  await dialog.getByRole("button", { name: "Xác nhận đã nhận tiền" }).click();
  await expect.poll(() => api.find("POST", confirmCua(MA_A))?.body).toBeTruthy();
  expect(api.find("POST", confirmCua(MA_A))!.body).toEqual({ receivedAmountVnd: 399000 });
  await expect(dialog.getByText(/Đã kích hoạt VIP thành công/)).toBeVisible();
  await expect.poll(() => urls.length).toBeGreaterThan(truoc); // danh sach duoc tai lai sau khi xac nhan
});
