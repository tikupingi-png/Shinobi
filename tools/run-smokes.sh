#!/bin/bash
# Run every smoke test against the built index.html and print one line per test. Usage: bash tools/run-smokes.sh [pattern]
cd "$(dirname "$0")/.."; pass=0; failn=0
for f in tools/smoke*.js; do [[ -n "$1" && "$f" != *$1* ]] && continue
  out=$(timeout 600 node -r ./tools/smoke-shim.js "$f" 2>&1); code=$?
  if [ $code -eq 0 ] && ! echo "$out" | grep -q "FAIL"; then pass=$((pass+1)); echo "PASS $f"; else failn=$((failn+1)); echo "FAIL $f :: $(echo "$out" | grep -m1 -E 'FAIL|Error' | cut -c1-220)"; fi
done; echo "passed $pass, failed $failn"
