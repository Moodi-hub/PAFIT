import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';

/** En-tête d'écran secondaire, avec retour arrière. */
export function PageHeader({
  title,
  action,
  sticky = true,
}: {
  title: string;
  action?: ReactNode;
  sticky?: boolean;
}) {
  const navigate = useNavigate();

  return (
    <header
      className={
        (sticky ? 'sticky top-0 z-20 ' : '') +
        'flex items-center gap-2 border-b border-ink-100 bg-white/95 px-3 py-3 backdrop-blur'
      }
    >
      <button
        type="button"
        onClick={() => navigate(-1)}
        aria-label="Retour"
        className="grid size-9 shrink-0 place-items-center rounded-full bg-ink-100 text-ink-700"
      >
        <ChevronLeft className="size-5" />
      </button>
      <h1 className="flex-1 truncate text-lg font-extrabold">{title}</h1>
      {action}
    </header>
  );
}
