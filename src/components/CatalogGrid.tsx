'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { TitleGridCard } from './TitleGridCard';

// Slim, public-only shape. The server page maps DB rows down to this before
// it crosses into the client, so nothing private ever reaches the HTML.
export interface CatalogItem {
  id: string;
  name: string;
  slug: string;
  cover: string | null;
  publisher: string;
  // Origin and frequency line, prebuilt on the server (titleCardMeta).
  meta: string | null;
  niches: string[];
  onNeesh: boolean;
  // The three most recently Neesh-listed titles carry the Featured badge.
  featured: boolean;
}

// v2 index: centered niche pills (All + Neesh Titles pinned), a count row
// with Clear filters, and the card grid. The directory header's search box
// filters this grid live via the neesh:index-q event; ?q= deep links work
// on load. /index?filter=neesh opens with the Neesh Titles pill selected, and
// selecting that pill writes the param back so the URL can be shared.
const NEESH_TITLES = 'Neesh Titles';
const NEESH_FILTER_PARAM = 'neesh';
// Titles per page. Divisible by 2, 3, 4 and 5 so every grid row is full.
const PER_PAGE = 60;

export function CatalogGrid({ items }: { items: CatalogItem[] }) {
  const [active, setActive] = useState('All');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initial = params.get('q');
    if (initial) setQuery(initial);
    if (params.get('filter') === NEESH_FILTER_PARAM) setActive(NEESH_TITLES);
    const initialPage = Number.parseInt(params.get('page') ?? '', 10);
    if (Number.isInteger(initialPage) && initialPage > 1) setPage(initialPage);
    function onSearch(event: Event) {
      setQuery((event as CustomEvent<string>).detail ?? '');
      goToPage(1, false);
    }
    window.addEventListener('neesh:index-q', onSearch);
    return () => window.removeEventListener('neesh:index-q', onSearch);
  }, []);

  // ?page= is written back (and dropped on page 1) so a page can be shared.
  function goToPage(next: number, scroll = true) {
    setPage(next);
    const url = new URL(window.location.href);
    if (next > 1) url.searchParams.set('page', String(next));
    else url.searchParams.delete('page');
    window.history.replaceState(null, '', url);
    if (scroll) topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function selectFilter(filter: string) {
    setActive(filter);
    const url = new URL(window.location.href);
    if (filter === NEESH_TITLES) url.searchParams.set('filter', NEESH_FILTER_PARAM);
    else url.searchParams.delete('filter');
    window.history.replaceState(null, '', url);
    goToPage(1, false);
  }

  const filters = useMemo(() => {
    const names = new Set<string>();
    for (const item of items) for (const niche of item.niches) names.add(niche);
    const pinned = items.some((item) => item.onNeesh) ? [NEESH_TITLES] : [];
    return ['All', ...pinned, ...[...names].sort()];
  }, [items]);

  const needle = query.trim().toLowerCase();
  const visible = items.filter((item) => {
    if (active === NEESH_TITLES && !item.onNeesh) return false;
    if (active !== 'All' && active !== NEESH_TITLES && !item.niches.includes(active)) return false;
    if (
      needle &&
      !`${item.name} ${item.publisher} ${item.niches.join(' ')}`.toLowerCase().includes(needle)
    )
      return false;
    return true;
  });

  const count = `${visible.length} ${visible.length === 1 ? 'title' : 'titles'}`;
  const filtered = active !== 'All' || needle.length > 0;

  // Filters and search run across the whole index; only the result is paged.
  const lastPage = Math.max(1, Math.ceil(visible.length / PER_PAGE));
  const current = Math.min(page, lastPage);
  const pageItems = visible.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  return (
    <>
      <div className="pill-bar" role="group" aria-label="Filter by niche">
        {filters.map((filter) => (
          <button
            key={filter}
            className={`pill${active === filter ? ' on' : ''}`}
            onClick={() => selectFilter(filter)}
            aria-pressed={active === filter}
          >
            {filter}
          </button>
        ))}
      </div>

      <div className="count-row" ref={topRef}>
        <span className="count">{count}</span>
        {filtered && (
          <button
            type="button"
            className="linkish"
            onClick={() => {
              selectFilter('All');
              setQuery('');
              window.dispatchEvent(new CustomEvent('neesh:index-q', { detail: '' }));
            }}
          >
            Clear filters
          </button>
        )}
      </div>

      {visible.length > 0 ? (
        <>
        <div className="card-grid">
          {pageItems.map((item, index) => (
            <TitleGridCard
              key={item.id}
              eager={index < 4}
              item={{
                id: item.id,
                name: item.name,
                slug: item.slug,
                cover: item.cover,
                publisher: item.publisher,
                meta: item.meta,
                niche: item.niches[0] ?? null,
                onNeesh: item.onNeesh,
                featured: item.featured,
              }}
            />
          ))}
        </div>
        {lastPage > 1 && (
          <nav className="pagination" aria-label="Pagination">
            {current > 1 ? (
              <button type="button" onClick={() => goToPage(current - 1)}>
                Previous
              </button>
            ) : (
              <span>Previous</span>
            )}
            <span className="current">
              Page {current} of {lastPage}
            </span>
            {current < lastPage ? (
              <button type="button" onClick={() => goToPage(current + 1)}>
                Next
              </button>
            ) : (
              <span>Next</span>
            )}
          </nav>
        )}
        </>
      ) : (
        <p className="index-empty">
          Nothing matches that yet. Try another category, or{' '}
          <a href="mailto:hi@neesh.art" className="text-link">
            tell us what we&rsquo;re missing
          </a>
          .
        </p>
      )}
    </>
  );
}
