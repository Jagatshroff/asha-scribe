B=http://localhost:3100; A=$B/api/v1; J='content-type: application/json'
login(){ curl -s $A/auth/login -H "$J" -H "x-forwarded-for: 10.$RANDOM.1.1" -d "{\"email\":\"$1@demo.asha-scribe.test\",\"password\":\"$2\"}" | node -pe 'JSON.parse(require("fs").readFileSync(0)).token||""'; }
W1=$(login asha1 demo-worker-pass); W3=$(login asha3 demo-worker-pass); SUP=$(login supervisor demo-supervisor-pass); ADM=$(login admin demo-admin-pass)
code(){ curl -s -o /dev/null -w "%{http_code}" "$@"; }
echo "P01 follow-ups bad status (expect 400):        $(code "$A/follow-ups?status=foo" -H "authorization: Bearer $W1")"
echo "P02 visits huge q (expect 400/200, not 500):   $(code "$A/visits?q=$(head -c 5000 /dev/zero | tr '\0' a)" -H "authorization: Bearer $W1")"
echo "P03 visit bad uuid (expect 404):              $(code "$A/visits/not-a-uuid" -H "authorization: Bearer $W1")"
echo "P04 supervisor -> worker API (expect 403):    $(code "$A/visits" -H "authorization: Bearer $SUP")"
echo "P05 admin -> visits API (expect 403):         $(code "$A/visits" -H "authorization: Bearer $ADM")"
echo "P06 cookie-only API call (expect 401):        $(code "$A/me" -H "cookie: asha_session=$W1")"
echo "P07 malformed bearer (expect 401):            $(code "$A/me" -H "authorization: Bearer x'or'1=1")"
echo "P08 basic auth scheme (expect 401):           $(code "$A/me" -H "authorization: Basic $W1")"
echo "P09 non-JSON body (expect 400):               $(code "$A/extract" -H "authorization: Bearer $W1" -H "$J" -d 'not json')"
echo "P10 wrong method (expect 405):                $(code -X DELETE "$A/visits" -H "authorization: Bearer $W1")"
echo "P11 stored XSS payload accepted as text:      $(curl -s $A/visits -H "authorization: Bearer $W1" -H "$J" -d '{"clientRequestId":"'$(cat /proc/sys/kernel/random/uuid)'","patientName":"<img src=x onerror=alert(1)> (synthetic)","visitDate":"2026-11-30","visitType":"general","notes":"<script>alert(1)</script>","facts":[],"followUps":[],"originalTranscript":"x","language":"en-IN","inputMethod":"text","confirmed":true}' | head -c 60)"
echo "P12 visitDate in future far (expect 4xx):     $(code $A/visits -H "authorization: Bearer $W1" -H "$J" -d '{"clientRequestId":"'$(cat /proc/sys/kernel/random/uuid)'","patientName":"X (synthetic)","visitDate":"2099-01-01","visitType":"general","notes":"","facts":[],"followUps":[],"originalTranscript":"x","language":"en-IN","inputMethod":"text","confirmed":true}')"
echo "P13 invalid calendar date (expect 4xx):       $(code $A/visits -H "authorization: Bearer $W1" -H "$J" -d '{"clientRequestId":"'$(cat /proc/sys/kernel/random/uuid)'","patientName":"X (synthetic)","visitDate":"2026-02-30","visitType":"general","notes":"","facts":[],"followUps":[],"originalTranscript":"x","language":"en-IN","inputMethod":"text","confirmed":true}')"
RID=$(cat /proc/sys/kernel/random/uuid); body='{"clientRequestId":"'$RID'","patientName":"Race (synthetic)","visitDate":"2026-11-30","visitType":"general","notes":"","facts":[],"followUps":[{"action":"Check","dueDate":null}],"originalTranscript":"x","language":"en-IN","inputMethod":"text","confirmed":true}'
for i in $(seq 10); do curl -s -o /dev/null -w "%{http_code} " $A/visits -H "authorization: Bearer $W1" -H "$J" -d "$body" & done; wait; echo "<- P14 10 concurrent identical saves"
echo "P14 rows for that request id (expect 1):      $(cd /tmp && runuser -u postgres -- psql -d asha_scribe -Atc "select count(*) from visits where client_request_id='$RID'")"
echo "P15 security headers on /login:"; curl -s -D- -o /dev/null $B/login | grep -iE "^(content-security|x-frame|x-content-type|referrer|strict-transport|permissions-policy|x-powered|server):" | sed 's/^/      /'
echo "P16 session cookie flags:"; curl -s -D- -o /dev/null $B/login | grep -i "set-cookie" | sed 's/^/      /' || true
echo "P17 server action from foreign Origin (expect rejected):"
ACTION=$(curl -s $B/login | grep -oE '\$ACTION_ID_[a-f0-9]+' | head -1); echo "      action field: ${ACTION:-not found}"
echo "P18 deactivated user token (admin deactivates asha3):"
U3=$(cd /tmp && runuser -u postgres -- psql -d asha_scribe -Atc "select id from users where email='asha3@demo.asha-scribe.test'")
echo "      before: $(code $A/me -H "authorization: Bearer $W3")"
cd /tmp && runuser -u postgres -- psql -d asha_scribe -qc "update users set is_active=false where id='$U3'" >/dev/null
echo "      after deactivation (expect 401): $(code $A/me -H "authorization: Bearer $W3")"
runuser -u postgres -- psql -d asha_scribe -qc "update users set is_active=true where id='$U3'" >/dev/null
echo "      reactivated, same old token (expect 401 if sessions were revoked; direct SQL skips revoke): $(code $A/me -H "authorization: Bearer $W3")"
echo "P19 session expiry (force expiry in DB):"
runuser -u postgres -- psql -d asha_scribe -qc "update sessions set expires_at = now() - interval '1 minute' where user_id='$U3'" >/dev/null
echo "      expired token (expect 401): $(code $A/me -H "authorization: Bearer $W3")"
echo "P20 error leak: DB error body:"; curl -s "$A/visits/00000000-0000-0000-0000-000000000000" -H "authorization: Bearer $W1"; echo
