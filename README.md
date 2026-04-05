# Development

## Set up

Copy `.env.example` to `.env` and update values in it according to your setup.

```sh
npm install

# make sure postgres is running and .env has correct DATABASE_URL
npm run db:generate
npm run db:init
npm run db:seed
```

## Create a migration

- Apply changes to `schema.prisma`
- Run `npx prisma migrate dev --name <migration_name>`
- Run `npm run db:generate`

## Start

```sh
npm run dev
```

# Infrastructure

Postgres

```
POSTGRES_USER: postgres_user
POSTGRES_PASSWORD: postgres_password
POSTGRES_DB: postgres_db
```

## Start

```sh
cd infra
docker compose up -d
```

## Stop

```sh
cd infra
docker compose down
```

## Delete data

```sh
cd infra
docker compose down -v
```

## Enter postgres shell

```sh
cd infra
docker exec -it postgres psql -U postgres_user -d postgres_db
```

## pgAdmin

```
http://localhost:5050
user:
admin@example.com
password:
admin123
```

## prisma studio

```sh
npx prisma studio
```
