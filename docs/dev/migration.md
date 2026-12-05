# Upgrade and migrate Datatools

## Move an existing stack to the ColombiaTransit images

1. Record the deployed UI and server image tags and back up the active
   `server.yml`, `env.yml`, MongoDB and PostgreSQL data.
2. Check the versions in the existing stack.

   ```bash
   docker compose exec mongo mongod --version
   docker compose exec postgres postgres --version
   ```

3. If either database needs a major version upgrade, migrate it before
   reusing its volume with the current Compose images. Follow the
   [MongoDB 8.0 upgrade instructions](https://www.mongodb.com/docs/manual/release-notes/8.0-upgrade-standalone/)
   and the [PostgreSQL upgrade documentation](https://www.postgresql.org/docs/17/upgrading.html).
4. Update the Compose definition while preserving the original stack name
   and its named volumes. Merge new settings into your active `server.yml`
   because the configuration initializer seeds missing files only. See
   [Server configuration volume](deployment.md#server-configuration-volume).
5. Configure Keycloak as described in [Deployment](deployment.md#openid-connect-sign-in).
   User identities and access are set up in Keycloak and Datatools. Assign
   Datatools grants after users first sign in.

## Verify the UI after an upgrade

The current UI uses React 19, Bootstrap 5, React Leaflet 5 and React DnD 16.
Verify startup and sign-in, then open a known GTFS feed and run through the
editor tasks you rely on.

- Open an existing route and trip pattern. Check the background map, route
  shape and numbered stops.
- Reorder stops and save. Reload the page and verify the stop order persists.
- Change a street-routed shape and reopen the saved pattern. If your feed has
  flex locations, draw or edit a polygon and check it after reload.

## Historical React 18 editor baseline

The pre-React-19 editor baseline is [`a496c5a`](https://github.com/ColombiaTransit/datatools-ui/commit/a496c5a56a5a9e069d79f42d19a7d825cafeb591) from [PR #16](https://github.com/ColombiaTransit/datatools-ui/pull/16).
The commit-specific image is `ghcr.io/colombiatransit/datatools-ui:sha-a496c5a56a5a9e069d79f42d19a7d825cafeb591`.

Verified on the test deployment on 28 November 2026:

- Keycloak sign-in and navigation to the Cartagena project and the TransCaribe feed.
- Opening version 2, the map editor, route A111 and its trip pattern with the shape and numbered stops.
- Adding La Castellana as stop 3 on `21 - test route`, saving, reloading and confirming the stop sequence and map marker.

Use the same checks when reviewing map editor changes. The baseline session did not verify saving a moved shape vertex or drawing and editing a flex-location polygon.
