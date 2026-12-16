# James Dave — Personal Creative Developer & Art Portfolio

A modern, minimalist, monochromatic personal portfolio website designed for **James Dave** — Information Technology student, aspiring software developer, and traditional & digital art enthusiast.

Inspired by **Sir Bryl Lim's Portfolio**, the interface embodies sophisticated editorial typography, generous whitespace, thin outlined borders (`#29292F`), and a dark canvas (`#0B0B0D`) that allows physical ballpoint pen illustrations and theatrical digital posters to take center stage.

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [Folder Structure](#folder-structure)
3. [Getting Started](#getting-started)
4. [Centralized Data Management](#centralized-data-management)
   - [Adding a New Artwork](#1-how-to-add-artwork)
   - [Adding a New Software Project](#2-how-to-add-projects)
   - [Adding Achievements](#3-how-to-add-achievements)
   - [Updating Technologies & Skills](#4-how-to-update-technologies)
   - [Updating Traditional Mediums](#5-how-to-update-traditional-mediums)
   - [Updating Personal Bio & Contact Info](#6-how-to-update-personal-information--social-links)
5. [Image Assets Guide](#image-assets-guide)
6. [Interactive Likes and Comments](#interactive-likes-and-comments)
7. [Supabase Integration Guide (Future-Ready)](#supabase-integration-guide)

---

## Tech Stack

- **Framework**: React.js 18+ (with Vite)
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion & CSS keyframe transitions
- **Icons**: Lucide React
- **Typography**: Inter (Primary sans-serif) + JetBrains Mono / IBM Plex Mono (Monospace metadata)
- **State & Storage**: Modular services with LocalStorage demo persistence + Supabase ready

---

## Folder Structure

```text
Portfolio/
├── public/
│   └── images/
│       ├── artworks/           # High-resolution art photos & scans
│       ├── projects/           # Screenshots & architecture diagrams
│       ├── photoshop/          # Digital posters & matte paintings
│       └── achievements/       # Certificates & winning submissions
│
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Navbar.jsx      # Bryl Lim-inspired minimal header with active spy
│   │   │   └── Footer.jsx      # Monogram, colophon, and back-to-top
│   │   ├── sections/
│   │   │   ├── Hero.jsx        # Editorial headline & student/artist statement
│   │   │   ├── About.jsx       # Biography, interests, and creative philosophy
│   │   │   ├── TechStack.jsx   # Categorized languages, frontend, backend & tools
│   │   │   ├── Projects.jsx    # Centered overlapping card carousel & grid
│   │   │   ├── ArtworkGallery.jsx # Curated exhibition with filter tags
│   │   │   ├── CreativeTools.jsx  # Traditional pen mediums & Photoshop suite
│   │   │   ├── Achievements.jsx   # Best in Movie Poster & honors timeline
│   │   │   └── Contact.jsx        # Copy-to-clipboard email & dispatch form
│   │   ├── projects/
│   │   │   ├── ProjectCard.jsx    # Monospaced number, category & tech tags
│   │   │   └── ProjectDetail.jsx  # Full case study modal with architecture notes
│   │   ├── artwork/
│   │   │   ├── ArtworkCard.jsx    # Gallery preview with like counter
│   │   │   ├── ArtworkDetail.jsx  # Two-column layout with fullscreen & info
│   │   │   ├── ArtworkVisual.jsx  # Procedural high-aesthetic vector graphics
│   │   │   ├── ArtworkLikes.jsx   # Animated heart toggle & persistent likes
│   │   │   └── ArtworkComments.jsx# Visitor comments with author & timestamp
│   │   └── creative/
│   │       └── DesignShowcaseModal.jsx # Photoshop case study details
│   │
│   ├── data/                   # 100% Centralized Data Layer
│   │   ├── projects.js         # Software projects & case studies
│   │   ├── artworks.js         # Traditional drawings & digital posters
│   │   ├── technologies.js     # Tech stack & proficiency levels
│   │   ├── mediums.js          # Ballpoint pens, graphite, markers
│   │   ├── creativeSoftware.js # Photoshop capabilities & case studies
│   │   ├── achievements.js     # Awards & recognitions (Best in Movie Poster)
│   │   └── socialLinks.js      # Bio, email, GitHub, Facebook, Instagram
│   │
│   ├── hooks/
│   │   ├── useArtworkLikes.js
│   │   └── useArtworkComments.js
│   │
│   ├── services/
│   │   ├── artworkLikesService.js
│   │   ├── artworkCommentsService.js
│   │   └── supabaseClient.js
│   │
│   ├── pages/
│   │   └── Home.jsx
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── tailwind.config.js
└── package.json
```

---

## Getting Started

### 1. Prerequisites
Ensure you have **Node.js** (v18+) installed on your machine.

### 2. Install Dependencies
```bash
npm install
```

### 3. Start Development Server
```bash
npm run dev
```
Open your browser at `http://localhost:5173`.

### 4. Build for Production
```bash
npm run build
```

---

## Centralized Data Management

You **never** need to touch React component code just to add or update your content. Everything is driven by plain JavaScript files in `src/data/`.

### 1. How to Add Artwork
Open `src/data/artworks.js` and append a new object to the `artworks` array:

```javascript
{
  id: "artwork-007",
  title: "Whispers of the Ink",
  category: "Ballpoint Pen Art",             // Category tag for filtering
  subCategory: "Traditional Art",
  image: "/images/artworks/whispers.jpg",     // Place your image in public/images/artworks/
  date: "2026",
  medium: ["Black Ballpoint Pen", "0.1mm Fine Line Pen"],
  description: "A close-up study on manual cross-hatching and deep contrast.",
  meaning: "Patience and precision in an age of instant digital generation.",
  inspiration: "Late night sketchbook sessions.",
  techniques: ["Cross-hatching", "Contour Shading"],
  tags: ["Traditional Art", "Ballpoint Pen"],
  initialLikes: 25,
  featured: false,
  visualType: "ballpoint-solo",              // "ballpoint-solo", "multicolor-pen", "movie-poster", etc.
  initialComments: []
}
```

### 2. How to Add Projects
Open `src/data/projects.js` and append a new object to `projects`:

```javascript
{
  id: "project-006",
  title: "CloudInventory: Campus IT Tracker",
  projectNumber: "06",
  category: "Web Development",
  description: "Real-time inventory management for collegiate computing labs.",
  overview: "Detailed case study description explaining the system scope.",
  problem: "Manual clipboard inventory led to lost peripherals and unrecorded hardware damages.",
  objectives: ["Automate check-in/check-out", "Provide technician barcode scanning"],
  features: ["QR code scanning", "Audit history logging", "Role permissions"],
  technologies: ["React.js", "Laravel", "MySQL", "Tailwind CSS"],
  thumbnail: "/images/projects/inventory-thumb.jpg",
  gallery: [],
  year: "2026",
  status: "Completed",
  githubUrl: "https://github.com/yourhandle/inventory",
  liveUrl: "https://your-demo-link.app",
  featured: true,
  challenges: "Managing concurrent barcode scanner inputs without duplicate submissions.",
  process: "Modeled in Figma, normalized relational schema, implemented Laravel API."
}
```

### 3. How to Add Achievements
Open `src/data/achievements.js` and add:

```javascript
{
  id: "achievement-004",
  title: "1st Place — Web Development Hackathon",
  category: "Academic / Technical",
  year: "2026",
  organization: "Regional IT Student Congress",
  description: "Built an accessible disaster preparedness application in 24 hours.",
  image: "/images/achievements/hackathon.jpg",
  certificate: "/images/achievements/hackathon-cert.jpg",
  projectId: null,
  featured: false,
  awardBadge: "1st Place Winner",
  highlights: [
    "Delivered full React frontend and SQLite offline sync.",
    "Presented live demonstration to university faculty."
  ]
}
```

### 4. How to Update Technologies
Open `src/data/technologies.js` to adjust categories, add tools, or modify proficiency (`Experienced`, `Familiar`, `Learning`).

### 5. How to Update Traditional Mediums
Open `src/data/mediums.js` to modify your ballpoint pen varieties, drawing materials, or markers.

### 6. How to Update Personal Information & Social Links
Open `src/data/socialLinks.js`:
- Replace `[ADD MY GMAIL ADDRESS]` with your actual email.
- Replace `[ADD MY GITHUB PROFILE]` with your GitHub URL.
- Replace `[ADD MY FACEBOOK PROFILE]` with your Facebook profile URL.
- Replace `[ADD MY INSTAGRAM PROFILE]` with your Instagram profile URL.

---

## Image Assets Guide

To use real photos and scans of your artwork and project screenshots:
1. Save your image files inside the `public/images/` directory:
   - Artworks: `public/images/artworks/`
   - Projects: `public/images/projects/`
   - Photoshop files: `public/images/photoshop/`
   - Achievements: `public/images/achievements/`
2. Reference them starting with `/images/...`:
   - e.g. `image: "/images/artworks/my-drawing.jpg"`
3. The portfolio includes built-in procedural visual representations so the layout looks stunning immediately even before you add your local photographs!

---

## Interactive Likes and Comments

- **Likes**: Click the heart button on any artwork card or detail view. The count increments, the heart animates with a pulse, and your reaction persists in `localStorage`.
- **Comments**: In the artwork detail modal, visitors can enter their name, type a reflection, and submit. The comment appears instantly with a formatted timestamp and is preserved locally.

---

## Supabase Integration Guide

The code is pre-architected for cloud database integration so likes and comments can be shared across all visitors:

1. Create a Supabase project at [supabase.com](https://supabase.com).
2. Install the client:
   ```bash
   npm install @supabase/supabase-js
   ```
3. Create a `.env` file in the project root:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```
4. Create tables in Supabase:
   - `artwork_likes`: `artwork_id (text)`, `like_count (int)`
   - `artwork_comments`: `id (uuid)`, `artwork_id (text)`, `author (text)`, `text (text)`, `created_at (timestamp)`
5. The services in `src/services/artworkLikesService.js` and `src/services/artworkCommentsService.js` are separated from the UI and ready to query Supabase directly.
