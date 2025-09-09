import { Button } from "@/components/ui/button";
import { ArrowLeft, Home } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface PageNavigationProps {
  showBack?: boolean;
  showHome?: boolean;
  backLabel?: string;
  homeLabel?: string;
  onBack?: () => void;
  className?: string;
}

export const PageNavigation = ({ 
  showBack = true, 
  showHome = true, 
  backLabel = "Back",
  homeLabel = "Home",
  onBack,
  className = ""
}: PageNavigationProps) => {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  const handleHome = () => {
    navigate('/');
  };

  if (!showBack && !showHome) {
    return null;
  }

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      {showBack && (
        <Button
          variant="outline"
          size="sm"
          onClick={handleBack}
          className="flex items-center space-x-2"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">{backLabel}</span>
        </Button>
      )}
      
      {showHome && (
        <Button
          variant="outline"
          size="sm"
          onClick={handleHome}
          className="flex items-center space-x-2"
        >
          <Home className="h-4 w-4" />
          <span className="hidden sm:inline">{homeLabel}</span>
        </Button>
      )}
    </div>
  );
};
