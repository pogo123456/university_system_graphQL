# University Management System (GraphQL + Apollo + Prisma + SQLite)

This is a complete, ready-to-run demo backend project for a university system (students, teachers, courses, enrollments, grades, schedule).

## What's included
- Apollo Server (GraphQL)
- Prisma ORM with SQLite (dev.db)
- Seed script with sample data
- Example queries and mutations

## Requirements
- Node.js (>=18)
- npm
- (optional) Git

## How to run locally

1. Clone or download the repository and open in terminal.

2. Install dependencies:
```
npm install
```

3. Generate Prisma client and run migration (creates `dev.db`):
```
npx prisma generate
npx prisma migrate dev --name init
```

4. Seed the database with sample data:
```
npm run seed
```

5. Start the server:
```
npm run dev
```

6. Open GraphQL sandbox:
Visit `http://localhost:4000/graphql`

## Example queries

Get a student with nested data:
```graphql
query {
  student(id: 1) {
    id
    user { name email role }
    year
    courses {
      id title
      teacher { user { name } department }
      schedule { weekday time room }
    }
    grades { value date course { title } }
  }
}
```

## Notes
- This project uses SQLite for simplicity; to switch to PostgreSQL, update `.env` and `prisma/schema.prisma` datasource.
- Keep `JWT_SECRET` in environment variables when deploying.