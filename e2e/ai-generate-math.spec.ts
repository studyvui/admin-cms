import { test, expect } from "@playwright/test";
import { loginAs } from "./helpers/auth";
import { ApiMock } from "./helpers/mock-api";
import { MATH_LESSONS } from "./fixtures/data";

// Lưới test cho trang AI Sinh đề Toán. Viết TRƯỚC khi refactor (Phase 2) để chụp hành vi hiện tại.
// Sinh đề dùng Math.random (không seeded) → KHÔNG assert nội dung; assert số lượng/trạng thái.

async function setup(page: import("@playwright/test").Page) {
  const api = new ApiMock()
    .onGet(/^\/admin\/lessons$/, MATH_LESSONS)
    .onGet(/^\/admin\/question-templates$/, []); // chỉ built-in
  await api.install(page);
  return api;
}

test.beforeEach(async ({ context }) => {
  await loginAs(context, "admin");
});

test("render + tuần 1 bám bài học Toán + có mẫu built-in", async ({ page }) => {
  await setup(page);
  await page.goto("/ai-generate-math");
  await expect(
    page.getByRole("heading", { name: "AI Sinh đề Toán" }),
  ).toBeVisible();
  // Tuần 1 (mặc định) → hiện bài học Toán của tuần.
  await expect(page.getByText("G1_W01_MATH", { exact: true })).toBeVisible();
  await expect(page.getByText("Phép cộng trong 10")).toBeVisible();
  // Ngân hàng mẫu có ít nhất 1 built-in.
  await expect(page.getByText("⚙️ Built-in").first()).toBeVisible();
});

test("chọn mẫu → Generate sinh câu → bật nút Xuất Excel", async ({ page }) => {
  await setup(page);
  await page.goto("/ai-generate-math");

  const generateBtn = page.getByRole("button", { name: /Generate — Sinh/ });
  await expect(generateBtn).toBeDisabled(); // chưa chọn mẫu

  // Chọn mẫu built-in đầu tiên (click badge → bubble lên card chọn mẫu).
  await page.getByText("⚙️ Built-in").first().click();
  await expect(generateBtn).toBeEnabled();

  await generateBtn.click();

  // Sau khi sinh: nút "Xuất Excel" bật (câu calculation xuất được 12 cột).
  await expect(
    page.getByRole("button", { name: /Xuất Excel/ }),
  ).toBeEnabled();
  // Placeholder rỗng biến mất → có ít nhất 1 câu (hiện đáp án ✓).
  await expect(page.getByText("Chọn mẫu → bấm Generate")).toHaveCount(0);
  await expect(page.getByText(/^✓/).first()).toBeVisible();
});

// Mục 82: mẫu có điều kiện bất khả thi không được sinh đề sai — trang báo rõ, không lọt câu nào.
test("mẫu có điều kiện bất khả thi → Generate báo 'Không sinh được câu nào', Xuất Excel vẫn tắt", async ({ page }) => {
  const api = new ApiMock()
    .onGet(/^\/admin\/lessons$/, MATH_LESSONS)
    .onGet(/^\/admin\/question-templates$/, [
      {
        id: "tpl-bat-kha-thi",
        lessonType: "calculation",
        skill: "calculation",
        grade: 1,
        text: "Mẫu điều kiện bất khả thi {a}",
        formula: "a + 1",
        condition: "a > 100",
        vars: [{ name: "a", type: "number", min: 1, max: 10 }],
        distractorCount: 3,
        source: "user",
      },
    ]);
  await api.install(page);
  await page.goto("/ai-generate-math");

  await page.getByText("Mẫu điều kiện bất khả thi {a}").click();
  await page.getByRole("button", { name: /Generate — Sinh/ }).click();

  await expect(page.getByText(/Không sinh được câu nào/)).toBeVisible();
  await expect(page.getByRole("button", { name: /Xuất Excel/ })).toBeDisabled();
});

test("hộp soạn mẫu: Preview với điều kiện bất khả thi → báo 'Điều kiện quá chặt', không lỗi JS", async ({ page }) => {
  const pageErrors: Error[] = [];
  page.on("pageerror", (e) => pageErrors.push(e));
  await setup(page);
  await page.goto("/ai-generate-math");

  await page.getByRole("button", { name: /Thêm mẫu/ }).click();
  await page.getByPlaceholder("Tính: {a} + {b} = ?").fill("Tính: {a} + 1 = ?");
  await page.getByPlaceholder("a + b  hoặc  comparison").fill("a + 1");
  await page.getByPlaceholder(/vd: a >= b/).fill("a > 100");
  await page.getByRole("button", { name: /Preview/ }).click();

  await expect(page.getByText(/Điều kiện quá chặt/)).toBeVisible();
  expect(pageErrors).toHaveLength(0);
});

test("lớp 2 tuần 7: mẫu dạng ngược hiện '✔ Chuẩn GV', mẫu khác hiện 'Chưa kiểm chứng'", async ({ page }) => {
  const tuan7 = {
    ...MATH_LESSONS[0],
    id: "44444207-4444-4444-8444-444444444444",
    code: "G2_W07_MATH",
    week: 7,
    name: "Bảng trừ (qua 10); bài toán nhiều hơn, ít hơn",
    lessonType: "word_problem",
    skills: ["word_problem"],
  };
  await new ApiMock()
    .onGet(/^\/admin\/lessons$/, [...MATH_LESSONS, tuan7])
    .onGet(/^\/admin\/question-templates$/, [])
    .install(page);
  await page.goto("/ai-generate-math");
  await page.getByRole("combobox").first().click();
  await page.getByRole("option", { name: "Lớp 2" }).click();
  await page.locator('input[type="number"][max="35"]').fill("7");

  const mauNguoc = page.locator("div.cursor-pointer", { hasText: "dạng ngược" });
  await expect(mauNguoc).toHaveCount(1);
  await expect(mauNguoc.getByText("✔ Chuẩn GV", { exact: true })).toBeVisible();
  await expect(page.getByText("✔ Chuẩn GV", { exact: true })).toHaveCount(1);

  const mauCu = page.locator("div.cursor-pointer", { hasText: "Giải toán về ít hơn một số đơn vị" });
  await expect(mauCu.getByText("Chưa kiểm chứng", { exact: true })).toBeVisible();
});
