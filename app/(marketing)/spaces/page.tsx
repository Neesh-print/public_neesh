import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowIcon } from '@/components/Logo';
import { RoomPicker, type Room } from '@/components/RoomPicker';
import { getOrderableTitles } from '@/lib/queries';

export const revalidate = 86400;

export const metadata: Metadata = {
  title: 'For Spaces | Neesh',
  description:
    'Order independent magazines direct from publishers around the world, title by title, or start with a pack chosen for your kind of space.',
  alternates: { canonical: '/spaces' },
};

const ROOMS: Room[] = [
  {
    space: 'Magazine shops and bookstores',
    why: 'Titles your customers can\u2019t find anywhere else give them a reason to come back.',
    start: 'Neesh Titles',
    href: '/index?filter=neesh',
    image: '/assets/shop-shelves.jpg',
    position: 'center 85%',
  },
  {
    space: 'Spas, salons and clinics',
    why: 'Give people something better than their phone to spend the wait with.',
    start: 'Slow Read',
    href: '/packs',
    image: '/assets/pack-slow-read.jpg',
  },
  {
    space: 'Caf\u00e9s, wine bars and grocers',
    why: 'Something to read while the order\u2019s up, and something to take home with the beans.',
    start: 'The Spread',
    href: '/packs',
    image: '/assets/pack-the-spread.jpg',
  },
  {
    space: 'Record shops and bars',
    why: 'Your customers already pay for physical media. A magazine is the easiest thing to add at the counter.',
    start: 'Liner Notes',
    href: '/packs',
    image: '/assets/pack-liner-notes.jpg',
  },
  {
    space: 'Fashion boutiques',
    why: 'The right magazines tell shoppers what your racks are about before anyone says a word.',
    start: 'Tear Sheet',
    href: '/packs',
    image: '/assets/pack-tear-sheet.jpg',
  },
  {
    space: 'Hotels and design shops',
    why: 'A good stack says someone with taste put the room together.',
    start: 'Fine Print',
    href: '/packs',
    image: '/assets/pack-fine-print.jpg',
  },
  {
    space: 'Outdoor and sport shops',
    why: 'A new issue gives regulars a reason to stop in between gear purchases.',
    start: 'Dog Ear',
    href: '/packs',
    image: '/assets/pack-dog-ear.jpg',
  },
];

const FAQ: [string, string][] = [
  ['Is there a minimum order?', 'Each publisher sets its own. Most titles start at one copy.'],
  [
    'Who ships my order, and what does shipping cost?',
    'Each publisher ships its own titles straight to you, so each one has its own shipping charge at checkout. You see the full cost before you pay.',
  ],
  [
    'Can I return unsold copies?',
    'It depends on the publisher. Each one sets its own returns policy, so message them before you order if you want to check.',
  ],
  [
    'I\u2019ve never sold magazines. Where do I put them?',
    'Somewhere people already pause. Next to the register, on the waiting-area table, by the window seat. Covers facing out, at eye or hand height.',
  ],
  [
    'Do I have to sell them?',
    'Your call. A pack works as part of the room whether or not you sell a copy.',
  ],
  [
    'A title I want isn\u2019t on Neesh.',
    'Request it from its page in the Index and we\u2019ll go after it for you.',
  ],
];

export default async function SpacesPage() {
  const titles = await getOrderableTitles(15);

  const marqueeSeq = (
    <div className="marquee-seq">
      <span className="tag" style={{ color: 'var(--faint-on-dark)' }}>
        Ready to order
      </span>
      {titles.map((t) => (
        <Link key={t.slug} href={`/titles/${t.slug}`} tabIndex={-1}>
          {t.name}
        </Link>
      ))}
    </div>
  );

  return (
    <>
      <section className="page-hero spaces-hero">
        <img
          fetchPriority="high"
          src="/assets/shop-browsing.jpg"
          alt="People browsing the magazine shelves in a shop"
          style={{ objectPosition: '50% 60%' }}
        />
        <div
          className="scrim"
          style={{
            background:
              'linear-gradient(rgba(0,0,0,0.42), rgba(0,0,0,0.46) 35%, rgba(0,0,0,0.82))',
          }}
        />
        <div className="page-hero-content">
          <span className="eyebrow">For spaces</span>
          <h1>
            <span>The magazines no&nbsp;one&nbsp;else carries.</span>{' '}
            <span>Straight from the&nbsp;source.</span>
          </h1>
          <div className="page-hero-row">
            <p>
              Neesh connects you with independent publishers around the world. Order title by title,
              or start with a pack chosen for your kind of&nbsp;space.
            </p>
            <div className="page-hero-cta">
              <Link href="/auth/space" className="btn white hero">
                Order magazines
                <ArrowIcon />
              </Link>
              <Link href="/packs" className="btn ghost-white hero">
                Start with a pack
              </Link>
            </div>
          </div>
        </div>
      </section>

      {titles.length > 0 && (
        <div className="marquee" aria-hidden="true">
          <div className="marquee-track">
            {marqueeSeq}
            {marqueeSeq}
          </div>
        </div>
      )}

      <section className="spaces-section">
        <div className="wrap">
          <div className="feature-cols">
            <div className="feature-copy">
              <h2 className="d2">People remember what they picked up</h2>
              <p className="lede">
                A magazine gives a customer something to hold, a reason to stay a little longer and
                something to leave with. You don&rsquo;t need a wall of titles. A handful of
                well-chosen covers, facing out and changed with the seasons, gets picked up and
                bought.
              </p>
            </div>
            <div className="spaces-crop">
              <img
                loading="lazy"
                decoding="async"
                className="spaces-photo"
                src="/assets/bench-tempura.jpg"
                alt="Someone reading a copy of Tempura, with Mascot on the table beside them"
              />
            </div>
          </div>
        </div>
      </section>

      <RoomPicker rooms={ROOMS} />

      <section className="spaces-section tint">
        <div className="wrap">
          <div className="feature-cols">
            <img
              loading="lazy"
              decoding="async"
              className="spaces-photo"
              src="/assets/flatlay-red-wide.jpg"
              alt="Independent magazines laid out on a red backdrop"
            />
            <div className="feature-copy">
              <h2 className="d2">Why so many shelves look&nbsp;alike</h2>
              <p className="lede" style={{ maxWidth: '54ch' }}>
                Most shops order through the same few distributors. The titles that make a shop
                worth the trip come from small publishers, and they&rsquo;re the hardest to order
                from. One wants an email, the next sends a PayPal invoice, a third ships from Lisbon
                with customs fees you only learn about at the door.
              </p>
              <p className="spaces-pull">
                Neesh puts those publishers in one place, as easy to order as everything else on
                your shelf.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="ways">
        <Link href="/index?filter=neesh" className="way">
          <img loading="lazy" decoding="async" src="/assets/table-sport.jpg" alt="" />
          <span className="scrim" />
          <div className="way-content">
            <span className="eyebrow white">If you already sell magazines</span>
            <h2>Order direct, title by title</h2>
            <p>
              Pay each publisher&rsquo;s wholesale price and see your margin before you order. Most
              titles have no minimum, and publishers ship straight to your&nbsp;shop.
            </p>
            <span className="btn white">
              Browse what&rsquo;s ready to order
              <ArrowIcon />
            </span>
          </div>
        </Link>
        <Link href="/packs" className="way">
          <img
            loading="lazy"
            decoding="async"
            src="/assets/pack-the-spread.jpg"
            alt=""
            style={{ objectPosition: 'center 40%' }}
          />
          <span className="scrim" />
          <div className="way-content">
            <span className="eyebrow white">If you&rsquo;re new to print</span>
            <h2>
              <span>Pick your pack.</span> <span>We do the choosing.</span>
            </h2>
            <p>
              Eight to ten titles for your kind of space, $200 shipped. Swap packs each season, or
              move to single&nbsp;titles.
            </p>
            <span className="btn white">
              See the packs
              <ArrowIcon />
            </span>
          </div>
        </Link>
      </section>

      <section className="spaces-section">
        <div className="wrap fold">
          <h2 className="d2">FAQ</h2>
          <div className="fold-list">
            {FAQ.map(([q, a]) => (
              <details key={q}>
                <summary>
                  <span>{q}</span>
                  <svg
                    aria-hidden="true"
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  >
                    <path d="M1 8h14" />
                    <path className="v" d="M8 1v14" />
                  </svg>
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="closing closing-big-cta spaces-closing">
        <img
          loading="lazy"
          decoding="async"
          src="/assets/couch-pair.jpg"
          alt="Two people reading magazines on a couch"
          style={{ objectPosition: 'center 45%', opacity: 0.45 }}
        />
        <div className="closing-content">
          <h2>Give your customers a reason to come&nbsp;back</h2>
          <div className="closing-ctas">
            <Link href="/auth/space" className="btn white hero">
              Open a shop account
            </Link>
            <Link href="/packs" className="btn ghost-white hero">
              See the packs
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
