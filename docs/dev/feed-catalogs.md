# Synchronize feed catalogs

Datatools can import static GTFS feed sources from Transitland and Mobility
Database. Edit the [active server configuration](deployment.md#server-configuration-volume)
and set catalog credentials in the Datatools server's environment. With the
supplied Compose file, set the variables in Portainer or in `docker/.env`
and redeploy the server container.

Set your project's geographic bounds before syncing to limit the catalog
query. Check the resulting feed sources in the project after the sync.

## Transitland

Enable the extension in the existing `extensions` section of `server.yml`.

```yaml
extensions:
  transitland:
    enabled: true
    api: https://transit.land/api/v2/rest/feeds
```

Set `TRANSITLAND_API_KEY` to your Transitland API key. Existing installations
using the previously shipped v1 endpoint migrate to the v2 endpoint
automatically. Open the project as an editor and choose
**Actions → Sync from transit.land**.

## Mobility Database

Sign in to [Mobility Database](https://mobilitydatabase.org/) and copy the
refresh token from **Account Details**. Set `MOBILITY_DATABASE_REFRESH_TOKEN`.
The server exchanges it for an access token at sync time. See the
[API setup guide](https://github.com/MobilityData/mobility-feed-api/blob/main/README.md#registering-for-an-account).

Add this entry under the existing `extensions` section of `server.yml`.

```yaml
extensions:
  mobilitydatabase:
    enabled: true
```

Redeploy, then look for `Registering Mobility Database Resource` in the
server log. Open the project as an editor and choose
**Actions → Sync from Mobility Database**. The importer queries active static
feeds that intersect the project bounds. Without bounds, it queries the full
active static catalog.

When the catalog provides a matching cross-reference, Datatools can link a
source that was previously synced from the other catalog. Repeat syncs
preserve manually overridden source URLs.

## Legacy TransitFeeds

For stacks moving off TransitFeeds, set `extensions.transitfeeds.enabled` to
`false` in the active `server.yml`. Check the active file when upgrading an
existing volume. The stack initializer preserves settings already present.
