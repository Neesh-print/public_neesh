import { cache } from 'react';
import { anonClient, hasSupabaseEnv } from './supabase';
import type {
  City,
  CityStore,
  CityTopItem,
  RankedStore,
  Publisher,
  Store,
  StoreNeighbor,
  StoreTitle,
  Tag,
  TagWithCount,
  Title,
  TitleFull,
  TitleStockist,
  TitleWithPublisher,
} from './types';

// A niche page publishes only when the tag has at least this many live
// titles. The launch data handoff moved this from the spec's 5 to 8: a
// six-title niche page is a thin programmatic page, the shape answer
// engines ignore. Identity tags never publish regardless of count; only
// category = 'subject' tags generate pages (see tagPublishes).
export const TAG_THRESHOLD = 8;
// Niche page size; also the ItemList JSON-LD cap.
export const PAGE_SIZE = 50;

// The visibility predicate (spec section 3) is enforced twice on purpose:
// explicitly in these queries and again by RLS on the anon key. The inner
// join on directory_publishers means titles whose publisher fails the
// publisher gate drop out via RLS even before the explicit filters.
// Public publisher columns only. contact_email, claimed_email, claim_method
// and eligibility_note are not readable by anon (column grants), so never
// select directory_publishers with *.
const PUBLISHER_COLUMNS =
  'id, name, slug, website, country, city, claimed, claimed_at, removed, eligible, created_from, stockist_page_url, stockist_status, stockist_checked_at, created_at, updated_at';
const TITLE_SELECT = `*, publisher:directory_publishers!inner(${PUBLISHER_COLUMNS})`;

// Review gate for public surfaces. Imported and admin-created rows stay off
// every public page and out of the sitemap until a person approves them
// (bulk imports land as review_status = pending). Reader additions are the
// one exception: they show at once, noindex, with a Reader-added tag (see
// isUnreviewedReaderRecord). RLS only hides rejected rows, so this filter
// is what keeps a pending import private.
export const PUBLIC_REVIEW_FILTER = 'review_status.eq.approved,created_from.eq.reader_created';

function visibleTitles(client = anonClient()) {
  return client
    .from('directory_titles')
    .select(TITLE_SELECT)
    .eq('removed', false)
    .in('status', ['active', 'dormant'])
    .or(PUBLIC_REVIEW_FILTER);
}

// Only subject tags at or over the threshold generate niche pages, enter
// the sitemap, or render as links. Identity tags store and can render as
// plain text on a profile, but get no page.
export function tagPublishes(tag: { category: string | null; live_count: number }): boolean {
  return tag.category === 'subject' && tag.live_count >= TAG_THRESHOLD;
}

export async function getFeaturedTitles(limit = 8): Promise<TitleWithPublisher[]> {
  if (!hasSupabaseEnv) return [];
  const { data } = await visibleTitles().order('updated_at', { ascending: false }).limit(limit);
  return (data as unknown as TitleWithPublisher[]) ?? [];
}

// Titles a space can order on Neesh today, newest listing first. Runs the
// "Ready to order" marquee on /spaces.
export async function getOrderableTitles(limit = 15): Promise<TitleWithPublisher[]> {
  if (!hasSupabaseEnv) return [];
  const { data } = await visibleTitles()
    .eq('available_on_neesh', true)
    .order('neesh_listed_at', { ascending: false, nullsFirst: false })
    .limit(limit);
  return (data as unknown as TitleWithPublisher[]) ?? [];
}

export async function getAllVisibleTitleSlugs(): Promise<
  { slug: string; updated_at: string }[]
> {
  if (!hasSupabaseEnv) return [];
  const { data } = await anonClient()
    .from('directory_titles')
    .select('slug, updated_at, publisher:directory_publishers!inner(id)')
    .eq('removed', false)
    .in('status', ['active', 'dormant'])
    // Sitemap: approved rows only. Unreviewed reader additions are noindex
    // and pending imports are not public yet.
    .eq('review_status', 'approved')
    .limit(10000);
  return (data ?? []).map((r) => ({ slug: r.slug, updated_at: r.updated_at }));
}

// Everything the catalog grid on the directory home needs. Paged in 1000-row
// chunks (PostgREST's default cap) so the index always holds every title; the
// grid paginates on the client so search and niche filters still cover the
// whole index. Pass `limit` only where a capped list is genuinely wanted.
export async function getCatalogTitles(limit?: number): Promise<TitleFull[]> {
  if (!hasSupabaseEnv) return [];
  const client = anonClient();
  const pageSize = 1000;
  const rows: (TitleWithPublisher & { directory_title_tags: TagLink[] })[] = [];
  for (let from = 0; ; from += pageSize) {
    const to = limit ? Math.min(from + pageSize, limit) - 1 : from + pageSize - 1;
    if (to < from) break;
    const { data, error } = await client
      .from('directory_titles')
      .select(`${TITLE_SELECT}, directory_title_tags(*, tag:directory_tags(*))`)
      .eq('removed', false)
      .in('status', ['active', 'dormant'])
      .or(PUBLIC_REVIEW_FILTER)
      .order('name')
      .order('id')
      .range(from, to);
    if (error || !data) break;
    rows.push(...(data as unknown as typeof rows));
    if (data.length < to - from + 1) break;
  }
  return rows.map((row) => ({
    ...row,
    tags: orderTags(row.directory_title_tags ?? []),
  }));
}

async function loadTitleBySlug(slug: string): Promise<TitleFull | null> {
  if (!hasSupabaseEnv) return null;
  const { data } = await anonClient()
    .from('directory_titles')
    .select(`${TITLE_SELECT}, directory_title_tags(*, tag:directory_tags(*))`)
    .eq('slug', slug)
    .eq('removed', false)
    .in('status', ['active', 'dormant'])
    .or(PUBLIC_REVIEW_FILTER)
    .maybeSingle();
  if (!data) return null;
  const row = data as unknown as TitleWithPublisher & {
    directory_title_tags: TagLink[];
  };
  return {
    ...row,
    tags: orderTags(row.directory_title_tags ?? []),
  };
}

// Every shop on the title's publisher's current stockist list. Read through
// v_title_stockists, a security_invoker view, so the stockists RLS (current
// links to eligible, non-removed publishers) applies. Paged because the
// largest list is close to PostgREST's default 1000-row cap.
export async function getTitleStockists(titleId: string): Promise<TitleStockist[]> {
  if (!hasSupabaseEnv) return [];
  const client = anonClient();
  const pageSize = 1000;
  const rows: TitleStockist[] = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await client
      .from('v_title_stockists')
      .select('store_slug, store_name, city, borough, country, city_slug, source_url, collected_at, list_scope')
      .eq('title_id', titleId)
      .order('store_slug')
      .range(from, from + pageSize - 1);
    if (error || !data) break;
    rows.push(...(data as TitleStockist[]));
    if (data.length < pageSize) break;
  }
  // A shop can appear twice (publisher-wide and title-specific links);
  // keep one row, preferring the title-specific one.
  const byStore = new Map<string, TitleStockist>();
  for (const r of rows) {
    const seen = byStore.get(r.store_slug);
    if (!seen || (seen.list_scope === 'publisher' && r.list_scope === 'title')) byStore.set(r.store_slug, r);
  }
  return [...byStore.values()];
}

// How many visible titles a publisher has in the Index. A publisher-wide
// stockist list only needs a caveat when it is shared by more than one.
export async function countPublisherTitles(publisherId: string): Promise<number> {
  if (!hasSupabaseEnv) return 0;
  const { count } = await anonClient()
    .from('directory_titles')
    .select('id', { count: 'exact', head: true })
    .eq('publisher_id', publisherId)
    .eq('removed', false)
    .in('status', ['active', 'dormant'])
    .or(PUBLIC_REVIEW_FILTER);
  return count ?? 0;
}

const STORE_COLUMNS =
  'id, slug, name, city, borough, country, website, claimed, claimed_at, address, instagram, hours, description, on_neesh';

async function loadStoreBySlug(slug: string): Promise<Store | null> {
  if (!hasSupabaseEnv) return null;
  const { data } = await anonClient()
    .from('directory_stores')
    .select(STORE_COLUMNS)
    .eq('slug', slug)
    .maybeSingle();
  return (data as Store | null) ?? null;
}

// Every Index title on a shop's shelf, one row per title (a title can come
// from both a publisher-wide and a title-specific link; keep the specific).
async function loadStoreTitles(slug: string): Promise<StoreTitle[]> {
  if (!hasSupabaseEnv) return [];
  const { data } = await anonClient()
    .from('v_store_titles')
    .select(
      'title_id, title_name, title_slug, cover, available_on_neesh, publisher_name, publisher_slug, list_scope, source_url, collected_at'
    )
    .eq('store_slug', slug)
    .order('title_name')
    .limit(1000);
  const byTitle = new Map<string, StoreTitle>();
  for (const row of (data as StoreTitle[]) ?? []) {
    const seen = byTitle.get(row.title_id);
    if (!seen || (seen.list_scope === 'publisher' && row.list_scope === 'title')) {
      byTitle.set(row.title_id, row);
    }
  }
  return [...byTitle.values()];
}

export async function getStoreNeighbors(slug: string, limit = 6): Promise<StoreNeighbor[]> {
  if (!hasSupabaseEnv) return [];
  const { data } = await anonClient().rpc('directory_store_neighbors', {
    p_slug: slug,
    p_limit: limit,
  });
  return (data as StoreNeighbor[]) ?? [];
}

// Slugs of stores with at least one current, visible Index title, for the
// stores sitemap. directory_listed_stores applies the visibility predicate
// in one pass; paging v_store_titles as anon times out. Throws on error so a
// partial sitemap is never served.
export async function getAllListedStoreSlugs(): Promise<{ slug: string; collected_at: string }[]> {
  if (!hasSupabaseEnv) return [];
  const client = anonClient();
  const pageSize = 1000;
  const rows: { slug: string; collected_at: string }[] = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await client
      .rpc('directory_listed_stores')
      .range(from, from + pageSize - 1);
    if (error) throw new Error(`directory_listed_stores failed: ${error.message}`);
    const page = (data as { slug: string; last_collected: string }[]) ?? [];
    rows.push(...page.map((r) => ({ slug: r.slug, collected_at: r.last_collected })));
    if (page.length < pageSize) break;
  }
  return rows;
}

// A city page is published (indexed, in the sitemap and on /cities) from
// this many shops; thinner cities still render, noindexed.
export const CITY_THRESHOLD = 3;

// Cities with no city page at all, by editorial choice: their pages 404 and
// nothing links to them. Their shops still appear on title and store pages.
const HIDDEN_CITY_SLUGS = ['tel-aviv', 'moscow', 'saint-petersburg'];

export function isCityHidden(slug: string | null): boolean {
  return slug !== null && HIDDEN_CITY_SLUGS.includes(slug);
}

export function isCityPublished(city: Pick<City, 'slug' | 'store_count'>): boolean {
  return city.store_count >= CITY_THRESHOLD && !HIDDEN_CITY_SLUGS.includes(city.slug);
}

const CITY_COLUMNS = 'slug, name, country, store_count, title_count, updated_at';

async function loadCityBySlug(slug: string): Promise<City | null> {
  if (!hasSupabaseEnv) return null;
  const { data } = await anonClient()
    .from('directory_cities')
    .select(CITY_COLUMNS)
    .eq('slug', slug)
    .maybeSingle();
  const city = (data as City | null) ?? null;
  return city && !isCityHidden(city.slug) ? city : null;
}

export async function getCityFor(name: string, country: string): Promise<City | null> {
  if (!hasSupabaseEnv) return null;
  const { data } = await anonClient()
    .from('directory_cities')
    .select(CITY_COLUMNS)
    .eq('name', name)
    .eq('country', country)
    .maybeSingle();
  const city = (data as City | null) ?? null;
  return city && !isCityHidden(city.slug) ? city : null;
}

// Published cities, most shops first: the live city ranking.
export async function getPublishedCities(): Promise<City[]> {
  if (!hasSupabaseEnv) return [];
  const { data } = await anonClient()
    .from('directory_cities')
    .select(CITY_COLUMNS)
    .gte('store_count', CITY_THRESHOLD)
    .not('slug', 'in', `(${HIDDEN_CITY_SLUGS.join(',')})`)
    .order('store_count', { ascending: false })
    .order('title_count', { ascending: false })
    .order('name')
    .limit(2000);
  return (data as City[]) ?? [];
}

export async function getCityStores(slug: string): Promise<CityStore[]> {
  if (!hasSupabaseEnv) return [];
  const { data } = await anonClient().rpc('directory_city_stores', { p_slug: slug }).limit(2000);
  return (data as CityStore[]) ?? [];
}

export async function getCityTopItems(slug: string, limit = 10): Promise<CityTopItem[]> {
  if (!hasSupabaseEnv) return [];
  const { data } = await anonClient().rpc('directory_city_top_titles', {
    p_slug: slug,
    p_limit: limit,
  });
  return (data as CityTopItem[]) ?? [];
}

// The spaces ranking: spaces carrying at least STORE_RANK_MIN Index titles,
// most titles first, minus spaces in hidden cities.
export const STORE_RANK_MIN = 3;

export async function getStoreRanking(): Promise<RankedStore[]> {
  if (!hasSupabaseEnv) return [];
  const client = anonClient();
  const pageSize = 1000;
  const rows: RankedStore[] = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await client
      .rpc('directory_store_ranking', { p_min: STORE_RANK_MIN })
      .range(from, from + pageSize - 1);
    if (error) throw new Error(`directory_store_ranking failed: ${error.message}`);
    const page = (data as RankedStore[]) ?? [];
    rows.push(...page);
    if (page.length < pageSize) break;
  }
  return rows.filter((s) => !isCityHidden(s.city_slug));
}

// Slugs of the spaces that stock through Neesh, for the tag in shop lists.
export async function getOnNeeshStoreSlugs(): Promise<Set<string>> {
  if (!hasSupabaseEnv) return new Set();
  const { data } = await anonClient().from('directory_stores').select('slug').eq('on_neesh', true);
  return new Set(((data as { slug: string }[]) ?? []).map((r) => r.slug));
}

// Every listed space, for the "plus N more" line under the ranking.
export async function countListedStores(): Promise<number> {
  if (!hasSupabaseEnv) return 0;
  const { count } = await anonClient().rpc(
    'directory_store_ranking',
    { p_min: 1 },
    { count: 'exact', head: true }
  );
  return count ?? 0;
}

// One directory_title_tags row with its tag. is_primary arrives through the
// row's *, so these reads keep working on a database that predates the
// column (every link then reads as not primary).
export interface TagLink {
  is_primary?: boolean | null;
  tag: Tag | null;
}

// The primary niche first, then other subject tags, then identity tags, so
// tags[0] is always the primary niche. Titles whose publisher has not chosen
// a primary keep the database order among subject tags.
export function orderTags(links: TagLink[]): Tag[] {
  const rank = (link: TagLink) =>
    link.tag?.category === 'subject' ? (link.is_primary ? 0 : 1) : 2;
  return [...links]
    .filter((link): link is TagLink & { tag: Tag } => Boolean(link.tag))
    .sort((a, b) => rank(a) - rank(b))
    .map((link) => link.tag);
}

async function loadPublisherBySlug(
  slug: string
): Promise<{ publisher: Publisher; titles: Title[] } | null> {
  if (!hasSupabaseEnv) return null;
  const client = anonClient();
  const { data: publisher } = await client
    .from('directory_publishers')
    .select(PUBLISHER_COLUMNS)
    .eq('slug', slug)
    .maybeSingle();
  if (!publisher) return null;
  const { data: titles } = await client
    .from('directory_titles')
    .select('*')
    .eq('publisher_id', publisher.id)
    .eq('removed', false)
    .in('status', ['active', 'dormant'])
    .or(PUBLIC_REVIEW_FILTER)
    .order('name');
  // A publisher with no public title has no page yet (its titles may still
  // be awaiting review).
  if (!titles || titles.length === 0) return null;
  return { publisher: publisher as Publisher, titles: titles as Title[] };
}

export async function getAllVisiblePublisherSlugs(): Promise<
  { slug: string; updated_at: string }[]
> {
  if (!hasSupabaseEnv) return [];
  const { data } = await anonClient()
    .from('directory_publishers')
    .select('slug, updated_at, directory_titles!inner(id)')
    .eq('removed', false)
    .eq('eligible', true)
    // Reader-added publishers are left out: anon cannot read their review
    // state (column grant), and their titles carry them into the index.
    .neq('created_from', 'reader_created')
    // A publisher page is in the sitemap only once it has a public title, so
    // a publisher created by a pending import waits with its titles.
    .eq('directory_titles.removed', false)
    .in('directory_titles.status', ['active', 'dormant'])
    .eq('directory_titles.review_status', 'approved')
    .limit(10000);
  return (data ?? []).map((r) => ({ slug: r.slug, updated_at: r.updated_at }));
}

// Tag counts come through the RLS-filtered title_tags rows, so live_count is
// the count of visible titles, which is what the 5-title threshold needs.
export async function getTagsWithCounts(): Promise<TagWithCount[]> {
  if (!hasSupabaseEnv) return [];
  const { data } = await anonClient()
    .from('directory_tags')
    .select('*, directory_title_tags(count)')
    .order('name');
  return (data ?? []).map((t) => {
    const { directory_title_tags, ...tag } = t as Tag & {
      directory_title_tags: { count: number }[];
    };
    return { ...tag, live_count: directory_title_tags?.[0]?.count ?? 0 };
  });
}

export async function getTagBySlug(slug: string): Promise<TagWithCount | null> {
  if (!hasSupabaseEnv) return null;
  const { data } = await anonClient()
    .from('directory_tags')
    .select('*, directory_title_tags(count)')
    .eq('slug', slug)
    .maybeSingle();
  if (!data) return null;
  const { directory_title_tags, ...tag } = data as Tag & {
    directory_title_tags: { count: number }[];
  };
  return { ...tag, live_count: directory_title_tags?.[0]?.count ?? 0 };
}

// The Featured trio: the three Neesh titles whose publishers joined the
// platform most recently. Gate: the publisher must actually have a magazine
// listed (neesh_magazine_id), not just an approved account.
export const FEATURED_COUNT = 3;

export function pickFeaturedSlugs(
  titles: Pick<Title, 'slug' | 'available_on_neesh' | 'neesh_magazine_id' | 'neesh_listed_at'>[]
): string[] {
  return titles
    .filter((t) => t.available_on_neesh && t.neesh_magazine_id && t.neesh_listed_at)
    .sort((a, b) => (b.neesh_listed_at ?? '').localeCompare(a.neesh_listed_at ?? ''))
    .slice(0, FEATURED_COUNT)
    .map((t) => t.slug);
}

// The same trio straight from the database, for pages that do not load the
// whole catalog.
export async function getFeaturedSlugs(): Promise<string[]> {
  if (!hasSupabaseEnv) return [];
  const { data } = await anonClient()
    .from('directory_titles')
    .select('slug, available_on_neesh, neesh_magazine_id, neesh_listed_at, publisher:directory_publishers!inner(id)')
    .eq('removed', false)
    .in('status', ['active', 'dormant'])
    .or(PUBLIC_REVIEW_FILTER)
    .eq('available_on_neesh', true)
    .not('neesh_magazine_id', 'is', null)
    .not('neesh_listed_at', 'is', null)
    .order('neesh_listed_at', { ascending: false })
    .limit(FEATURED_COUNT);
  return pickFeaturedSlugs(
    (data as Pick<Title, 'slug' | 'available_on_neesh' | 'neesh_magazine_id' | 'neesh_listed_at'>[]) ?? []
  );
}

// Index ordering, shared by /index and the niche pages: Featured first (in
// Featured order), then everything orderable on Neesh, then the rest, each
// group alphabetical. Expects rows already sorted by name; Array.sort is
// stable, so ties keep that order.
export function sortForIndex<T extends { slug: string; available_on_neesh: boolean }>(
  rows: T[],
  featuredSlugs: string[]
): T[] {
  const rank = (row: T) => {
    const f = featuredSlugs.indexOf(row.slug);
    if (f >= 0) return f;
    return row.available_on_neesh ? featuredSlugs.length : featuredSlugs.length + 1;
  };
  return [...rows].sort((a, b) => rank(a) - rank(b));
}

// A niche's titles in Index order, one page at a time. The ordering has to
// hold across pages (an orderable title must never land on page 2 behind
// unorderable ones on page 1), so the whole tag is read in one query and
// sorted before it is sliced. Tags run to a few hundred titles at most,
// well under the row cap.
export async function getTitlesForTag(
  tagId: string,
  page: number,
  featuredSlugs: string[] = []
): Promise<{ titles: TitleWithPublisher[]; total: number }> {
  if (!hasSupabaseEnv) return { titles: [], total: 0 };
  const from = (page - 1) * PAGE_SIZE;
  const { data } = await anonClient()
    .from('directory_titles')
    .select(`${TITLE_SELECT}, directory_title_tags!inner(tag_id)`)
    .eq('directory_title_tags.tag_id', tagId)
    .eq('removed', false)
    .in('status', ['active', 'dormant'])
    .or(PUBLIC_REVIEW_FILTER)
    .order('name')
    .limit(1000);
  const all = sortForIndex((data as unknown as TitleWithPublisher[]) ?? [], featuredSlugs);
  return { titles: all.slice(from, from + PAGE_SIZE), total: all.length };
}

// Pages call these from both generateMetadata and the page itself. cache()
// makes the second call in the same render reuse the first result, so a page
// build reads each row once instead of twice. It is per request only: nothing
// is shared between visitors or kept after the render.
export const getStoreBySlug = cache(loadStoreBySlug);
export const getStoreTitles = cache(loadStoreTitles);
export const getCityBySlug = cache(loadCityBySlug);
export const getPublisherBySlug = cache(loadPublisherBySlug);
export const getTitleBySlug = cache(loadTitleBySlug);
