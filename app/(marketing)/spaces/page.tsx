import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowIcon } from '@/components/Logo';

export const metadata: Metadata = {
  title: 'For Spaces | Neesh',
  description:
    'Order independent magazines direct from publishers around the world, title by title, or start with a pack chosen for your kind of space.',
  alternates: { canonical: '/spaces' },
};

// Space type, why print works there, what to start with, and where that leads.
const ROOMS: [string, string, string, string][] = [
  [
    'Magazine shops and bookstores',
    'Titles your customers can\u2019t find anywhere else give them a reason to come back.',
    'Neesh Titles',
    '/index?filter=neesh',
  ],
  [
    'Spas, salons and clinics',
    'You can\u2019t shorten the wait. You can give people something better than their phone to spend it with.',
    'Slow Read',
    '/packs',
  ],
  [
    'Caf\u00e9s, wine bars and grocers',
    'Something to read while the order\u2019s up, and something to take home with the beans.',
    'The Spread',
    '/packs',
  ],
  [
    'Record shops and bars',
    'Your customers already pay for physical media because they love it. A magazine is the easiest thing to add at the counter.',
    'Liner Notes',
    '/packs',
  ],
  [
    'Fashion boutiques',
    'The right magazines tell shoppers what your racks are about before anyone says a word.',
    'Tear Sheet',
    '/packs',
  ],
  [
    'Hotels and design shops',
    'Guests notice what\u2019s on the table. A good stack says someone with taste put the room together.',
    'Fine Print',
    '/packs',
  ],
  [
    'Outdoor and sport shops',
    'A new issue gives regulars a reason to stop in between gear purchases.',
    'Dog Ear',
    '/packs',
  ],
];

const HOW_SHOPS: [string, string, string][] = [
  ['01', 'Find titles', 'Browse the Index by subject, country and feel.'],
  ['02', 'Order direct', 'Pay each publisher\u2019s wholesale price, with shipping shown at checkout.'],
  ['03', 'Get it from the source', 'Publishers ship straight to your shop.'],
  ['04', 'Ask for what\u2019s missing', 'Request any title and we\u2019ll go after it.'],
  ['05', 'Talk to the people behind it', 'Message publishers about back issues or events.'],
];

const HOW_NEW: [string, string, string][] = [
  ['01', 'Pick your pack', 'One for each kind of space.'],
  ['02', 'We do the choosing', 'Eight to ten titles, $200 shipped.'],
  ['03', 'Keep it fresh', 'Swap packs each season, or move to single titles.'],
];

const FAQ: [string, string][] = [
  ['Do I need a distributor account?', 'No. One Neesh account lets you order from every publisher on it.'],
  ['Is there a minimum order?', 'Each publisher sets its own. Most titles start at one copy.'],
  [
    'Who ships my order, and what does shipping cost?',
    'The publisher ships straight to you. Shipping is calculated at checkout from the publisher\u2019s rates, so you see the full cost before you pay.',
  ],
  [
    'I\u2019m ordering from several publishers. How does shipping work?',
    'Each publisher ships its own titles, so each one has its own shipping charge at checkout. Ordering a few titles from the same publisher keeps shipping down.',
  ],
  ['How do I pay?', 'By card at checkout. Publishers are paid once your order ships.'],
  [
    'Can I return unsold copies?',
    'It depends on the publisher. Each one sets its own returns policy, so message them before you order if you want to check.',
  ],
  [
    'A title I want isn\u2019t on Neesh.',
    'Request it from its page in the Index and we\u2019ll go after it for you.',
  ],
  ['Can I talk to a publisher before I order?', 'Yes. Message them directly from Neesh.'],
  [
    'I\u2019ve never sold magazines. Where do I put them?',
    'Somewhere people already pause. Next to the register, on the waiting-area table, by the window seat. Covers facing out, at eye or hand height.',
  ],
  [
    'Do I have to sell them?',
    'Your call. A pack works as part of the room whether or not you sell a copy. Sell them at cover price and the pack pays for itself once three out of four copies go.',
  ],
  [
    'What if customers take copies?',
    'Put one reading copy of each title out and keep the rest at the register.',
  ],
  [
    'How long does a pack last?',
    'A season or about three months. Then swap in the next one, or start ordering single titles.',
  ],
];

export default function SpacesPage() {
  return (
    <>
      <section className="page-hero">
        <img
          fetchPriority="high"
          src="/assets/shop-browsing.jpg"
          alt="People browsing the magazine shelves in a shop"
          style={{ objectPosition: '50% 42%' }}
        />
        <div
          className="scrim"
          style={{
            background:
              'linear-gradient(180deg, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.58) 30%, rgba(0,0,0,0.66) 60%, rgba(0,0,0,0.82) 100%)',
          }}
        />
        <div className="page-hero-content">
          <span className="eyebrow">For spaces</span>
          <h1 style={{ maxWidth: '16ch' }}>The magazines no one else carries. Straight from the source.</h1>
          <div className="page-hero-row">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <p>
                Whether you run a magazine shop or you&rsquo;re adding your first shelf, Neesh
                connects you with independent publishers around the world. Order title by title, or
                start with a pack chosen for your kind of space.
              </p>
            </div>
            <div className="page-hero-cta" style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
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

      <section className="plain-section">
        <div className="wrap">
          <div className="feature-copy" style={{ gap: 22 }}>
            <span className="eyebrow muted">Why print</span>
            <h2 className="d2" style={{ maxWidth: '20ch' }}>
              What a magazine does for your space
            </h2>
            <p className="lede" style={{ maxWidth: '56ch' }}>
              People forget the room that looked like their feed. They remember what they picked
              up. A magazine gives a customer something to hold, a reason to stay a little longer
              and something to leave with.
            </p>
            <p className="lede" style={{ maxWidth: '56ch' }}>
              Print has a bad reputation in small shops, and for a fair reason. Shops buy it the
              way newsstands did, putting up a wall of titles and hoping something hits. A handful
              of well-chosen covers, facing out and changed with the seasons, gets picked up and
              bought.
            </p>
          </div>
        </div>
      </section>

      <section className="benefits">
        <div className="wrap">
          <span className="eyebrow on-black">Print works in rooms like yours</span>
          <div className="benefits-grid">
            {ROOMS.map(([space, why, start, href]) => (
              <div className="benefit" key={space}>
                <h3>{space}</h3>
                <p>{why}</p>
                <p>
                  Start with{' '}
                  <Link href={href} className="text-link">
                    {start}
                  </Link>
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="manifesto">
        <div className="wrap">
          <span className="eyebrow on-black">Why Neesh</span>
          <h2 style={{ maxWidth: '18ch', marginBottom: 'clamp(36px,4.4vw,64px)' }}>
            Why so many magazine shelves look alike
          </h2>
          <div className="manifesto-cols">
            <div className="manifesto-col">
              <span className="manifesto-num">01</span>
              <p>
                Most shops order through the same few distributors, so most shops end up carrying
                the same titles. Customers notice. A shelf they could find anywhere gives them no
                reason to come back to yours.
              </p>
              <p>
                The titles that make a shop worth the trip usually come from small publishers, and
                small publishers are the hardest to order from. One wants an email, the next sends a
                PayPal invoice, a third ships from Lisbon with customs fees you only learn about at
                the door. Most buyers try a few and give up.
              </p>
            </div>
            <div className="manifesto-col">
              <span className="manifesto-num accent" style={{ color: 'var(--accent)' }}>
                02
              </span>
              <p
                style={{
                  fontFamily: 'var(--font-display)',
                  fontVariationSettings: "'wdth' 110",
                  fontWeight: 600,
                  fontSize: 'clamp(22px,2.4vw,36px)',
                  lineHeight: 1.14,
                  letterSpacing: '-0.024em',
                  maxWidth: '24ch',
                  color: '#fff',
                }}
              >
                Neesh puts those publishers in one place, so the titles that set your shop apart
                are as easy to order as everything else on your shelf.
              </p>
              <p>
                If you&rsquo;re adding your first shelf, skip the research. Pick the pack made for
                your kind of space and we&rsquo;ll choose the titles and send them to you.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="plain-section">
        <div className="wrap">
          <h2 className="section-label">How it works</h2>
          <span className="eyebrow muted" style={{ display: 'block', marginBottom: 18 }}>
            If you already sell magazines
          </span>
          <div
            className="how-grid"
            style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(200px, 100%), 1fr))' }}
          >
            {HOW_SHOPS.map(([num, heading, body]) => (
              <div className="how-col" key={num}>
                <span className="how-num">{num}</span>
                <h3>{heading}</h3>
                <p>{body}</p>
              </div>
            ))}
          </div>
          <span
            className="eyebrow muted"
            style={{ display: 'block', marginTop: 'clamp(40px,5vw,72px)', marginBottom: 18 }}
          >
            If you&rsquo;re new to print
          </span>
          <div className="how-grid">
            {HOW_NEW.map(([num, heading, body]) => (
              <div className="how-col" key={num}>
                <span className="how-num">{num}</span>
                <h3>{heading}</h3>
                <p>{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="feature-band tint">
        <div className="wrap">
          <div className="feature-cols">
            <img
              loading="lazy"
              decoding="async"
              className="feature-img"
              src="/assets/pack-slow-read.jpg"
              alt="A stack of independent magazines"
            />
            <div className="feature-copy">
              <span className="eyebrow dim">What you can order</span>
              <h2 className="d2">Start with a few copies</h2>
              <p className="lede">
                Dozens of independent titles are ready to order today, with hundreds more on the
                Index, from literary quarterlies to sports, art and photography. Most titles
                don&rsquo;t have minimum order amounts, so you can test a title before you commit a
                shelf to it.
              </p>
              <p className="lede">
                Publishers set a suggested retail price on every title. Each one sets its own
                wholesale price too, so you see your margin on every title before you order.
              </p>
              <Link href="/index?filter=neesh" className="btn solid">
                Browse what&rsquo;s ready to order
                <ArrowIcon />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="tint-section">
        <div className="wrap">
          <h2 className="section-label">FAQ</h2>
          <div className="faq-list">
            {FAQ.map(([q, a]) => (
              <div className="faq-row" key={q}>
                <h3>{q}</h3>
                <p>{a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="closing closing-big-cta">
        <img loading="lazy" decoding="async" src="/assets/table-sport.jpg" alt="Magazines laid out on a table" style={{ opacity: 0.42 }} />
        <div className="closing-content">
          <h2 style={{ maxWidth: '20ch' }}>Give your customers a reason to come back</h2>
          <p style={{ color: '#fff', maxWidth: '44ch' }}>
            Open a shop account in a few minutes and order your first magazines today.
          </p>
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
