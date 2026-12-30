#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir -p desk/t queue
(cd desk/t && echo A > card-1.txt && echo B > card-2.txt && tar -cf ../cards.tar card-1.txt card-2.txt)
rm -r desk/t
printf 'FROM alpine:3.20\nCOPY cards.tar /keep/\nADD cards.tar /open/\n' > desk/Dockerfile
docker build -q -t dkp-c42a:desk desk
cat > queue/Dockerfile <<'DOCKER'
FROM alpine:3.20
VOLUME /tally
RUN mkdir -p /tally && echo 1 > /tally/count
CMD ["sh", "-c", "echo $(( $(cat /tally/count) + 1 )) > /tally/count; cat /tally/count"]
DOCKER
docker build -q -t dkp-c42a:queue queue
} >&2
khoi doc
chay 'cat desk/Dockerfile'
chay 'docker run --rm dkp-c42a:desk ls /keep /open'
khoi doan
chay 'docker run --name dkp-c42a-one dkp-c42a:queue'
chay 'docker run --name dkp-c42a-two dkp-c42a:queue'
chay "docker container inspect dkp-c42a-one --format '{{range .Mounts}}{{.Type}} {{.Destination}} {{.Name}}{{end}}'"
chay "docker container inspect dkp-c42a-two --format '{{range .Mounts}}{{.Type}} {{.Destination}} {{.Name}}{{end}}'"
im 'docker rm -v dkp-c42a-one dkp-c42a-two'
im 'docker image rm dkp-c42a:desk dkp-c42a:queue'
im 'bash setup.sh'
khoi truoc
chay "docker history dkp-c42a:old --format '{{.Size}}  {{.CreatedBy}}'"
im 'bash cleanup.sh --yes'
hoc
