import { Linkedin, Github, Users } from "lucide-react";

const sections = [
  {
    title: "Simulator",
    links: [
      { name: "Launch App", href: "#" },
      { name: "Documentation", href: "#" },
      { name: "API Reference", href: "#" },
      { name: "System Requirements", href: "#" },
    ],
  },
  {
    title: "Resources",
    links: [
      { name: "Getting Started", href: "#" },
      { name: "User Guide", href: "#" },
      { name: "Technical Papers", href: "#" },
      { name: "FAQ", href: "#" },
    ],
  },
  {
    title: "Company",
    links: [
      { name: "About Us", href: "#" },
      { name: "Research Team", href: "#" },
      { name: "Partnerships", href: "#" },
      { name: "Contact", href: "#" },
    ],
  },
  {
    title: "Legal",
    links: [
      { name: "Privacy Policy", href: "#" },
      { name: "Terms of Service", href: "#" },
      { name: "License Agreement", href: "#" },
    ],
  },
];

interface TwoColumnFooterProps {
  logo?: {
    url: string;
    src: string;
    alt: string;
    title: string;
  };
}
const TwoColumnFooter = ({
  logo = {
    url: "https://aerodynamics.pro",
    src: "https://bookface-images.s3.amazonaws.com/small_logos/6dcf2376b464fd50045959dc6a710b37dfb75ab2.png",
    alt: "AeroDynamics Pro logo",
    title: "AeroDynamics Pro",
  },
}: TwoColumnFooterProps) => {
  return (
    <section className="py-16 md:py-24 lg:py-32 bg-background">
      <div className="container">
        <div className="flex flex-col items-start justify-between gap-8 py-4 md:flex-row lg:py-8">
          {/* Logo */}
          <div className="w-full md:w-auto">
            <a href={logo.url} className="flex items-center gap-2">
              <img
                src={logo.src}
                alt={logo.alt}
                title={logo.title}
                className="h-8"
              />
              <div>
                <h2 className="text-lg font-semibold font-display">{logo.title}</h2>
                <p className="text-sm text-muted-foreground">Professional Aerodynamic Simulation Platform</p>
              </div>
            </a>
          </div>

          {/* Menu */}
          <div className="w-full md:w-auto">
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 md:flex md:gap-12 lg:gap-16">
              {sections.map((section, sectionIdx) => (
                <div key={sectionIdx} className="min-w-[120px]">
                  <h3 className="text-muted-foreground text-sm font-semibold font-display">
                    {section.title}
                  </h3>
                  <ul className="mt-4 space-y-3 text-sm">
                    {section.links.map((link, linkIdx) => (
                      <li key={linkIdx} className="hover:text-accent transition-colors">
                        <a href={link.href}>{link.name}</a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              <div>
                <h3 className="text-muted-foreground text-sm font-semibold font-display">
                  Social
                </h3>

                <div className="text-muted-foreground mt-4 flex gap-4">
                  <a
                    href="https://linkedin.com/company/aerodynamics-pro"
                    aria-label="LinkedIn"
                    className="hover:text-accent transition-colors"
                  >
                    <Linkedin size={20} />
                  </a>
                  <a
                    href="https://github.com/aerodynamics-pro"
                    aria-label="GitHub"
                    className="hover:text-accent transition-colors"
                  >
                    <Github size={20} />
                  </a>
                  <a
                    href="https://researchgate.net/institution/aerodynamics-pro"
                    aria-label="Research Gate"
                    className="hover:text-accent transition-colors"
                  >
                    <Users size={20} />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="border-t border-border mt-8 pt-8">
          <p className="text-sm text-muted-foreground text-center">
            © {new Date().getFullYear()} AeroDynamics Pro. All rights reserved.
          </p>
        </div>
      </div>
    </section>
  );
};

export { TwoColumnFooter };