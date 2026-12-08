# Changelog

## 2026-12-07

- Added a per-minute login rate limit of five requests, in addition to the API-wide throttle.
- Wired `JWT_ACCESS_TTL` to both access-token expiry and access-cookie lifetime, with explicit supported-duration validation.
- Clear frontend authentication state when an API request cannot refresh its session.
- Added a browser regression test for refresh failure and a unit assertion for access-token expiry configuration.
- Verified the development PostgreSQL migration state; no migration or seed was run for these changes.
