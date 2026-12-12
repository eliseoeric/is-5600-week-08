# Lab 08: Fullstack Prints Integration Testing

## Run the tests

From the repository root, run:

```sh
npm install
npm test
```

For watch mode:

```sh
npm run test:watch
```

For resource-leak diagnostics:

```sh
npm test -- --detectOpenHandles
```

The first run downloads MongoDB 7.0.14, so internet access is required. The Jest MongoDB preset starts and stops a temporary local MongoDB process; you do not need to start the regular application server or connect to Atlas. Tests use the `lab08-tests` database on that temporary process. The preset replaces MONGODB_URI for the test run, and fixtures check the database name before loading data.

## Required tasks

- `tests/app.test.js`: Supertest checks `/`, `/products`, and `/orders`, plus product details, pagination, order creation, and missing routes.
- `tests/products.test.js`: mocked list, get, and destroy tests, including query arguments, missing results, and propagated errors.
- `tests/db.mock.js`: chainable Mongoose query/model doubles. Product tests replace `db.js` without connecting to MongoDB.
- `tests/orders.test.js`: real database list, create, get, and edit tests. Changes are verified by reloading the order. Product population, filtering, pagination, and invalid schema values are also checked.
- `tests/test-utils/productTestHelper.js`: deterministic product fixtures, seeded orders, and cleanup of the correct collections. Both starter helper paths resolve to this implementation.

Order fixtures use actual product IDs created during setup rather than the nonexistent hard-coded IDs in the sample JSON. All Jest hooks and assertions use Jest globals; there are no imports from `node:test`.

## Small starter repairs

The app exports Express without opening a port when imported; direct `npm start` still starts the server after connecting to MongoDB. Tests disconnect Mongoose and the preset stops MongoDB, so `--forceExit` is unnecessary. Existing not-found and error middleware is registered. The devcontainer no longer installs obsolete MongoDB CLI packages; tests use the preset's MongoDB binary.

These changes focus on the lab's testing requirements. Product write-route handlers remain the instructor's starter stubs and are not claimed as tested CRUD integration endpoints.

## Submission

Commit these files to your Lab 08 fork, create your pull request, and submit its URL as the Canvas text entry. Include your name in the pull request description.
