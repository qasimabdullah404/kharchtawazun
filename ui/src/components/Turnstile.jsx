import { useEffect, useRef } from 'react';

// falls back to Cloudflare's test key for local development
const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY || '1x00000000000000000000AA';

export default function Turnstile({ onToken }) {
  const box = useRef(null);

  useEffect(() => {
    const id = window.turnstile?.render(box.current, {
      sitekey: SITE_KEY,
      callback: onToken,
      'expired-callback': () => onToken(''),
    });
    return () => { if (id) window.turnstile.remove(id); };
  }, [onToken]);

  return <div ref={box} />;
}