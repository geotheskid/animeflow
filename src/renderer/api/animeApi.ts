// HiAnime API wrapper — self-hosted instance
// Deploy https://github.com/metahat/hianime-api on Render/Railway/localhost
// Default: localhost:4000

const API_BASE = localStorage.getItem('animeflow:apiBase') || 'http://localhost:4000';

export interface AnimeResult {
  id: string;
  name: string;
  jname?: string;
  poster: string;
  duration: string;
  type: string;
  rating: string;
  episodes: { sub: number; dub: number };
}

export interface SearchResponse {
  currentPage: number;
  hasNextPage: boolean;
  totalPages: number;
  animes: AnimeResult[];
}

export interface AnimeInfo {
  anime: {
    info: {
      id: string;
      name: string;
      poster: string;
      description: string;
      stats: {
        rating: string;
        quality: string;
        episodes: { sub: number; dub: number };
        type: string;
        duration: string;
      };
    };
    moreInfo: {
      aired?: string;
      genres?: string[];
      status?: string;
      studios?: string;
      malscore?: string;
    };
  };
  seasons?: Array<{
    id: string;
    name: string;
    title: string;
    poster: string;
    isCurrent: boolean;
  }>;
  relatedAnimes?: AnimeResult[];
  recommendedAnimes?: AnimeResult[];
}

export interface Episode {
  number: number;
  title: string;
  episodeId: string;
  isFiller: boolean;
}

export interface Server {
  serverId: number;
  serverName: string;
}

export interface EpisodeServers {
  sub: Server[];
  dub: Server[];
  raw: Server[];
  episodeId: string;
  episodeNo: number;
}

export interface StreamSource {
  sources: Array<{
    url: string;
    isM3U8: boolean;
    quality?: string;
  }>;
  subtitles: Array<{
    lang: string;
    url: string;
  }>;
  headers?: {
    Referer?: string;
    'User-Agent'?: string;
  };
  anilistID?: number;
  malID?: number;
}

async function apiFetch<T>(endpoint: string): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(`API error ${resp.status}: ${url}`);
  const json = await resp.json();
  if (!json.success) throw new Error(json.message || 'API request failed');
  return json.data as T;
}

export const animeApi = {
  // Home page data
  async getHome() {
    return apiFetch<{
      spotlightAnimes: AnimeResult[];
      trendingAnimes: AnimeResult[];
      latestEpisodeAnimes: AnimeResult[];
      topUpcomingAnimes: AnimeResult[];
      topAiringAnimes: AnimeResult[];
      mostPopularAnimes: AnimeResult[];
      mostFavoriteAnimes: AnimeResult[];
      latestCompletedAnimes: AnimeResult[];
    }>('/api/v2/hianime/home');
  },

  // Search
  async search(query: string, page = 1, filters?: Record<string, string>) {
    const params = new URLSearchParams({ q: query, page: String(page), ...filters });
    return apiFetch<SearchResponse>(`/api/v2/hianime/search?${params}`);
  },

  // Autocomplete suggestions
  async suggest(query: string) {
    return apiFetch<{ suggestions: Array<{ id: string; name: string; poster: string; jname: string }> }>(
      `/api/v2/hianime/search/suggestion?q=${encodeURIComponent(query)}`
    );
  },

  // Anime details
  async getAnimeInfo(id: string) {
    return apiFetch<AnimeInfo>(`/api/v2/hianime/anime/${id}`);
  },

  // Episode list
  async getEpisodes(animeId: string) {
    return apiFetch<{ totalEpisodes: number; episodes: Episode[] }>(
      `/api/v2/hianime/anime/${animeId}/episodes`
    );
  },

  // Servers for an episode
  async getServers(episodeId: string) {
    return apiFetch<EpisodeServers>(
      `/api/v2/hianime/episode/servers?animeEpisodeId=${encodeURIComponent(episodeId)}`
    );
  },

  // Streaming source
  async getSource(episodeId: string, server = 'hd-1', category: 'sub' | 'dub' | 'raw' = 'sub') {
    return apiFetch<StreamSource>(
      `/api/v2/hianime/episode/sources?animeEpisodeId=${encodeURIComponent(episodeId)}&server=${server}&category=${category}`
    );
  },

  // Category browsing
  async getCategory(category: string, page = 1) {
    return apiFetch<SearchResponse>(`/api/v2/hianime/${category}?page=${page}`);
  },

  // Genre browsing
  async getGenre(genre: string, page = 1) {
    return apiFetch<SearchResponse>(`/api/v2/hianime/genre/${genre}?page=${page}`);
  },

  // Schedule
  async getSchedule(date: string) {
    return apiFetch<{ scheduledAnimes: AnimeResult[] }>(
      `/api/v2/hianime/schedule?date=${date}`
    );
  },
};
