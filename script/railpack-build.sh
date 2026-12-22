#!/bin/sh
set -eu

pnpm build

if [ "${SANITY_DEPLOY_ENABLED:-false}" = "true" ]; then
  pnpm sanity:deploy
else
  echo 'Skipping Studio registration'
fi
