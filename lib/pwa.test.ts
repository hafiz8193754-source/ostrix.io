import { describe, expect, it } from "vitest";
import { installBannerAllowedOnPath, isDismissed, isIosSafari, isMobileUA } from "./pwa";

const IPHONE_SAFARI = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1";
const IPHONE_CHROME = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/123.0 Mobile/15E148 Safari/604.1";
const ANDROID = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0 Mobile Safari/537.36";
const MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15";

describe("install banner helpers", () => {
  it("detects mobile and iOS Safari", () => {
    expect(isMobileUA(ANDROID)).toBe(true);
    expect(isMobileUA(IPHONE_SAFARI)).toBe(true);
    expect(isMobileUA(MAC, 0)).toBe(false);
    expect(isMobileUA(MAC, 5)).toBe(true);
    expect(isIosSafari(IPHONE_SAFARI)).toBe(true);
    expect(isIosSafari(IPHONE_CHROME)).toBe(false);
    expect(isIosSafari(ANDROID)).toBe(false);
  });
  it("remembers dismissal for 14 days", () => {
    const now = Date.now();
    expect(isDismissed(null, now)).toBe(false);
    expect(isDismissed(String(now - 13 * 86400000), now)).toBe(true);
    expect(isDismissed(String(now - 15 * 86400000), now)).toBe(false);
    expect(isDismissed("abc", now)).toBe(false);
  });
  it("never shows on admin, visit or doctor dashboard", () => {
    expect(installBannerAllowedOnPath("/")).toBe(true);
    expect(installBannerAllowedOnPath("/doctors")).toBe(true);
    expect(installBannerAllowedOnPath("/admin")).toBe(false);
    expect(installBannerAllowedOnPath("/admin/doctors")).toBe(false);
    expect(installBannerAllowedOnPath("/visit/abc")).toBe(false);
    expect(installBannerAllowedOnPath("/doctor/dashboard")).toBe(false);
    expect(installBannerAllowedOnPath("/doctor/register")).toBe(true);
  });
});
