export interface LinkDTO {
  id: string;
  slug: string;
  longUrl: string;
  title: string | null;
  clicks: number;
  qrDarkColor: string | null;
  qrLightColor: string | null;
  qrLogoUrl: string | null;
  qrFrameText: string | null;
  createdAt: string;
}

export interface AnalyticsDTO {
  deviceBreakdown: { name: string; value: number }[];
  osBreakdown: { name: string; value: number }[];
  totalClicks: number;
  recentEvents: {
    id: string;
    deviceType: string;
    os: string;
    browser: string | null;
    createdAt: string;
  }[];
}
