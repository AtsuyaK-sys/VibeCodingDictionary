#!/bin/bash
export TEMP='B:\Myapp\_review\tmp' TMP='B:\Myapp\_review\tmp'; exec node "$(cd "$(dirname "$0")" && pwd -W)/nx-shot.js" "$@"
