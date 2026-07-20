import { UAParser } from "ua-parser-js";

export type DeviceType = "Mobile" | "Desktop" | "Tablet" | "Other";
export type OSName = "iOS" | "Android" | "Windows" | "macOS" | "Linux" | "Other";

export function parseUserAgent(uaString: string | null) {
  const parser = new UAParser(uaString ?? "");
  const result = parser.getResult();

  let deviceType: DeviceType = "Desktop";
  const rawType = result.device.type;
  if (rawType === "mobile") deviceType = "Mobile";
  else if (rawType === "tablet") deviceType = "Tablet";
  else if (!rawType) deviceType = "Desktop";
  else deviceType = "Other";

  const osRaw = (result.os.name ?? "").toLowerCase();
  let os: OSName = "Other";
  if (osRaw.includes("ios")) os = "iOS";
  else if (osRaw.includes("android")) os = "Android";
  else if (osRaw.includes("windows")) os = "Windows";
  else if (osRaw.includes("mac")) os = "macOS";
  else if (osRaw.includes("linux")) os = "Linux";

  return {
    deviceType,
    os,
    browser: result.browser.name ?? "Unknown",
  };
}
