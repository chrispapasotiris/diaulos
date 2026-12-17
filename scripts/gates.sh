#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
MAN=rust/diaulos-core/Cargo.toml

echo "== fmt =="
cargo fmt --manifest-path "$MAN" --all
echo "== fmt check =="
cargo fmt --manifest-path "$MAN" --all -- --check
echo "== clippy =="
cargo clippy --manifest-path "$MAN" --all-targets -- -D warnings
echo "== cargo test =="
cargo test --manifest-path "$MAN"
echo "== lint =="
node scripts/lint.mjs
echo "== node tests =="
node --test tests/*.mjs
echo "== build ui =="
node scripts/build-ui.mjs
echo "== ui smoke =="
node scripts/ui-smoke.mjs
echo "== build =="
cargo build --manifest-path "$MAN"
echo "== smoke =="
cargo run --quiet --manifest-path "$MAN" --bin smoke
echo "== πυλες ενταξει =="
