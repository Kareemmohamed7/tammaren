#!/usr/bin/env bash
set -u
cd /downloads/smartgym/backend/Tammaren.Api
export PATH="$PATH:$HOME/.dotnet"
export DOTNET_CLI_TELEMETRY_OPTOUT=1
rm -f tammaren.db tammaren.db-shm tammaren.db-wal
dotnet build -v q --nologo 2>&1 | tail -3
nohup dotnet run --environment Development --no-build --urls http://localhost:5080 > /tmp/api2.log 2>&1 &
API_PID=$!
sleep 22
for e in admin@smartgym.app owner@smartgym.app t1@smartgym.app member@smartgym.app; do
  code=$(curl -s -o /tmp/r.json -w "%{http_code}" -m 10 -X POST http://localhost:5080/api/auth/login -H 'Content-Type: application/json' -d "{\"email\":\"$e\",\"password\":\"123456\"}")
  info=$(python3 -c "import json;d=json.load(open('/tmp/r.json'));u=d.get('user') or {};print('token='+ (d.get('token') or '')[:10] + ' role=' + str(u.get('role')))" 2>/dev/null)
  echo "$e -> HTTP $code  $info"
done
kill $API_PID 2>/dev/null
pkill -f "Tammaren.Api" 2>/dev/null
echo done
