# Develop the ColombiaTransit fork

| Repository | Toolchain |
| --- | --- |
| [datatools-ui](https://github.com/ColombiaTransit/datatools-ui) | Node 22 in the container build, Yarn, Vite, React 19, Bootstrap 5, React Leaflet 5 and React DnD 16 |
| [datatools-server](https://github.com/ColombiaTransit/datatools-server) | JDK 21, Maven, Java 11 source and bytecode targets |

Work from `dev` in both repositories. Use the
[deployment guide](deployment.md) for a shared environment with Keycloak,
Datatools and both databases.

## Server

Run `mvn test` with JDK 21 and the services and configuration needed by the
tests. The Java CI workflow starts MongoDB 8.0. Maven compiles application
and test code with Java 11 syntax and generates Java 11 bytecode.

For an IDE run, import the server POM as a Maven project. Start
`com.conveyal.datatools.manager.DataManager` with the paths to your private
`env.yml` and `server.yml` as its two arguments. The default development API
port is `4000`.

## UI

Start Vite from the UI repository. It listens on `http://localhost:9966`
and proxies API requests to the local Datatools server on port `4000`.

```bash
yarn start
```

To use a custom UI configuration, set `YAML_CONFIG` to the file before
starting Vite. Run `yarn test` for lint, message lint, Flow and client tests,
and `yarn build` for the production bundle. The container uses Node to build
the UI, then serves the bundle with NGINX.

The inherited Auth0 end-to-end suite requires its own test configuration.
See [the E2E Compose file](https://github.com/ColombiaTransit/datatools-ui/blob/dev/__tests__/e2e/docker-compose.yml).
For a Keycloak test deployment, exercise sign-in, sign-out, a direct editor
link, and saving and reopening a trip pattern. See the
[migration guide](migration.md#verify-the-ui-after-an-upgrade).

## Builds and CI

Use the [UI Actions history](https://github.com/ColombiaTransit/datatools-ui/actions)
and [server Actions history](https://github.com/ColombiaTransit/datatools-server/actions)
to find the workflows that publish the `dev` container images to GHCR.
Use the UI and API revision links to identify the deployed commits. The fork
publishes container images through its own workflows. Upstream semantic
release and server artifact uploads are scoped to the upstream repositories.

## Documentation

The Markdown source is in `docs/`. Update `mkdocs.yml` when adding a page to
the navigation. From the UI repository, install the documentation
dependencies and run a preview or a strict build.

```bash
python -m pip install -r docs/requirements.txt
python -m mkdocs serve
python -m mkdocs build --strict
```

The **Documentation** workflow checks changes in pull requests and publishes
changes from `dev` to GitHub Pages. Repository administrators set the
publishing source to **GitHub Actions** in **Settings → Pages**.
