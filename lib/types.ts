export interface LinkDTO {
  id: string;
  slug: string;
  longUrl: string;
  title: string | null;
  clicks: number;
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
