// Anime metadata and discovery powered by the public AniList GraphQL API.
// Streaming is intentionally handed off to official/licensed services listed by AniList.
// No self-hosted scraping backend is required for browsing or search.

const API_URL = 'https://graphql.anilist.co';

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
      banner?: string;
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
  externalLinks: Array<{ site: string; url: string; type?: string }>;
  seasons?: Array<{ id: string; name: string; title: string; poster: string; isCurrent: boolean }>;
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
  sources: Array<{ url: string; isM3U8: boolean; quality?: string }>;
  subtitles: Array<{ lang: string; url: string }>;
}

type AniListMedia = {
  id: number;
  title?: { romaji?: string | null; english?: string | null; native?: string | null };
  coverImage?: { large?: string | null; extraLarge?: string | null };
  bannerImage?: string | null;
  description?: string | null;
  format?: string | null;
  episodes?: number | null;
  duration?: number | null;
  averageScore?: number | null;
  seasonYear?: number | null;
  startDate?: { year?: number | null; month?: number | null; day?: number | null };
  status?: string | null;
  genres?: string[];
  studios?: { nodes?: Array<{ name: string }> };
  externalLinks?: Array<{ site: string; url: string; type?: string | null }>;
};

const MEDIA_FIELDS = `
  id
  title { romaji english native }
  coverImage { large extraLarge }
  bannerImage
  format
  episodes
  duration
  averageScore
  seasonYear
  startDate { year month day }
  status
  genres
  studios { nodes { name } }
`;

function mapMedia(m: AniListMedia): AnimeResult {
  const name = m.title?.english || m.title?.romaji || m.title?.native || 'Untitled anime';
  return {
    id: String(m.id),
    name,
    jname: m.title?.native || m.title?.romaji || '',
    poster: m.coverImage?.extraLarge || m.coverImage?.large || '',
    duration: m.duration ? `${m.duration} min` : '',
    type: m.format || 'ANIME',
    rating: m.averageScore ? (m.averageScore / 10).toFixed(1) : '',
    episodes: { sub: m.episodes || 0, dub: 0 },
  };
}

async function queryAniList<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  if (!response.ok) {
    throw new Error(`AniList request failed (${response.status}). Please try again in a moment.`);
  }
  const payload = await response.json();
  if (payload.errors?.length) {
    throw new Error(payload.errors.map((e: { message?: string }) => e.message || 'AniList API error').join('; '));
  }
  if (!payload.data) throw new Error('AniList returned an empty response.');
  return payload.data as T;
}

async function getPage(args: {
  search?: string;
  page?: number;
  sort?: string[];
  seasonYear?: number;
}): Promise<SearchResponse> {
  const query = `
    query ($page: Int, $search: String, $sort: [MediaSort], $seasonYear: Int) {
      Page(page: $page, perPage: 24) {
        pageInfo { currentPage hasNextPage total }
        media(type: ANIME, isAdult: false, search: $search, sort: $sort, seasonYear: $seasonYear) {
          ${MEDIA_FIELDS}
        }
      }
    }
  `;
  const data = await queryAniList<{ Page: { pageInfo: SearchResponse; media: AniListMedia[] } }>(
    query,
    { page: args.page || 1, search: args.search || null, sort: args.sort || ['TRENDING_DESC', 'POPULARITY_DESC'], seasonYear: args.seasonYear || null }
  );
  return {
    ...data.Page.pageInfo,
    animes: (data.Page.media || []).map(mapMedia),
  };
}

export const animeApi = {
  async getHome() {
    const [spotlight, trending, latest, popular, upcoming, airing, favorites, completed] = await Promise.all([
      getPage({ sort: ['TRENDING_DESC'] }),
      getPage({ sort: ['TRENDING_DESC'] }),
      getPage({ sort: ['UPDATED_AT_DESC'] }),
      getPage({ sort: ['POPULARITY_DESC'] }),
      getPage({ sort: ['POPULARITY_DESC'], seasonYear: new Date().getFullYear() }),
      getPage({ sort: ['SCORE_DESC'] }),
      getPage({ sort: ['FAVOURITES_DESC'] }),
      getPage({ sort: ['END_DATE_DESC'] }),
    ]);
    return {
      spotlightAnimes: spotlight.animes.slice(0, 8),
      trendingAnimes: trending.animes,
      latestEpisodeAnimes: latest.animes,
      topUpcomingAnimes: upcoming.animes,
      topAiringAnimes: airing.animes,
      mostPopularAnimes: popular.animes,
      mostFavoriteAnimes: favorites.animes,
      latestCompletedAnimes: completed.animes,
    };
  },

  async search(query: string, page = 1) {
    return getPage({ search: query, page, sort: ['SEARCH_MATCH', 'POPULARITY_DESC'] });
  },

  async suggest(query: string) {
    const result = await getPage({ search: query, page: 1, sort: ['SEARCH_MATCH'] });
    return {
      suggestions: result.animes.slice(0, 8).map(a => ({
        id: a.id, name: a.name, poster: a.poster, jname: a.jname || '',
      })),
    };
  },

  async getAnimeInfo(id: string) {
    const query = `
      query ($id: Int) {
        Media(id: $id, type: ANIME, isAdult: false) {
          ${MEDIA_FIELDS}
          description(asHtml: false)
          externalLinks { site url type }
        }
      }
    `;
    const data = await queryAniList<{ Media: AniListMedia | null }>(query, { id: Number(id) });
    const m = data.Media;
    if (!m) throw new Error('Anime not found.');
    const mapped = mapMedia(m);
    return {
      anime: {
        info: {
          id: mapped.id,
          name: mapped.name,
          poster: mapped.poster,
          banner: m.bannerImage || '',
          description: m.description || '',
          stats: {
            rating: mapped.rating,
            quality: '',
            episodes: { sub: m.episodes || 0, dub: 0 },
            type: mapped.type,
            duration: mapped.duration,
          },
        },
        moreInfo: {
          aired: m.seasonYear ? String(m.seasonYear) : '',
          genres: m.genres || [],
          status: m.status || '',
          studios: (m.studios?.nodes || []).map(s => s.name).join(', '),
          malscore: mapped.rating,
        },
      },
      externalLinks: (m.externalLinks || []).filter(link => link.url && link.type !== 'STREAMING' ? true : Boolean(link.url)),
      seasons: [],
      relatedAnimes: [],
      recommendedAnimes: [],
    } as AnimeInfo;
  },

  // AniList is a metadata catalogue, not a video host. Episode playback is provided
  // by licensed streaming services linked from each anime's detail page.
  async getEpisodes(_animeId: string) {
    return { totalEpisodes: 0, episodes: [] as Episode[] };
  },

  async getCategory(category: string, page = 1) {
    const sortByCategory: Record<string, string[]> = {
      trending: ['TRENDING_DESC'],
      'most-popular': ['POPULARITY_DESC'],
      'most-favorite': ['FAVOURITES_DESC'],
      'top-airing': ['SCORE_DESC'],
      'recently-completed': ['END_DATE_DESC'],
      'latest-episodes': ['UPDATED_AT_DESC'],
      upcoming: ['POPULARITY_DESC'],
    };
    return getPage({ page, sort: sortByCategory[category] || ['POPULARITY_DESC'] });
  },

  async getGenre(genre: string, page = 1) {
    const query = `
      query ($page: Int, $genre: String) {
        Page(page: $page, perPage: 24) {
          pageInfo { currentPage hasNextPage total }
          media(type: ANIME, isAdult: false, genre_in: [$genre], sort: [POPULARITY_DESC]) {
            ${MEDIA_FIELDS}
          }
        }
      }
    `;
    const data = await queryAniList<{ Page: { pageInfo: SearchResponse; media: AniListMedia[] } }>(query, { page, genre });
    return { ...data.Page.pageInfo, animes: (data.Page.media || []).map(mapMedia) };
  },
};
