#!/usr/bin/env sh
# husky v9 looks for `.git` relative to the current working directory, and
# pnpm runs `prepare` from this package dir (solidstart/), which sits one
# level below the git root. Hop to the repo root, then point husky at this
# package's `.husky` so core.hooksPath resolves to solidstart/.husky/_.
cd "$(git rev-parse --show-toplevel)" &&
  PATH="$PWD/solidstart/node_modules/.bin:$PATH" husky solidstart/.husky
