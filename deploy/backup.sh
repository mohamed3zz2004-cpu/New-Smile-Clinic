#!/usr/bin/env bash
set -euo pipefail
umask 077
cd /var/backups/new-smile
name="newsmile-$(date -u +%F).dump"
runuser -u postgres -- pg_dump -Fc -d newsmile > "$name.tmp"
pg_restore --list "$name.tmp" >/dev/null
mv "$name.tmp" "$name"
find . -maxdepth 1 -type f -name 'newsmile-????-??-??.dump' -mtime +6 -delete
