import Image from 'next/image';
import type { Entry } from '@/data/catalogue';

export function Poster({ entry }: { entry: Entry }) {
  if (entry.media)
    return (
      <Image
        {...entry.media}
        alt={entry.media.alt}
        width={1200}
        height={900}
        className="feature-image"
      />
    );
  const type = entry.presentation?.poster;
  if (!type) return null;
  return (
    <div className="poster" data-poster={type} aria-hidden="true">
      {type === 'ticket' && (
        <>
          <svg
            viewBox="0 0 600 420"
            preserveAspectRatio="xMidYMid slice"
            fill="none"
            stroke="currentColor"
            className="ripples"
          >
            {Array.from({ length: 50 }, (_, i) => (
              <ellipse
                key={i}
                cx={300 + i * 2}
                cy={210 - i * 2}
                rx={100 + i * 7}
                ry={50 + i * 5}
                transform={`rotate(${-34 + i * 1.6} 300 210)`}
              />
            ))}
          </svg>
          <div className="ticket">
            <span>Hiitown</span>
            <b>Admit one</b>
          </div>
        </>
      )}
      {type === 'oops' && (
        <div className="oops">
          <div className="eyes">
            <i />
            <i />
          </div>
          Oops
          <br />
          <em>N Stuff</em>
        </div>
      )}
      {type === 'hour' && (
        <div className="clock">
          <span>12</span>
          <span>3</span>
          <span>6</span>
          <span>9</span>
          <i />
        </div>
      )}
      {type === 'record' && <Image src="/art/sound.webp" alt="" width={900} height={900} />}
      {type === 'book' && (
        <div className="book">
          On the
          <br /> Nature <em>of</em>
          <br /> Things<span>stanjhae</span>
        </div>
      )}
      {type === 'last' && (
        <div className="last">
          The last
          <br />
          word<span>.</span>
        </div>
      )}
    </div>
  );
}
