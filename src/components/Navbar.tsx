import { Moon, Sun, Sparkles, Droplets, Layers } from "lucide-react";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

interface NavbarProps {
  theme: string;
  setTheme: (theme: string) => void;
}

export function Navbar({ theme, setTheme }: NavbarProps) {
  return (
    <nav className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50 glass:backdrop-blur-xl glass:bg-card/40 material:backdrop-blur-md material:bg-card/80">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-foreground">
              Insight <span className="bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 bg-clip-text text-transparent">Pro</span>
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-2 inline-flex h-9 px-4 py-2 rounded-md border border-input bg-background hover:bg-accent hover:text-accent-foreground">
                {theme === "light" && <Sun className="w-4 h-4" />}
                {theme === "dark" && <Moon className="w-4 h-4" />}
                {theme === "pro" && <Sparkles className="w-4 h-4" />}
                {theme === "glass" && <Droplets className="w-4 h-4" />}
                {theme === "material" && <Layers className="w-4 h-4" />}
                <span className="hidden sm:inline">
                  {theme === "light" && "Light"}
                  {theme === "dark" && "Dark"}
                  {theme === "pro" && "Pro"}
                  {theme === "glass" && "Glass"}
                  {theme === "material" && "Material"}
                </span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setTheme("light")}>
                  <Sun className="w-4 h-4 mr-2" />
                  Light Theme
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("dark")}>
                  <Moon className="w-4 h-4 mr-2" />
                  Dark Theme
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("pro")}>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Pro Theme
                  <span className="ml-2 px-1.5 py-0.5 bg-gradient-to-r from-yellow-400 to-yellow-600 text-black rounded text-xs">Premium</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("glass")}>
                  <Droplets className="w-4 h-4 mr-2" />
                  Glassmorphic
                  <span className="ml-2 px-1.5 py-0.5 bg-gradient-to-r from-cyan-400 to-blue-500 text-white rounded text-xs">New</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("material")}>
                  <Layers className="w-4 h-4 mr-2" />
                  Material Design
                  <span className="ml-2 px-1.5 py-0.5 bg-gradient-to-r from-purple-400 to-pink-500 text-white rounded text-xs">New</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </nav>
  );
}
