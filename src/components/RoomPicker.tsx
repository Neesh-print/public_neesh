'use client';

import Link from 'next/link';
import { useState } from 'react';

export interface Room {
  space: string;
  why: string;
  start: string;
  href: string;
  image: string;
  position?: string;
}

// "Print works in rooms like yours" on /spaces: pick a kind of space, see the
// photo and where to start. Every room's copy is in the HTML; only the open
// one shows.
export function RoomPicker({ rooms }: { rooms: Room[] }) {
  const [open, setOpen] = useState(0);

  return (
    <section className="rooms">
      <div className="rooms-copy">
        <h2 className="d2">Print works in rooms like&nbsp;yours</h2>
        <div className="rooms-list">
          {rooms.map((room, i) => (
            <div className="room" key={room.space}>
              <h3>
                <button
                  type="button"
                  aria-expanded={open === i}
                  aria-controls={`room-${i}`}
                  onClick={() => setOpen(i)}
                >
                  {room.space}
                </button>
              </h3>
              <div className="room-body" id={`room-${i}`} hidden={open !== i}>
                <p>{room.why}</p>
                <p>
                  Start with <Link href={room.href}>{room.start}</Link>
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="rooms-pic">
        {rooms.map((room, i) => (
          <img
            key={room.image}
            loading="lazy"
            decoding="async"
            src={room.image}
            alt=""
            className={open === i ? 'on' : undefined}
            style={room.position ? { objectPosition: room.position } : undefined}
          />
        ))}
      </div>
    </section>
  );
}
