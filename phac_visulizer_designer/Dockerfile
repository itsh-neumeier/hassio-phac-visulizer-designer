ARG BUILD_FROM
FROM node:22-alpine AS frontend-builder

WORKDIR /build/frontend

COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build

ARG BUILD_FROM
FROM $BUILD_FROM

SHELL ["/bin/ash", "-o", "pipefail", "-c"]

RUN apk add --no-cache python3 py3-pip

COPY phac_visulizer_designer/requirements.txt /tmp/requirements.txt
RUN pip3 install --no-cache-dir --break-system-packages -r /tmp/requirements.txt

COPY --from=frontend-builder /build/phac_visulizer_designer/web /opt/phac-designer/web
COPY phac_visulizer_designer/app /opt/phac-designer/app
COPY phac_visulizer_designer/run.sh /run.sh

RUN chmod a+x /run.sh

CMD [ "/run.sh" ]
