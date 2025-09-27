import { Button } from "@/components/ui/button";
import { Home } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface BottomHomeButtonProps {
  className?: string;
}

export const BottomHomeButton = ({ className = "" }: BottomHomeButtonProps) => {
  const navigate = useNavigate();

  const handleHome = () => {
    navigate('/');
  };

  return (
    <div className={`fixed bottom-20 left-1/2 transform -translate-x-1/2 z-40 md:hidden ${className}`}>
      <Button
        onClick={handleHome}
        className="flex items-center gap-3 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white shadow-2xl hover:shadow-3xl transition-all duration-300 px-6 py-3 rounded-full border-2 border-white/20 backdrop-blur-sm"
        size="lg"
      >
        <Home className="h-5 w-5" />
        <span className="font-medium">Home</span>
      </Button>
    </div>
  );
};
