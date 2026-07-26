import { useNavigate } from 'react-router-dom';
import { Logo } from '@/components/ui/Logo';
import { Button } from '@/components/ui/Button';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 px-8 text-center">
      <Logo />
      <p className="text-5xl">🥡</p>
      <div>
        <h1 className="text-title2 font-bold">Cette page a été mangée</h1>
        <p className="mt-1 text-subhead text-label-2">
          Le lien que vous avez suivi n’existe pas.
        </p>
      </div>
      <Button size="lg" onClick={() => navigate('/', { replace: true })}>
        Retour à l’accueil
      </Button>
    </div>
  );
}
