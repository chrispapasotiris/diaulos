#!/usr/bin/env bash
# Τοπολογία τριών κόμβων σε network namespaces. Θέλει root και ΔΕΝ τρέχει στις πύλες.
# Χρήση: sudo bash scripts/netns-testbed.sh up   |   sudo bash scripts/netns-testbed.sh down
set -euo pipefail
cd "$(dirname "$0")/.."
BIN=target/debug/node
MODE="${1:-up}"

if [ "$MODE" = "down" ]; then
  for n in d1 d2 d3; do ip netns del "$n" 2>/dev/null || true; done
  for l in v1 v2 v3 v4; do ip link del "$l" 2>/dev/null || true; done
  echo "testbed: κατέβηκε"
  exit 0
fi

cargo build --manifest-path rust/diaulos-core/Cargo.toml --bin node
for n in d1 d2 d3; do ip netns add "$n"; ip netns exec "$n" ip link set lo up; done
ip link add v1 type veth peer name v2
ip link add v3 type veth peer name v4
ip link set v1 netns d1; ip link set v2 netns d2
ip link set v3 netns d2; ip link set v4 netns d3
ip netns exec d1 ip addr add 10.10.1.1/24 dev v1; ip netns exec d1 ip link set v1 up
ip netns exec d2 ip addr add 10.10.1.2/24 dev v2; ip netns exec d2 ip link set v2 up
ip netns exec d2 ip addr add 10.10.2.2/24 dev v3; ip netns exec d2 ip link set v3 up
ip netns exec d3 ip addr add 10.10.2.3/24 dev v4; ip netns exec d3 ip link set v4 up

ip netns exec d1 "$PWD/$BIN" --bind 10.10.1.1:45100 --peer 10.10.1.2:45100 &
ip netns exec d2 "$PWD/$BIN" --bind 10.10.1.2:45100 --peer 10.10.2.3:45100 &
ip netns exec d3 "$PWD/$BIN" --bind 10.10.2.3:45100 &
echo "testbed: τρεις κόμβοι πάνω. Τερματισμός με: sudo bash scripts/netns-testbed.sh down"
wait
