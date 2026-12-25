import { describe, expect, it } from "vitest";
import { formatTyLe, homQuaVN, khongCoDuLieu, ngayVN } from "../format";
import { BAO_CAO_MAU, BAO_CAO_RONG } from "../../../e2e/fixtures/daily-report";

describe("daily-report/format", () => {
  it("hôm qua theo giờ Việt Nam, không theo giờ UTC", () => {
    expect(homQuaVN(new Date("2026-12-24T17:30:00Z"))).toBe("2026-12-24");
    expect(homQuaVN(new Date("2026-12-24T16:30:00Z"))).toBe("2026-12-23");
    expect(homQuaVN(new Date("2026-12-31T17:30:00Z"))).toBe("2026-12-31");
  });
  it("dưới 10 người không ghi phần trăm", () => {
    expect(formatTyLe({ tu: 3, mau: 8 })).toBe("3/8");
    expect(formatTyLe({ tu: 6, mau: 12 })).toBe("6/12 (50%)");
    expect(formatTyLe({ tu: 0, mau: 0 })).toBe("chưa đủ dữ liệu");
  });
  it("ngày hiển thị dd/mm/yyyy", () => expect(ngayVN("2026-12-24")).toBe("24/12/2026"));
  it("báo cáo toàn số 0 là không có dữ liệu", () => {
    expect(khongCoDuLieu(BAO_CAO_RONG)).toBe(true);
    expect(khongCoDuLieu(BAO_CAO_MAU)).toBe(false);
  });
});
