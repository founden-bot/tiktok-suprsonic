# Download public TikTok videos without watermark (MP4/MP3) and captions from any cloud server
FROM node:22-alpine

WORKDIR /app
COPY package.json index.js index.d.ts LICENSE README.md ./
COPY bin ./bin
RUN chmod +x /app/bin/cli.js \
    && ln -s /app/bin/cli.js /usr/local/bin/tiktok-suprsonic \
    && mkdir -p /videos && chown node:node /videos

USER node
WORKDIR /videos
ENTRYPOINT ["tiktok-suprsonic"]
CMD ["--help"]
