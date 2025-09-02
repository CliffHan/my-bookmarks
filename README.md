# my-bookmarks

This template should help get you started developing with Vue 3 in Vite.

## Recommended IDE Setup

[VSCode](https://code.visualstudio.com/) + [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Compile and Minify for Production

```sh
npm run build
```

### Init database

Note: some command will affect the configuration in `wrangler.jsonc`.

```bash
# generate remote cloudflare d1 database
wrangler d1 create my-bookmarks-db
# create local sqlite database file
wrangler d1 execute my-bookmarks-db --local --command "SELECT 1;"
# generate/update better-auth schema
npx @better-auth/cli@latest generate --output ./server/db/auth-schema.ts -y
# generate drizzle migration script under /drizzle according to /server/db/schema.ts
npx drizzle-kit generate
# migrate to local database
wrangler d1 migrations apply --local my-bookmarks-db
```

### Test better-auth backend with curl

Test sign up (name is mandatory):
```bash
curl -X POST http://localhost:5173/api/auth/sign-up/email -H "Content-Type: application/json" -d '{"email":"test@example.com","password":"12345678","name":"Tester"}'
```

Test sign in:
```bash
curl -X POST http://localhost:5173/api/auth/sign-in/email -H "Content-Type: application/json" -d '{"email":"test@example.com","password":"12345678"}'
```

### Environment variables
* ALLOWED_ORIGINS: e.g. "http://example.com,https://app.example.com", default is "*"
* DISABLE_SIGN_UP: when set, disable sign up