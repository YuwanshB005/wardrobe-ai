# WardrobeAi — Smart Digital Closet & AI Fashion Stylist

## 1. Executive Summary
**WardrobeAi** is a smart digital wardrobe management and AI fashion assistant application. Users can digitize their physical closet, auto-classify garments using Multimodal Vision AI, interact with a virtual try-on canvas, generate AI-curated outfits, and check compatibility scores for prospective items while shopping.

This document serves as the **Master Context & Source of Truth** for the development of the application.

---

## 2. Core Features & Workflows

### 👚 Digital Closet & Vision Auto-Classification
- **Upload & Isolate**: Upload garment photos. Backgrounds are auto-removed to focus strictly on the item.
- **Multimodal Auto-Tagging**: Gemini Vision AI extracts attributes (Category, Subcategory, Colors, Pattern, Formality) using a strict JSON schema.
- **1-Click Human Review UI**: Users are presented with the AI's pre-filled tags for instant confirmation or 1-click manual edits.

### 👗 Visual Dressing Room (Canvas)
- **Avatar Setup**: Upload a body photo or select a standard silhouette.
- **Interactive Layering**: HTML5 canvas allows users to drag, drop, scale, and layer clothing items to visualize custom outfits.
- **Save Lookbook**: Save canvas creations directly to the database.

### ✨ AI Stylist & Outfit Generator
- **Context-Aware Prompting**: Generate outfits based on Occasion, Weather, and Style Vibe.
- **Stylist Engine**: Evaluates color harmony, layering, and texture contrast to return the top 3 outfits with detailed "Stylist Notes".

### 🛍️ Smart Shopping Assistant ("Match Score %")
- **Upload Prospective Item**: Analyze an item before buying it.
- **Compatibility Calculation**: Calculates how many *new, valid* outfits the item unlocks with the existing closet, returning a Match Score %.

---

## 3. System Architecture

```text
 ┌────────────────────────────────────────────────────────┐
 │ Frontend (Next.js App Router)                          │
 │  [ React / UI ]    [ Fabric.js Canvas ]   [ Zustand ]  │
 └──────┬──────────────────────┬──────────────────────────┘
        │                      │
 ┌──────▼──────────────────────▼──────────────────────────┐
 │ Backend (Next.js API Routes)                           │
 │  [ /api/items ]    [ /api/vision ]    [ /api/outfits ] │
 └──────┬──────────────────────┬─────────────────┬────────┘
        │                      │                 │
 ┌──────▼──────┐        ┌──────▼──────┐   ┌──────▼──────┐
 │ Local DB    │        │ Gemini 1.5  │   │ Cloudinary/ │
 │ PostgreSQL/ │◄───────┤ Vision API  │   │ S3 Storage  │
 │ SQLite      │        └─────────────┘   └──────┬──────┘
 └──────▲──────┘                                 │
        │                                        │
        └────────────── (Returns Image URL) ─────┘
```

### Tech Stack Breakdown
| Component | Technology | Rationale |
| :--- | :--- | :--- |
| **Framework** | Next.js (App Router) | Full-stack React framework; handles both UI and backend API routes efficiently. |
| **Styling** | Vanilla CSS / CSS Modules | Modern glassmorphism, responsive grid, dynamic premium UI theming. |
| **Database (Data)** | PostgreSQL / SQLite | Highly relational mapping between Users, Items, and Outfits. Uses JSONB for flexible tags. |
| **Database (Media)**| Cloud Storage / Local FS | Raw `.png/.jpg` files stored here; SQL DB only stores the URL paths. |
| **AI Engine** | Gemini 1.5 API | Fast, highly accurate multimodal classification and context-aware stylist reasoning. |
| **ORM** | Prisma / Drizzle | Type-safe database access bridging Next.js and SQL. |

---

## 4. Application Directory Structure

This represents the planned Next.js codebase architecture:

```text
WardrobeAi/
├── src/
│   ├── app/                    # Next.js App Router Layer
│   │   ├── (dashboard)/        # Authenticated App Views
│   │   │   ├── closet/         # Digital closet gallery & upload UI
│   │   │   ├── canvas/         # Virtual try-on dressing room
│   │   │   ├── stylist/        # AI Outfit Generator
│   │   │   └── shop-match/     # Shopping Match Score
│   │   ├── api/                # Backend API Routes
│   │   │   ├── items/          # CRUD for clothing items
│   │   │   ├── outfits/        # CRUD for saved outfits
│   │   │   └── vision/         # Gemini Multimodal integration
│   │   ├── layout.tsx          # Main application layout
│   │   └── page.tsx            # Landing page
│   ├── components/             # Reusable UI Components
│   │   ├── ui/                 # Base components (buttons, inputs, cards)
│   │   ├── closet/             # Item cards, 1-Click Review Modal
│   │   └── canvas/             # Fabric.js wrapper components
│   ├── lib/                    # Utilities & Core Logic
│   │   ├── db/                 # DB connection and ORM schemas
│   │   ├── ai/                 # Prompts, schemas, Gemini SDK logic
│   │   └── utils.ts            # Helper functions
│   └── types/                  # TypeScript interfaces (Item, Outfit)
├── public/                     # Static assets & local media uploads
├── prisma/                     # Database schema definitions (if using Prisma)
└── PROJECT_SPEC.md             # Master Context Document
```

---

## 5. Database Schema (Conceptual)

```text
  [ USER ] 
  - id (PK)
  - name
  - email
      │
      ├── (owns) ─────► [ CLOTHING_ITEM ]
      │                 - id (PK)
      │                 - userId (FK)
      │                 - category (e.g. top)
      │                 - colors (JSONB)
      │                 - imageUrl
      │                       ▲
      └── (creates) ──► [ OUTFIT ]
                        - id (PK)
                        - userId (FK)
                        - occasion
                        - rating
                        - itemIds (Contains Clothing Items)
```

---

## 6. Phased Implementation Roadmap

- **[x] Phase 1: Foundation Architecture**
  - Initialize Next.js, Prisma, and UI framework.
  - Setup custom CSS styling and reusable UI components.
  - Setup SQLite and DB schemas.
- **[x] Phase 2: Digital Closet (Vision AI & Uploads)**
  - Image Upload to Cloudinary (with Pixelz background removal add-on enabled).
  - Gemini 3.5 Flash Vision API for auto-tagging (Category, Subcategory, Colors, Formality).
  - 1-Click Human Review UI modal with editable pre-filled tags.
  - Closet gallery with category filter bar and item cards.
  - Files: `/api/upload/route.ts`, `/api/items/route.ts`, `UploadModal.tsx`, `closet/page.tsx`.
- **[ ] Phase 3: Visual Dressing Canvas**
  - Body image upload or default mannequin/silhouette avatar.
  - Interactive Fabric.js canvas to drag, drop, scale, and layer clothing items over the avatar.
  - Save manual outfit compositions to DB.
- **[ ] Phase 4: AI Stylist Engine**
  - Build Context Prompts (Occasion, Weather, Style Vibe).
  - Generate Top 3 outfits with Stylist Notes via LLM.
  - Saved outfits lookbook gallery.
- **[ ] Phase 5: Smart Shopping Assistant**
  - Upload prospective item.
  - Compute Match Score % against the entire local DB.
  - Show sample outfits the new item creates.

---

## 7. Technical Notes & Lessons Learned

- **Gemini Model Availability**: Older models (`gemini-1.5-flash`, `gemini-2.0-flash`, `gemini-2.5-flash`) are deprecated for new API keys. Use **`gemini-3.5-flash`** as of August 2026.
- **Cloudinary Background Removal**: The `background_removal: 'pixelz'` upload parameter may fail silently. For reliability, upload first, then apply background removal as a separate transformation step.
- **Next.js .env Caching**: Server-side API routes cache `.env` values. After changing environment variables, always restart the dev server (`rm -rf .next && npm run dev`).
