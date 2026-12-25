import { test, expect } from "@playwright/test";
import { loginAs, type SeedRole } from "./helpers/auth";
import { ApiMock } from "./helpers/mock-api";
import { homQuaVN } from "../lib/daily-report/format";
import { BAO_CAO_MAU, BAO_CAO_RONG } from "./fixtures/daily-report";

const DUONG = /^\/admin\/analytics\/daily-report$/;

function dung(res: unknown = BAO_CAO_MAU, status = 200) {
  const ngayDaGoi: (string | null)[] = [];
  const api = new ApiMock().onGet(
    DUONG,
    (url: URL) => {
      ngayDaGoi.push(url.searchParams.get("day"));
      return res;
    },
    status,
  );
  return { api, ngayDaGoi };
}

test.describe("Báo cáo hằng ngày", () => {
  test.beforeEach(async ({ context }, info) => {
    await loginAs(context, (info.title.includes("editor") ? "editor" : "admin") as SeedRole);
  });

  test("mặc định xem hôm qua, ô ngày chặn hôm nay và ngày trước chiến dịch", async ({ page }) => {
    const { api, ngayDaGoi } = dung();
    await api.install(page);
    await page.goto("/daily-report");
    const oNgay = page.getByLabel("Ngày báo cáo");
    const homQua = homQuaVN(new Date());
    await expect(oNgay).toHaveValue(homQua);
    await expect(oNgay).toHaveAttribute("max", homQua);
    await expect(oNgay).toHaveAttribute("min", "2026-12-20");
    expect(ngayDaGoi[0]).toBe(homQua);
  });

  test("hiện đủ các mục và bảng bỏ dở", async ({ page }) => {
    await dung().api.install(page);
    await page.goto("/daily-report");
    for (const ten of ["Cần chú ý", "Người mới trong 7 ngày", "Chờ VIP", "Học gì", "Bài bị bỏ dở (7 ngày)", "Bài làm chậm (7 ngày)", "Quay lại học", "Hết VIP", "Xu hướng 14 ngày", "Giới hạn của số liệu"]) {
      await expect(page.getByRole("heading", { name: ten })).toBeVisible();
    }
    await expect(page.getByText("Học từ 2 ngày: 8/9 bé đã đạt bài đầu và đăng ký trước ngày này")).toBeVisible();
    const dongBo = page.getByRole("row", { name: /MAU_01/ });
    await expect(dongBo).toContainText("5/7");
    await expect(dongBo).toContainText("Câu 1–3: 4");
    await expect(dongBo).toContainText("Đang có VIP: 4");
    await expect(page.getByRole("row", { name: /Tính từ ngày có VIP/ })).toContainText("9/20 (45%)");
  });

  test("biểu đồ có chiều cao thật", async ({ page }) => {
    await dung().api.install(page);
    await page.goto("/daily-report");
    const svg = page.getByTestId("xu-huong").locator(".recharts-wrapper > svg");
    await expect(svg).toBeVisible();
    expect((await svg.boundingBox())!.height).toBeGreaterThan(100);
  });

  test("đổi ngày thì gọi lại đúng ngày đó", async ({ page }) => {
    const { api, ngayDaGoi } = dung();
    await api.install(page);
    await page.goto("/daily-report");
    await expect(page.getByRole("heading", { name: "Chờ VIP" })).toBeVisible();
    await page.getByLabel("Ngày báo cáo").fill("2026-12-22");
    await expect.poll(() => ngayDaGoi.at(-1)).toBe("2026-12-22");
  });

  test("xoá trắng ô ngày thì giữ ngày cũ, không gọi API với ngày rỗng", async ({ page }) => {
    const { api, ngayDaGoi } = dung();
    await api.install(page);
    await page.goto("/daily-report");
    await expect(page.getByRole("heading", { name: "Chờ VIP" })).toBeVisible();
    await page.getByLabel("Ngày báo cáo").fill("");
    await expect(page.getByRole("heading", { name: "Chờ VIP" })).toBeVisible();
    expect(ngayDaGoi).not.toContain("");
  });

  test("ngày không có gì", async ({ page }) => {
    await dung(BAO_CAO_RONG).api.install(page);
    await page.goto("/daily-report");
    await expect(page.getByText("Chưa có dữ liệu cho ngày này")).toBeVisible();
  });

  test("backend chưa cấu hình (503): hiện thông điệp, không trắng trang", async ({ page }) => {
    await dung({ statusCode: 503, message: "Báo cáo chưa được cấu hình" }, 503).api.install(page);
    await page.goto("/daily-report");
    await expect(page.getByText("Báo cáo chưa được cấu hình")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByLabel("Ngày báo cáo")).toBeVisible();
  });

  test("editor không xem được và không gọi API", async ({ page }) => {
    const { api, ngayDaGoi } = dung();
    await api.install(page);
    await page.goto("/daily-report");
    await expect(page.getByText("Bạn không có quyền truy cập trang này.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Báo cáo hằng ngày" })).toHaveCount(0);
    expect(ngayDaGoi).toEqual([]);
  });
});
