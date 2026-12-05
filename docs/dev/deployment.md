# Deploy the ColombiaTransit stack

Datatools combines the GTFS editor and manager with a Java API. The
ColombiaTransit Compose stack runs the UI and API behind an existing Traefik
instance and uses an external Keycloak realm for sign-in.

| Component | Stack default |
| --- | --- |
| UI | `ghcr.io/colombiatransit/datatools-ui:dev` on NGINX |
| API | `ghcr.io/colombiatransit/datatools-server:dev` on JDK 21 |
| Application data | MongoDB 8.0 in `dt-mongo` |
| GTFS data | PostgreSQL 17 in `dt-postgres` |
| Server configuration | `dt-server-config`, mounted at `/config` |
| Database network | Internal `database` network without published database ports |

## Install or update

Use [`docker/docker-compose.yml`](https://github.com/ColombiaTransit/datatools-ui/blob/dev/docker/docker-compose.yml)
in a Portainer stack or from the repository's `docker/` directory on a Docker
host. Configure the [Traefik routes](#serve-datatools-through-an-existing-traefik-instance)
and [Keycloak settings](#openid-connect-sign-in) first. Then deploy or, from the
shell, run:

```bash
cd docker
docker compose pull
docker compose up -d
```

For Portainer updates, update the stack definition from Git or paste the revised
Compose file. Preserve the stack name and its volumes, and select **Re-pull image
and redeploy**. Keep the UI and server images in step when deploying features
that span both. Set `DATATOOLS_UI_IMAGE` and `DATATOOLS_SERVER_IMAGE` to a
specific tag or digest when you need a reproducible deployment or image rollback.
Use the UI and server [workflow histories](development.md#builds-and-ci) to locate
the published image references.

Before updating an existing stack, check the MongoDB and PostgreSQL versions
and take backups. Use the [migration guide](migration.md) for database major
version changes.

## Serve Datatools through an existing Traefik instance

The main Compose file registers the UI and API with Traefik's Docker provider.
The separate Traefik file-provider configuration defines HTTPS routing.
It sends `/api` and its subpaths to the server and other paths to the UI on the
same hostname.

1. Make sure Traefik has the Docker and file providers enabled and is connected
   to the existing external Docker network `traefik_default`.
2. Add the routing example below as `datatools.yml` in the Traefik file provider's dynamic
   configuration directory. Replace `datatools.example.org` in both rules,
   adjust `websecure` if your HTTPS entry point has a different name, and
   provide a certificate for the hostname through your Traefik TLS setup.
   If you use a named certificate resolver, set `tls.certResolver` on both routers.
3. Set `application.public_url` in `docker/server/server.yml` to the same HTTPS
   origin. Configure authentication before routing public traffic to Datatools.
   For Keycloak, see the [OIDC setup](#openid-connect-sign-in). Apply the change to the
   [active configuration volume](#server-configuration-volume).

Only the UI and API join the shared Traefik network, and neither publishes a
host port. The Docker provider can also generate routers from its `defaultRule`
for containers with service registration labels. Review that rule and the
entry points in your Traefik configuration.

```yaml
http:
  routers:
    datatools-api:
      rule: "Host(`datatools.example.org`) && (Path(`/api`) || PathPrefix(`/api/`))"
      entryPoints: [websecure]
      service: datatools-api@docker
      tls: {}
    datatools-ui:
      rule: "Host(`datatools.example.org`)"
      entryPoints: [websecure]
      service: datatools-ui@docker
      tls: {}
```

Forward the API path with its `/api` prefix. Only the UI and API join
`traefik_default`. Keycloak, map tiles, and GraphHopper can run separately.

## Server configuration volume

Compose stores the server configuration in the named volume `dt-server-config`.
On startup, `datatools-config` copies missing files from `/datatools-build/docker/server/`
inside the UI image. Datatools reads the volume at `/config`. Existing
`env.yml` and `server.yml` files in the volume are preserved. Custom UI
images built with this project's Dockerfile include these templates as well.

Start with copies of the active files for existing deployments and keep a backup.
After editing the files under `docker/server/`, copy the changed file into the
volume. Run only the copy command for the file you changed. From `docker/`, on the Docker
host or using its Docker context with the same Compose project name as
the Portainer stack, run:

```bash
docker compose run --rm --no-deps -T --entrypoint /bin/sh datatools-config -ec \
  'umask 077; cat > /config/env.yml.new && mv /config/env.yml.new /config/env.yml' < server/env.yml
docker compose run --rm --no-deps -T --entrypoint /bin/sh datatools-config -ec \
  'umask 077; cat > /config/server.yml.new && mv /config/server.yml.new /config/server.yml' < server/server.yml
docker compose restart datatools-server
```

## OpenID Connect sign-in

Follow the [Keycloak server setup guide](https://github.com/ColombiaTransit/datatools-server/blob/dev/docs/keycloak-setup.md)
for the external identity provider. Set `application.public_url` in the active
server configuration volume to the HTTPS origin shared by the UI and API.

Set these variables in Portainer's stack environment or in `docker/.env` when
running Compose from the shell.

| Variable | Value |
| --- | --- |
| `OIDC_ISSUER` | The exact issuer URL from the Keycloak realm's discovery document. Required. |
| `OIDC_CLIENT_SECRET` | The confidential client's secret. Required. Supply it through the deployment environment and keep it out of Git. |
| `OIDC_CLIENT_ID` | The Keycloak client ID. Defaults to `datatools`. |
| `OIDC_ADMIN_SUBJECT` | Leave empty for the initial deployment. Set it after the first sign-in using the steps below. |

The Compose file passes these variables to the Datatools server. The UI selects
OIDC when `/api/manager/public/appinfo` returns `"authMode": "oidc"`.

### Verify the first sign-in and grant administrator access

1. Deploy the stack and open `/api/manager/public/appinfo` on the public
   hostname. Confirm that it returns `"authMode": "oidc"` and that
   `config.application.public_url` matches the public HTTPS origin. If the URL
   is still the default, update `server.yml` in the existing configuration
   volume using the instructions above.
2. Sign in through the UI with the intended administrator's Keycloak account.
   The dashboard shows **Standard user** until an administrator subject is
   configured. In the same browser session, open `/api/auth/oidc/session` and
   copy `user.subject`.
3. Set `OIDC_ADMIN_SUBJECT` to that value in Portainer and update or redeploy
   the existing stack so the server container receives the changed environment.
   A restart of the existing container keeps its old environment. If you use
   Compose from the shell, run `docker compose up -d datatools-server`.
4. Refresh the dashboard. It should show **Application admin** and the **Admin**
   button. The session endpoint should now return
   `"applicationAdmin": true` under `permissions`.

In OIDC mode, the browser uses the Datatools session cookie for API requests.
The sign-out button ends that session. The identity provider can still have an
active single sign-on session. See [Managing users](../user/managing-users.md)
for assigning project and feed access.

## Editor maps and routing

### Background maps

Set `MAP_BASE_LAYERS` in the UI's `env.yml` to configure the background map
choices. Each entry has a unique `id` and `name`, a standard 256-pixel XYZ
raster tile `url`, and an `attribution` shown on the map. The first entry is
the default and is also used on other Datatools maps that show a single
background. The default configuration template includes Positron and OSM Bright
from the ColombiaTransit tile server.

With no configured layers, the editor uses its built-in Mapbox choices, or the
existing single tile URL override in `MAP_BASE_URL` if set. Rebuild the UI after
editing its build-time `env.yml`.

### Private GraphHopper for the editor

Use matching UI and server builds that include the GraphHopper proxy. Deploy
the Datatools API and UI on the same origin, with `/api` routed to the server.
In the UI's `env.yml`, set `GRAPH_HOPPER_USE_PROXY: true` and rebuild the UI.

On the server, set `GRAPHHOPPER_URL` to the base URL or `/route` URL of the
private instance, using the same value provisioned for ColombiaTransit GTFS
jobs. Set `CF_ACCESS_CLIENT_ID` and `CF_ACCESS_CLIENT_SECRET` on the server if the
origin uses Cloudflare Access. Set `GRAPHHOPPER_USER_AGENT` on the server if
the origin requires a specific User-Agent. Put these settings in the active private server `env.yml` or explicitly pass
those variables into the `datatools-server` container under `environment` in
Compose. Portainer stack variables reach the container when Compose passes
them through.

The server uses the `bus` profile for street routing and applies the editor's
existing feed permissions. Keep authentication enabled on exposed
deployments. Rail routing still uses the existing rail configuration.

## Application logo

The UI image serves the bundled logo and favicon at
`/branding/datatools-logo.png`. Fresh stacks use it for the sidebar and welcome
page. If your existing server configuration volume still points to the old logo,
set `application.logo`, `application.logo_large` and
`application.shortcut_icon_url` in `server.yml` to
`/branding/datatools-logo.png`. Apply the file using the volume instructions
above and restart Datatools Server. Pull and redeploy the updated UI image to
serve the new asset.

## Modules and publishing feeds

The active `server.yml` controls modules such as `editor`, `gtfsapi`,
`gtfsplus`, and `deployment`. For catalog imports, see
[Feed catalogs](feed-catalogs.md). For optional deployment to an existing
OpenTripPlanner environment, see [Deploying feeds to OTP](../user/deploying-feeds.md).
The Compose stack supplies the editor, API and databases. OTP and the
external services for its deployment are provisioned separately.
