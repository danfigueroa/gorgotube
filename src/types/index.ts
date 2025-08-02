export interface YouTubeChannel {
  id: string;
  name: string;
  customUrl?: string;
  thumbnailUrl: string;
  subscriberCount: number;
  videoCount: number;
  viewCount: number;
  addedAt: string;
}

export interface MonthlyStats {
  month: string; // YYYY-MM format
  views: number;
  shortsViews: number;
  regularViews: number;
  videoCount: number;
  shortsCount: number;
}

export interface ChannelStats {
  channelId: string;
  channelName: string;
  currentMonthViews: number;
  previousMonthViews: number;
  shortsViews: number;
  regularViews: number;
  viewsGrowth: number;
  viewsGrowthPercentage: number;
  // Contagem de vídeos e Shorts por mês
  currentMonthVideoCount: number;
  currentMonthShortsCount: number;
  previousMonthVideoCount: number;
  previousMonthShortsCount: number;
  videoCountGrowth: number;
  shortsCountGrowth: number;
  // Dados históricos (limitados aos 200 vídeos mais recentes)
  last12MonthsStats: MonthlyStats[];
  totalViewsLast12Months: number;
  bestMonth: MonthlyStats | null;
  worstMonth: MonthlyStats | null;
  lastUpdated: string;
}

export interface VideoStats {
  id: string;
  title: string;
  viewCount: number;
  publishedAt: string;
  duration: string;
  isShort: boolean;
}

export interface ChannelHistory {
  channelId: string;
  stats: ChannelStats[];
}

export interface AppData {
  channels: YouTubeChannel[];
  channelStats: ChannelStats[];
  history: ChannelHistory[];
  lastGenerated?: string;
}

export interface YouTubeApiResponse {
  items: {
    id: string;
    snippet: {
      title: string;
      customUrl?: string;
      thumbnails: {
        default: { url: string };
        medium: { url: string };
        high: { url: string };
      };
    };
    statistics: {
      subscriberCount: string;
      videoCount: string;
      viewCount: string;
    };
  }[];
}

export interface YouTubeSearchResponse {
  items: {
    id: {
      channelId: string;
    };
    snippet: {
      channelTitle: string;
      thumbnails: {
        default: { url: string };
      };
    };
  }[];
}

export interface YouTubeVideosResponse {
  items: {
    id: string;
    snippet: {
      title: string;
      publishedAt: string;
    };
    statistics: {
      viewCount: string;
    };
    contentDetails: {
      duration: string;
    };
  }[];
}