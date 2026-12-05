FROM node:22 AS build
WORKDIR /datatools-build

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

COPY . ./
COPY configurations/default /datatools-config/
RUN cp -u -p /datatools-config/env.yml.tmp /datatools-config/env.yml

ARG COMMIT_SHA=unknown
RUN YAML_CONFIG=/datatools-config/env.yml yarn build \
    && printf '%s\n' "$COMMIT_SHA" > /datatools-build/ui-build

FROM nginx:stable-alpine
COPY docker/ui/nginx.conf /etc/nginx/conf.d/default.conf
COPY --chmod=755 docker/ui/log-build.sh /docker-entrypoint.d/40-log-build.sh
COPY docker/server/env.yml docker/server/server.yml /datatools-build/docker/server/
COPY --from=build /datatools-build/ui-build /etc/datatools-ui-build
COPY --from=build /datatools-build/dist/ /usr/share/nginx/html/

EXPOSE 9966
