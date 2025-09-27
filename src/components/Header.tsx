import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, LogIn } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import SandRoseLogo from "@/components/SandRoseLogo";

const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const navigationItems = [
    { name: "Home", href: "/" },
    { name: "Rooms", href: "/rooms" },
    { name: "Reviews", href: "/reviews" },
    { name: "About", href: "/about" },
    { name: "Contact", href: "/contact" },
  ];

  return (
    <header className="fixed top-0 w-full z-50 bg-background/95 backdrop-blur-sm border-b border-border">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center">
          <SandRoseLogo size="sm" />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-8">
          {navigationItems.map((item) => (
            <Link
              key={item.name}
              to={item.href}
              className="text-foreground hover:text-amber-600 transition-colors font-medium"
            >
              {item.name}
            </Link>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center space-x-4">
          <Button 
            variant="elegant"
            onClick={() => navigate("/book")}
          >
            Book Now
          </Button>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => navigate("/admin/login")}
            className="hover:bg-amber-50 hover:text-amber-700"
          >
            <LogIn className="h-4 w-4 mr-2" />
            Staff Login
          </Button>
        </div>

        {/* Mobile Menu */}
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild className="md:hidden">
            <Button variant="ghost" size="icon">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-80">
            <div className="flex flex-col space-y-6 mt-6">
              {navigationItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className="text-lg font-medium text-foreground hover:text-amber-600 transition-colors"
                  onClick={() => setIsOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
              <div className="flex flex-col space-y-3 pt-6 border-t">
                <Button 
                  variant="elegant"
                  onClick={() => {
                    navigate("/book");
                    setIsOpen(false);
                  }}
                >
                  Book Now
                </Button>
                <Button 
                  variant="ghost"
                  onClick={() => {
                    navigate("/admin/login");
                    setIsOpen(false);
                  }}
                  className="hover:bg-amber-50 hover:text-amber-700"
                >
                  <LogIn className="h-4 w-4 mr-2" />
                  Staff Login
                </Button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
};

export default Header;