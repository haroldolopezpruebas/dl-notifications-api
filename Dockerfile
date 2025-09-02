ARG BASE_VERSION=22.04
ARG NODE_VERSION=22.15.0

ARG buildDir=build
ARG PROD_NODE_MODULES_PATH=/tmp/prod_node_modules
ARG wwwDir=/data/www
ARG cpd
ARG BUILD_URL
ARG LOOPER_ID

# Sonar Properties
ARG scannerVersion=0.0.23
ARG projectKey="dl-notifications-api"
ARG sonarSourceDir=src/**
ARG sonarEnable=true

#base layer
FROM hub.docker.prod.walmart.com/library/ubuntu:${BASE_VERSION} AS base
ARG cpd
ARG BUILD_URL
ARG LOOPERID
RUN echo "The value of cpd is: $cpd"
RUN echo "The value of BUILD_URL is: $BUILD_URL"
RUN echo "The value of LOOPER_ID is: $LOOPER_ID"
RUN rm -fv /etc/apt/sources.list /etc/apt/sources.list.d/*
COPY sources.list /etc/apt/sources.list
COPY apt.conf /etc/apt/apt.conf
RUN apt-get -y update && apt-get -y upgrade
RUN apt-get -y install curl xz-utils apt-utils

RUN groupadd --gid 1000 node \
  && useradd --uid 1000 --gid node --shell /bin/bash --create-home node

ARG NODE_VERSION
RUN curl -fsSLO --compressed "https://repository.walmart.com/content/repositories/nodejs/v"${NODE_VERSION}"/node-v"${NODE_VERSION}"-linux-x64.tar.xz" \
  && curl -fsSLO --compressed "https://repository.walmart.com/content/repositories/nodejs/v"${NODE_VERSION}"/SHASUMS256.txt" \
  && grep "node-v"${NODE_VERSION}"-linux-x64.tar.xz\$" SHASUMS256.txt | sha256sum -c - \
  && tar -xJf "node-v"${NODE_VERSION}"-linux-x64.tar.xz" -C /usr/local --strip-components=1 --no-same-owner \
  && rm "node-v"${NODE_VERSION}"-linux-x64.tar.xz" SHASUMS256.txt \
  && ln -s /usr/local/bin1/node /usr/local/bin/nodejs

WORKDIR /root/app


#dependencies
ENV NODEJS_ORG_MIRROR=https://repository.walmart.com/content/repositories/nodejs

FROM base as dependencies
ARG PROD_NODE_MODULES_PATH
# Conditionally copy the .npmrc if it exists. For this to work, we
# need to have one file that absolutely exists and also some optional
# files (which need a glob). See https://stackoverflow.com/a/46801962/4972
COPY package.json .npmrc* ./
RUN [ -f .npmrc ] || echo 'registry=https://npme.walmart.com/' >> ./.npmrc
COPY package-lock.json .
# download prod deps and cache them
RUN npm set progress false \
    && npm config set depth 0 \
    && npm config set strict-ssl false
RUN npm install --omit=dev --loglevel verbose
RUN cp -R node_modules "${PROD_NODE_MODULES_PATH}"
# download dev dependencies
RUN npm install

FROM dependencies as build
#Splitting copy of source to ensure caching of npm_modules
COPY . .
# download dev dependencies and perform build
RUN npm run build

# run tests
FROM build AS test
ARG cpd
ARG BUILD_URL
ARG LOOPERID
RUN echo "The value of cpd is: $cpd"
RUN echo "The value of BUILD_URL is: $BUILD_URL"
RUN echo "The value of LOOPER_ID is: $LOOPER_ID"
RUN npm run test -- --CONCORDID="${cpd}" --BUILDURL="${BUILD_URL}" --LOOPERID="${LOOPERID}"

# Run sonar check
FROM docker.prod.walmart.com/strati/docker-sonarqube-scanner:${scannerVersion} as sonar
ARG projectKey
ARG sonarOpts
ARG sonarBranchNameArg
WORKDIR /root/app
COPY --from=test /root/app/ ./
RUN echo '===== BEGIN SONAR PHASE ====='
RUN echo "SonarOpts for branch analysis: ${sonarOpts}"
RUN case "$sonarOpts" in *pullrequest*) sonar-scanner -Dsonar.projectKey=${projectKey} ${sonarOpts} ;; *) sonar-scanner -Dsonar.projectKey=${projectKey} ${sonarOpts} ${sonarBranchNameArg} ;; esac

FROM docker.prod.walmart.com/wce/ca-roots:latest as roots

# create release container
FROM base AS release

LABEL io.strati.maintainer="Strati" \
    io.strati.wce_base_kba="v1.0.0" \
    io.strati.base_image="node"

ARG buildDir=target
ARG PROD_NODE_MODULES_PATH
WORKDIR /opt/app

# copy known ca certs and wm root cert
COPY --from=roots /usr/local/share/ca-certificates /usr/local/share/ca-certificates
COPY --from=roots /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/ca-certificates.crt
RUN rm -f /etc/ssl/cert.pem && ln -s /etc/ssl/certs/ca-certificates.crt /etc/ssl/cert.pem

# set node override adding custom certs
ENV NODE_EXTRA_CA_CERTS=/etc/ssl/cert.pem

# copy transpiled sources
COPY --from=build /root/app/${buildDir} ./

# copy production node_modules
COPY --from=dependencies "${PROD_NODE_MODULES_PATH}" ./node_modules

# expose port and define CMD
EXPOSE 8080

RUN rm -rf /usr/local/lib/node_modules/npm

#Non Root User Configuration
RUN addgroup --system --force-badname --gid 10001 appGrp \
    && adduser --system --disabled-password --u 10000 --shell /sbin/nologin --home /app --gid 10001 app \
    && chown -R 10000:10001 /opt/app

USER 10000

CMD node dist/index