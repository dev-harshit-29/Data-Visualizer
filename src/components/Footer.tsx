import { Mail, Phone, Github, Linkedin, Twitter } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-card/50 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand Section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
                <span className="text-primary-foreground">I</span>
              </div>
              <h3 className="text-foreground">
                Insight <span className="text-[#fbbf24]">Pro</span>
              </h3>
            </div>
            <p className="text-muted-foreground">
              Professional data analytics platform for visualizing Excel files and database data with interactive dashboards.
            </p>
          </div>

          {/* Contact Information */}
          <div className="space-y-3">
            <h4 className="text-foreground">Contact Us</h4>
            <div className="space-y-2">
              <a
                href="tel:+918787219193"
                className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors group"
              >
                <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                  <Phone className="w-4 h-4" />
                </div>
                <span>+91 8787219193</span>
              </a>
              <a
                href="mailto:harshittiwari2929@gmail.com"
                className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors group"
              >
                <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                  <Mail className="w-4 h-4" />
                </div>
                <span>harshittiwari2929@gmail.com</span>
              </a>
            </div>
          </div>

          {/* Quick Links & Social */}
          <div className="space-y-3">
            <h4 className="text-foreground">Connect With Us</h4>
            <div className="flex gap-3">
              <a
                href="#"
                className="p-2 rounded-lg bg-primary/10 hover:bg-primary/20 text-muted-foreground hover:text-primary transition-all"
                aria-label="GitHub"
              >
                <Github className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="p-2 rounded-lg bg-primary/10 hover:bg-primary/20 text-muted-foreground hover:text-primary transition-all"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="p-2 rounded-lg bg-primary/10 hover:bg-primary/20 text-muted-foreground hover:text-primary transition-all"
                aria-label="Twitter"
              >
                <Twitter className="w-5 h-5" />
              </a>
            </div>
            <p className="text-muted-foreground mt-4">
              © 2024 Insight Pro. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
