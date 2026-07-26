import { Link } from 'react-router-dom';
import { Logo } from '@/components/ui/Logo';

export default function NotFound() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
      <Logo />
      <p className="text-5xl">🥡</p>
      <h1 className="text-xl font-black">Cette page a été mangée</h1>
      <p className="text-sm text-ink-500">
        Le lien que vous avez suivi n’existe pas (ou plus).
      </p>
      <Link
        to="/"
        className="rounded-2xl bg-brand-600 px-5 py-3 font-bold text-white"
      >
        Retour à l’accueil
      </Link>
    </div>
  );
}
