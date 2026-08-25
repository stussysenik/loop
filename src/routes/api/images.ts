// /api/images — image search and curated photography library for enterprise sites.
// Provides high-resolution Unsplash photography with author attribution,
// optimized thumbnails, aspect ratios, and categorization.

import type { APIEvent } from "@solidjs/start/server";
import type { ImageMedia } from "~/lib/types";

const CURATED_MEDIA: ImageMedia[] = [
  // SaaS & Product UI
  {
    id: "img-saas-1",
    url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1400&q=80",
    thumbUrl:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=400&q=75",
    title: "Financial Analytics & Real-Time Dashboard",
    photographer: "Luke Chesser",
    photographerUrl: "https://unsplash.com/@lukechesser",
    width: 1400,
    height: 933,
    category: "saas",
  },
  {
    id: "img-saas-2",
    url: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1400&q=80",
    thumbUrl:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=400&q=75",
    title: "Enterprise Growth & Metrics Analysis",
    photographer: "Carlos Muza",
    photographerUrl: "https://unsplash.com/@kmuza",
    width: 1400,
    height: 933,
    category: "saas",
  },
  {
    id: "img-saas-3",
    url: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1400&q=80",
    thumbUrl:
      "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=400&q=75",
    title: "Modern Developer Workstation & Interface",
    photographer: "NordWood Themes",
    photographerUrl: "https://unsplash.com/@nordwood",
    width: 1400,
    height: 933,
    category: "saas",
  },
  {
    id: "img-saas-4",
    url: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1400&q=80",
    thumbUrl:
      "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=400&q=75",
    title: "Collaborative Product Design Studio",
    photographer: "Surface",
    photographerUrl: "https://unsplash.com/@surface",
    width: 1400,
    height: 933,
    category: "saas",
  },

  // Architecture & Minimal Spaces
  {
    id: "img-arch-1",
    url: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=80",
    thumbUrl:
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=400&q=75",
    title: "Minimalist Scandinavian Workspace",
    photographer: "Nastuh Abootalebi",
    photographerUrl: "https://unsplash.com/@nastuh",
    width: 1400,
    height: 933,
    category: "architecture",
  },
  {
    id: "img-arch-2",
    url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=80",
    thumbUrl:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=400&q=75",
    title: "Monolithic Glass & Steel Architecture",
    photographer: "Sean Pollock",
    photographerUrl: "https://unsplash.com/@seanpollock",
    width: 1400,
    height: 933,
    category: "architecture",
  },
  {
    id: "img-arch-3",
    url: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1400&q=80",
    thumbUrl:
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=400&q=75",
    title: "Architectural Geometry & Quiet Light",
    photographer: "R ARCHITECTURE",
    photographerUrl: "https://unsplash.com/@rarchitecture",
    width: 1400,
    height: 933,
    category: "architecture",
  },

  // Tech & Infrastructure
  {
    id: "img-tech-1",
    url: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1400&q=80",
    thumbUrl:
      "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=400&q=75",
    title: "Cloud Infrastructure Server Cluster",
    photographer: "Taylor Vick",
    photographerUrl: "https://unsplash.com/@tvick",
    width: 1400,
    height: 933,
    category: "tech",
  },
  {
    id: "img-tech-2",
    url: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1400&q=80",
    thumbUrl:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=400&q=75",
    title: "Silicon Microprocessor & High-Speed Circuitry",
    photographer: "Alexandre Debiève",
    photographerUrl: "https://unsplash.com/@alexandre_debieve",
    width: 1400,
    height: 933,
    category: "tech",
  },
  {
    id: "img-tech-3",
    url: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1400&q=80",
    thumbUrl:
      "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=400&q=75",
    title: "Cybersecurity Data Stream Matrix",
    photographer: "Markus Spiske",
    photographerUrl: "https://unsplash.com/@markusspiske",
    width: 1400,
    height: 933,
    category: "tech",
  },

  // Executive Portraits & People
  {
    id: "img-port-1",
    url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80",
    thumbUrl:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=75",
    title: "Executive Portrait — Elena Vance",
    photographer: "Aiony Haust",
    photographerUrl: "https://unsplash.com/@aiony",
    width: 600,
    height: 600,
    category: "portraits",
  },
  {
    id: "img-port-2",
    url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80",
    thumbUrl:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=75",
    title: "Engineering Lead — Marcus Sterling",
    photographer: "Joseph Gonzalez",
    photographerUrl: "https://unsplash.com/@lazycreekimages",
    width: 600,
    height: 600,
    category: "portraits",
  },
  {
    id: "img-port-3",
    url: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80",
    thumbUrl:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=75",
    title: "Founder & CEO — Dr. Sophia Lin",
    photographer: "Christina @ wocintechchat.com",
    photographerUrl: "https://unsplash.com/@wocintechchat",
    width: 600,
    height: 600,
    category: "portraits",
  },

  // Abstract & Editorial Textures
  {
    id: "img-abs-1",
    url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1400&q=80",
    thumbUrl:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&q=75",
    title: "Monochrome Fluid Geometry 3D",
    photographer: "Milad Fakurian",
    photographerUrl: "https://unsplash.com/@fakurian",
    width: 1400,
    height: 933,
    category: "abstract",
  },
  {
    id: "img-abs-2",
    url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80",
    thumbUrl:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=75",
    title: "Modern Architectural Residence Exterior",
    photographer: "R ARCHITECTURE",
    photographerUrl: "https://unsplash.com/@rarchitecture",
    width: 1400,
    height: 933,
    category: "architecture",
  },
];

export async function GET(event: APIEvent) {
  const url = new URL(event.request.url);
  const q = url.searchParams.get("q")?.toLowerCase().trim() ?? "";
  const category = url.searchParams.get("category")?.toLowerCase().trim() ?? "";

  let results = CURATED_MEDIA;

  if (category && category !== "all") {
    results = results.filter((item) => item.category === category);
  }

  if (q) {
    results = results.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.photographer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q),
    );
  }

  return new Response(JSON.stringify({ images: results, total: results.length }), {
    headers: {
      "content-type": "application/json",
      "cache-control": "public, max-age=3600",
    },
  });
}
