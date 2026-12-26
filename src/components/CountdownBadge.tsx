import { useEffect, useState } from 'react';
import { Rocket } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';

function getTimeLeft(targetIso: string) {
  const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, done: diff === 0 };
}

export function CountdownBadge() {
  const [time, setTime] = useState(() => getTimeLeft(SITE_CONFIG.launchDateIso));

  useEffect(() => {
    const id = setInterval(() => {
      setTime(getTimeLeft(SITE_CONFIG.launchDateIso));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  if (SITE_CONFIG.isLive) {
    return (
      <div className="inline-flex items-center gap-2 rounded-full border border-[#34E0A1]/40 bg-[#112E22] px-4 py-1.5 text-xs font-bold text-[#34E0A1]">
        <span className="h-2 w-2 rounded-full bg-[#34E0A1] shadow-[0_0_10px_#34E0A1]" />
        Live now on Google Play Store
      </div>
    );
  }

  return (
    <div className="inline-flex flex-wrap items-center gap-2.5 rounded-full border border-[#E5B94C]/35 bg-[#241E0E]/80 px-4 py-1.5 text-xs font-bold text-[#F5D275] shadow-[0_0_24px_rgba(229,185,76,0.1)]">
      <Rocket className="h-3.5 w-3.5 text-[#E5B94C]" />
      <span>Play Store Launch in</span>
      <span className="font-mono text-white">
        {String(time.days).padStart(2, '0')}d : {String(time.hours).padStart(2, '0')}h :{' '}
        {String(time.minutes).padStart(2, '0')}m : {String(time.seconds).padStart(2, '0')}s
      </span>
    </div>
  );
}
