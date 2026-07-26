import { useRef, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { Pressable } from '@/components/motion/Pressable';
import { useScreenScroll } from '@/hooks/useScreenScroll';

interface NavBarProps {
  title: string;
  /** Grand titre iOS, posé sous la barre et qui défile derrière elle. */
  large?: boolean;
  back?: boolean;
  trailing?: ReactNode;
}

/**
 * Barre de navigation iOS : transparente en haut de page, elle prend son
 * matériau de verre et révèle le titre compact dès que le contenu passe
 * dessous.
 *
 * Le grand titre n'est volontairement *pas* dans la zone collante : il vit
 * dans le flux et disparaît derrière la barre. Le replier en réduisant sa
 * hauteur modifierait la hauteur du contenu pendant le défilement, ce qui
 * fait osciller le scroll — le sortir du flux collant supprime le problème.
 */
export function NavBar({ title, large = false, back = false, trailing }: NavBarProps) {
  const navigate = useNavigate();
  const ref = useRef<HTMLElement>(null);
  useScreenScroll(ref, large ? 46 : 20);

  return (
    <>
      <header
        ref={ref}
        className="sticky top-0 z-30"
        style={{ ['--nav-progress' as string]: 0 }}
      >
        <div
          aria-hidden="true"
          className="glass absolute inset-0 rounded-none"
          style={{ opacity: 'var(--nav-progress)' }}
        />

        <div
          className="relative flex items-center gap-2 px-3 pb-2"
          style={{ paddingTop: 'calc(0.625rem + env(safe-area-inset-top))' }}
        >
          {back && (
            <Pressable
              onClick={() => navigate(-1)}
              aria-label="Retour"
              scale={0.9}
              className="glass grid size-9 shrink-0 place-items-center rounded-pill text-label"
            >
              <ChevronLeft className="size-5" strokeWidth={2.4} />
            </Pressable>
          )}

          <p
            className="min-w-0 flex-1 truncate text-center text-headline font-semibold"
            style={{
              opacity: large ? 'var(--nav-progress)' : 1,
              transform: large
                ? 'translateY(calc((1 - var(--nav-progress)) * 6px))'
                : undefined,
            }}
          >
            {title}
          </p>

          <div className="flex shrink-0 items-center gap-2">{trailing}</div>
          {back && !trailing && <span className="size-9 shrink-0" aria-hidden="true" />}
        </div>
      </header>

      {large && (
        <div className="px-5 pb-1 pt-0.5">
          <p className="text-large font-bold">{title}</p>
        </div>
      )}
    </>
  );
}
