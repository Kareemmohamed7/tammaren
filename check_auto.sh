#!/usr/bin/env bash
set -u
export PATH="$PATH:$HOME/.dotnet"
export DOTNET_CLI_TELEMETRY_OPTOUT=1
cd /downloads/smartgym/frontend
node build.mjs 2>&1 | tail -2
cd /downloads/smartgym/backend/Tammaren.Api
dotnet build -v q --nologo 2>&1 | tail -3
echo "--- with API running:"
nohup dotnet run --environment Development --no-build --urls http://localhost:5080 > /tmp/api3.log 2>&1 &
sleep 18
curl -s -m 5 http://localhost:5080/api/health; echo
cd /downloads/smartgym/frontend && node autocheck.mjs 2>&1 | tail -20
pkill -f "Tammaren.Api" 2>/dev/null
sleep 2
echo "--- with API stopped:"
node autocheck.mjs 2>&1 | tail -20
