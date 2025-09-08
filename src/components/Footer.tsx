import { Mail, Phone, MapPin, Facebook, Instagram, Twitter } from "lucide-react";
import { Link } from "react-router-dom";
import PrivacyPolicyModal from "@/components/PrivacyPolicyModal";
import TermsOfServiceModal from "@/components/TermsOfServiceModal";
import CookiePolicyModal from "@/components/CookiePolicyModal";

const Footer = () => {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div className="lg:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="text-3xl font-bold">Sand Rose</div>
            </div>
            <div className="text-lg mb-4 opacity-90">Luxury Guesthouse</div>
            <p className="text-primary-foreground/80 mb-6 max-w-md">
              Experience the elegance of Mediterranean architecture in our luxury 
              guesthouse. Where sophisticated comfort meets timeless charm.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-primary-foreground/70 hover:text-primary-foreground transition-colors">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="text-primary-foreground/70 hover:text-primary-foreground transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="text-primary-foreground/70 hover:text-primary-foreground transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/rooms" className="text-primary-foreground/80 hover:text-primary-foreground transition-colors">
                  Our Rooms
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-primary-foreground/80 hover:text-primary-foreground transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-primary-foreground/80 hover:text-primary-foreground transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/book" className="text-primary-foreground/80 hover:text-primary-foreground transition-colors">
                  Book Now
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Contact Info</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <MapPin className="h-5 w-5 text-primary-foreground/70" />
                <span className="text-primary-foreground/80">
                  Windhoek, Namibia
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="h-5 w-5 text-primary-foreground/70" />
                <span className="text-primary-foreground/80">
                  +264 61 123 456
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="h-5 w-5 text-primary-foreground/70" />
                <span className="text-primary-foreground/80">
                  info@sandrose.com
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-primary-foreground/20 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-primary-foreground/70 text-sm">
            © 2025 Sand Rose Luxury Guesthouse. All rights reserved.
          </p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <PrivacyPolicyModal>
              <button className="text-primary-foreground/70 hover:text-primary-foreground text-sm transition-colors cursor-pointer">
                Privacy Policy
              </button>
            </PrivacyPolicyModal>
            <TermsOfServiceModal>
              <button className="text-primary-foreground/70 hover:text-primary-foreground text-sm transition-colors cursor-pointer">
                Terms of Service
              </button>
            </TermsOfServiceModal>
            <CookiePolicyModal>
              <button className="text-primary-foreground/70 hover:text-primary-foreground text-sm transition-colors cursor-pointer">
                Cookie Policy
              </button>
            </CookiePolicyModal>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;