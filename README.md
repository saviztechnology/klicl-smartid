# KLICL SmartID

### Employee Identification and ID Card Management System

**KLICL SmartID** is an employee identification and ID card management system developed to support the management of employee records and the creation of professional employee identification cards at Kilimanjaro International Leather Industries Co. Ltd (KLICL).

The system provides a centralized platform for managing employee information, organizational departments, job positions, ID card designs, and QR-code-enabled employee identification.

---

## Overview

KLICL SmartID aims to improve employee identification processes, simplify employee information management, and provide a consistent approach to creating and managing company ID cards.

The application is built using modern web technologies and uses a database-backed architecture for managing organizational information.

## Key Features

- **Employee Management** – Register, view, and manage employee records.
- **Department Management** – Organize employees according to company departments.
- **Position Management** – Manage employee job positions.
- **ID Card Management** – Create and manage employee identification cards.
- **ID Card Designer** – Customize ID card layouts and designs.
- **QR Code Integration** – Support QR-code-based employee identification.
- **Authentication** – Provide a login interface and session-based access control.
- **Database Integration** – Store and retrieve application data through Prisma ORM.

## Technology Stack

| Technology | Purpose                        |
| ---------- | ------------------------------ |
| Next.js    | Web application framework      |
| React      | User interface                 |
| TypeScript | Application development        |
| PostgreSQL | Database management            |
| Prisma ORM | Database access and management |
| Node.js    | JavaScript runtime             |
| CSS        | Application styling            |

## Project Structure

```text
klicl-smartid/
├── prisma/
│   └── schema.prisma
├── public/
├── src/
│   ├── app/
│   │   ├── api/
│   │   ├── departments/
│   │   ├── employees/
│   │   ├── id-cards/
│   │   ├── id-designer/
│   │   ├── login/
│   │   └── positions/
│   ├── components/
│   └── lib/
├── .gitignore
├── package.json
├── prisma.config.ts
└── README.md
```

## Requirements

Before installing the application, ensure that you have:

- Node.js installed.
- npm installed.
- PostgreSQL database server.
- Git installed.

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/saviztechnology/klicl-smartid.git
```

### 2. Navigate to the Project Directory

```bash
cd klicl-smartid
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root directory.

Configure the required environment variables:

```env
DATABASE_URL="postgresql://USERNAME:PASSWORD@localhost:5432/DATABASE_NAME"
SESSION_SECRET="YOUR_LONG_RANDOM_SECRET"
```

Replace the example values with your local database credentials and a securely generated session secret.

**Important:** Never commit `.env` files, database passwords, session secrets, or other sensitive credentials to GitHub.

### 5. Configure the Database

Make sure PostgreSQL is running and the configured database exists.

Apply the Prisma database migrations using the migration files available in the project:

```bash
npx prisma migrate deploy
```

If this is a fresh development database and no migrations have been created yet, the database setup process must first be completed by the project developer.

### 6. Start the Development Server

```bash
npm run dev
```

### 7. Open the Application

Visit:

```text
http://localhost:3000
```

## Environment and Security

- Keep database credentials private.
- Use a strong session secret.
- Do not upload real employee records or personal photographs to a public repository.
- Restrict access to the application according to organizational requirements.
- Back up the database regularly.

## Development Status

**Project:** KLICL SmartID
**Developer:** Thobias John Mabula
**Repository:** `saviztechnology/klicl-smartid`
**Status:** Under Development

## License

This project is intended for organizational use by Kilimanjaro International Leather Industries Co. Ltd (KLICL).

No public license is granted by this repository documentation. Permission from the appropriate rights holder is required before redistribution or commercial use.

---

**KLICL – Ngozi Zetu, Bidhaa Zetu.**