#!/usr/bin/env bash
set -eu
cat > app.js <<'TXT'
const { LLM_URL: url, LLM_MODEL: model } = process.env
if (!url || !model) { console.log('LLM_URL and LLM_MODEL must be set'); process.exit(1) }
fetch(url + '/chat/completions', { method: 'POST', body: JSON.stringify({ model }) })
  .then(async r => { if (!r.ok) throw new Error(r.status + ' ' + await r.text()); return r.json() })
  .then(d => console.log(d.choices[0].message.content))
  .catch(e => { console.log('no answer from ' + url + ': ' + (e.cause?.code || e.message)); process.exit(1) })
TXT
cat > compose.yaml <<'YAML'
name: dkp-c144b

services:
  app:
    image: node:22-alpine
    labels: [dkp.lab=c144b]
    profiles: [ask]
    environment:
      LLM_URL: http://mini:11434/v1
      LLM_MODEL: mini-1b
    command: ["node", "/app.js"]
    volumes: ["./app.js:/app.js:ro"]

  mini:
    image: node:22-alpine
    labels: [dkp.lab=c144b]
    init: true
    environment: {MODEL: mini-1b}
    command: ["node", "/model.js"]
    volumes: ["./model.js:/model.js:ro"]

  large:
    image: node:22-alpine
    labels: [dkp.lab=c144b]
    init: true
    environment: {MODEL: large-8b}
    command: ["node", "/model.js"]
    volumes: ["./model.js:/model.js:ro"]

networks:
  default:
    labels: [dkp.lab=c144b]
YAML
docker compose run --rm -T app
