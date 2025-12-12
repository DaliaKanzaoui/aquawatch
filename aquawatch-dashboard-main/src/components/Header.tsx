import { Waves, Home, Clock, Settings, Info } from "lucide-react";
import { Button } from "@/components/ui/button";

const Header = () => {
  return (
    <header className="glass-effect sticky top-0 z-50 w-full border-b">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-secondary">
            <Waves className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground">
              Monitoring Qualité de l'Eau
            </h1>
            <p className="text-xs text-muted-foreground">Maritime IoT Dashboard</p>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-2">
          <Button variant="ghost" size="sm" className="gap-2">
            <Home className="h-4 w-4" />
            Accueil
          </Button>
          <Button variant="ghost" size="sm" className="gap-2">
            <Clock className="h-4 w-4" />
            Historique
          </Button>
          <Button variant="ghost" size="sm" className="gap-2">
            <Settings className="h-4 w-4" />
            Paramètres
          </Button>
          <Button variant="ghost" size="sm" className="gap-2">
            <Info className="h-4 w-4" />
            À propos
          </Button>
        </nav>
      </div>
    </header>
  );
};

export default Header;
