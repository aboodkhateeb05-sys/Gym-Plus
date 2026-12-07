# GymPulse Pro | Laravel API

## Local setup

1. Create an empty PostgreSQL database and run [gympulse_mvp_postgresql.sql](../gympulse_mvp_postgresql.sql) once in it.
2. Run `composer install` and copy `.env.example` to `.env` for a fresh checkout. In an existing checkout, update the existing `.env`. Set `DB_CONNECTION=pgsql` and use the host, port, database name, username and password for the database you prepared. Use `SESSION_DRIVER=file`, `CACHE_STORE=file` and `QUEUE_CONNECTION=sync`.
3. Generate an application key for a fresh environment with `php artisan key:generate` when `APP_KEY` is empty.
4. Create the first administrator and start Laravel.

```powershell
php artisan config:clear
php artisan gympulse:create-admin admin "GymPulse Admin"
php artisan serve --host=127.0.0.1 --port=8000
```

The console prompts for the password. Start the client using [the frontend README](../gympulse-pro/README.md). The schema is supplied as PostgreSQL SQL and is managed outside Laravel.

## API

List actual routes with `php artisan route:list --path=api/v1`. All paths below are relative to `/api/v1`.

| Path | Methods and access |
|---|---|
| `/session` | GET initializes the browser session, POST signs in, DELETE signs out. |
| `/members` and `/members/{id}` | GET and POST for signed-in staff, PATCH and DELETE for administrators. Search with `GET /members?q=term`. |
| `/plans` and `/plans/{id}` | GET for staff. POST, PATCH and DELETE for administrators. |
| `/users` and `/users/{id}` | GET, POST, PATCH and DELETE for administrators. |
| `/subscriptions` and `/subscriptions/{id}` | GET and POST for staff. DELETE records a cancellation and preserves history. |
| `/subscriptions/{id}/renew`, `/freeze`, `/resume` | PATCH under the subscription path for staff. |
| `/dashboard` | GET for staff. The response includes current subscriptions and adds revenue summaries for administrators. |

To create a subscription, supply `id_plan`, `start_date`, and either `id_member` or `member` with `name_full`, `phone` and `join_date`. The amount defaults to the selected plan price. Both record creation and membership updates run in a single transaction. Requests for the same member lock their member row before reading the current state.

## Tests

Create a separate database with a name ending in `_test`, apply the same SQL script to it and run the suite with its connection details. Tests use rollback for their data. In PowerShell, set `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME` and `DB_PASSWORD` as environment variables before running `php artisan test`. The defaults for the test connection are in `phpunit.xml`.

See [the test evidence](../Phase3-MVP-Test-Evidence.md) for the requirements matrix and test results.
