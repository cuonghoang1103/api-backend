FROM node:22-alpine
LABEL dkp.lab=c24b
WORKDIR /app
COPY server.js audit.js ./
ENTRYPOINT ["node"]
CMD ["server.js"]
