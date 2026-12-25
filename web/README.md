# Jimma University SRMS — Web Admin Portal

Next.js (App Router, TypeScript strict mode) administration web application for the **Student Resource Management System (SRMS)** at Jimma University. Talks exclusively to the NestJS REST API (`/api/v1`).

## Stack

- **Framework**: Next.js (App Router, TypeScript `strict: true`)
- **Styling & UI**: Tailwind CSS + shadcn/ui-style primitives (`lucide-react`, `next-themes`, `sonner`)
- **Data & Forms**: TanStack Query, Axios, React Hook Form + Zod
- **Code Quality**: ESLint (`eslint-config-next` + `eslint-config-prettier`), Prettier

## Prerequisites

- Node.js `>= 20.19`
- npm `>= 10`
- Running SRMS NestJS backend (`../server`)

## Getting Started

1. **Configure environment variables:**

   ```bash
   cp .env.example .env.local
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Run the development server:**

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000` (or `http://localhost:3001` if port 3000 is used by the backend: `npm run dev -- -p 3001`).

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Production build + type check |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run format` | Format code with Prettier |
