# Helpdesk

A ticket tracker built with React, TypeScript and Tailwind CSS.

## Features

- Create, edit and delete tickets, with a confirmation before deleting



- Search by title or requester
- Filter by status: Open, In progress or Closed
- Ticket counts for each status
- `data-testid` attributes on the main controls for test automation

Tickets are saved in the browser. A backend is planned.

## Tech stack

- React and TypeScript
- Vite
- Tailwind CSS

## Run locally

You need Node.js (LTS) installed.

```bash
git clone https://github.com/kirankumar1998-sh/Helpdesk.git
cd Helpdesk/frontend
npm install
npm run dev
```

Then open the `localhost` address shown in the terminal.

## Project structure

```
Helpdesk/
  frontend/
    src/
      App.tsx      Ticket tracker screen
      main.tsx     App entry point
      index.css    Tailwind import
```

## Roadmap

- [ ] Split the screen into components
- [ ] Add the backend API and database
- [ ] Add login and user roles
- [ ] Add automated tests
