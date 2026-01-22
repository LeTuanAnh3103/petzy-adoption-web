# MERN Stack Project Structure

## Overview

```
pet-adoption-project/
├── backend/                 # Node.js + Express + MongoDB API
│   ├── config/             # Environment & database config
│   ├── models/             # MongoDB schemas
│   ├── controllers/        # Request handlers
│   ├── routes/             # API routes
│   ├── middleware/         # Auth, error handling, validation
│   ├── services/           # Business logic
│   ├── validators/         # Input validation
│   ├── constants/          # App constants
│   ├── helpers/            # Utility functions
│   ├── exceptions/         # Custom error classes
│   ├── jobs/               # Scheduled tasks
│   ├── scripts/            # Setup & migration scripts
│   ├── utils/              # Common utilities (email, etc)
│   ├── logs/               # Application logs
│   ├── Dockerfile          # Docker config
│   └── server.js           # Entry point
│
├── frontend/               # React + Vite SPA
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/    # Reusable components (Header, Footer, etc)
│   │   │   ├── features/  # Feature-specific components
│   │   │   └── Auth/      # Auth components
│   │   ├── pages/
│   │   │   ├── adoption/  # Adoption-related pages
│   │   │   ├── community/ # Q&A and community pages
│   │   │   └── admin/     # Admin dashboard pages
│   │   ├── context/       # React Context
│   │   ├── hooks/         # Custom hooks
│   │   ├── services/      # API calls
│   │   ├── utils/         # Helper functions
│   │   ├── constants/     # Constants & config
│   │   ├── assets/        # Images, fonts
│   │   ├── App.jsx        # Root component
│   │   ├── main.jsx       # Entry point
│   │   └── i18n.js        # i18n setup
│   ├── public/            # Static files
│   ├── Dockerfile         # Docker config
│   └── package.json
│
├── docker-compose.yml      # Docker services config
├── .gitignore             # Git ignore rules
├── package.json           # Root package.json
└── README.md              # Documentation
```

## Folder Descriptions

### Backend Structure

#### `/config`

- Database connection setup
- Cloudinary config
- Passport authentication strategies

#### `/models`

- MongoDB Mongoose schemas (User, Pet, QA, etc)

#### `/controllers`

- Route handlers that process requests

#### `/routes`

- API endpoint definitions

#### `/middleware`

- Authentication, authorization, error handling

#### `/services`

- Business logic separated from controllers
- Database queries, external API calls

#### `/validators`

- Input validation schemas and logic

#### `/constants`

- App-wide constants and enums

#### `/helpers`

- Utility functions (date formatting, etc)

#### `/exceptions`

- Custom error classes

#### `/jobs`

- Scheduled tasks (cron jobs)

#### `/scripts`

- One-time setup, migration, seeding scripts

#### `/utils`

- Email services, socket helpers, etc

#### `/logs`

- Application logs directory

### Frontend Structure

#### `/components/common`

- Header, Footer, Navigation, Buttons
- Pagination, Modal, Loading states

#### `/components/features`

- Feature-specific components
- PetCard, AdoptionForm, etc

#### `/pages/adoption`

- AdoptionPage, BreedDetailPage, etc

#### `/pages/community`

- CommunityQAPage, AskQuestionPage, etc

#### `/pages/admin`

- Admin dashboard pages

#### `/services`

- API service (axios instance, endpoints)

#### `/utils`

- Helper functions, date formatting, etc

#### `/constants`

- API endpoints, app constants

#### `/context`

- Global state (Auth, Socket, etc)

#### `/hooks`

- Custom React hooks

#### `/assets`

- Images, icons, fonts

## Commands

### Backend

```bash
cd backend
npm install
npm run dev
npm run build
```

### Frontend

```bash
cd frontend
npm install
npm run dev
npm run build
```

### Docker

```bash
docker-compose up
docker-compose down
```
