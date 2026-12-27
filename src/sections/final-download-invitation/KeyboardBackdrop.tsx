import React, { useEffect, useRef, useState } from 'react';
import keys from './keys.json';

interface KeyPart {
  text: string;
  svg: string | null;
  position: string;
  alt: boolean;
  font: string;
}

interface KeyDef {
  width: string;
  parts: KeyPart[];
}

export default function KeyboardBackdrop() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [lit, setLit] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setLit(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setLit(entry.isIntersecting),
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="final-keyboard-wrap" ref={ref} aria-hidden="true">
      <svg className="final-keyboard-art" viewBox="0 0 1754 720" aria-hidden="true">
        <foreignObject width="1754" height="720">
          <div className="final-keyboard-offset">
            <div className="final-keyboard">
              {(keys as KeyDef[][]).map((row, i) => (
                <div className="final-keyboard-row" key={i}>
                  {row.map((k, j) => (
                    <div
                      key={j}
                      className={'final-key ' + (i === 5 && (j === 3 || j === 4) && lit ? 'glowing' : '')}
                      style={{
                        width: k.width || 110,
                        ['--delay' as string]: j === 4 ? '.125s' : '0s',
                      }}
                    >
                      {k.parts.map((p, n) => (
                        <div
                          key={n}
                          className={'final-key-part ' + (p.alt ? 'alt' : 'primary') + ' ' + p.position}
                          style={{ fontSize: p.font }}
                        >
                          {p.svg ? (
                            <span className="final-key-icon" dangerouslySetInnerHTML={{ __html: p.svg }} />
                          ) : (
                            p.text
                          )}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </foreignObject>
      </svg>
    </div>
  );
}
