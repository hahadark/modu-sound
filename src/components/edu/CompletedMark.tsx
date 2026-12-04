import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { getCompletedLessons } from '../../lib/storage';

export default function CompletedMark({ slug }: { slug: string }) {
  const [done, setDone] = useState(false);

  useEffect(() => {
    const sync = () => setDone(getCompletedLessons().includes(slug));
    sync();
    window.addEventListener('modu-sound:progress-changed', sync);
    return () => window.removeEventListener('modu-sound:progress-changed', sync);
  }, [slug]);

  if (!done) return null;

  return (
    <span
      className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10.5px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
      title="완료한 강의"
    >
      <CheckCircle2 className="h-3 w-3" />
      완료
    </span>
  );
}
