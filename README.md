# Sawaed DZ (سواعد الجزائر)

A prototype of a volunteer and emergency network for Algeria. It brings together volunteers, NGOs, hospitals and young founders, in English, French and Arabic.

## Features

- **Emergencies:** report an incident, send volunteers and mark it resolved
- **Blood network:** post hospital requests and register as a donor
- **Community events:** create events and sign up
- **Youth academy:** follow courses and track progress
- **Startup incubator:** submit a project and its milestones
- **AI copilot:** ask Gemini about volunteering, careers, startups or emergencies
- **Admin view:** see activity metrics

## Built with

React 19, TypeScript, Tailwind CSS, Recharts, Express, Vite and the Gemini API.

## Run it

You need Node.js 22.12 or later.

```bash
git clone https://github.com/ramisli23/swaad.git
cd swaad
npm install
npm run dev
```

Then open http://localhost:3000.

The Gemini key is optional. Without it, the copilot returns prepared answers. To use Gemini, create a `.env` file:

```text
GEMINI_API_KEY=your_key
```

## Project structure

```text
server.ts              Express API and sample data
src/components/        Login, header, dashboard and map
src/translations.ts    English, French and Arabic text
prisma/schema.prisma   Planned PostgreSQL schema
```

## Status

This is a prototype, not a service to rely on in an emergency.

- Data is sample data held in memory, so it resets when the server restarts. The Prisma schema is not connected yet.
- Login is simulated: it takes an email address and no password.

## Next steps

- Connect the API to PostgreSQL through Prisma.
- Add real authentication and check roles on the server.
