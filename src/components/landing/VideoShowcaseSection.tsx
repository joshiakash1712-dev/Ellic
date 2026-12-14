import React from 'react';
import { FadeUp } from './FadeUp';

export const VIDEO_SHOWCASE_SRC =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260514_135830_bb6491d1-9b66-4aec-9722-13b4dfe3fb46.mp4';

const HEADING_WORDS = 'WE BUILD END-TO-END AI AUTOMATION SYSTEMS.'.split(' ');

export const FixedBackgroundVideo: React.FC = () => {
  return (
    <video
      aria-hidden="true"
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      src={VIDEO_SHOWCASE_SRC}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100vh',
        objectFit: 'cover',
        zIndex: 0,
        pointerEvents: 'none',
      }}
    />
  );
};

export const VideoShowcaseSection: React.FC = () => {
  return (
    <section
      id="workflow"
      className="ellix-video-showcase"
      style={{
        position: 'relative',
        zIndex: 1,
        background: 'transparent',
        backgroundColor: 'transparent',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          maxWidth: '720px',
        }}
      >
        <h2
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.25em',
            fontSize: 'clamp(26px, 3vw, 42px)',
            fontWeight: 700,
            lineHeight: 1.08,
            letterSpacing: '-0.01em',
            textTransform: 'uppercase',
            color: '#fff',
            margin: 0,
          }}
        >
          {HEADING_WORDS.map((word, index) => (
            <FadeUp
              key={`${word}-${index}`}
              as="span"
              delay={0.15 + index * 0.08}
              duration={0.7}
              y={32}
              style={{ display: 'inline-block' }}
            >
              {word}
            </FadeUp>
          ))}
        </h2>

        <FadeUp
          as="p"
          delay={0.9}
          duration={0.7}
          y={24}
          style={{
            marginTop: '24px',
            marginBottom: 0,
            fontSize: '14px',
            lineHeight: 1.65,
            color: 'rgba(255, 255, 255, 0.85)',
            maxWidth: '260px',
          }}
        >
          We provide all-in-one AI automation services in one place.
        </FadeUp>
      </div>
    </section>
  );
};
