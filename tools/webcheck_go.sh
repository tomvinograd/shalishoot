# usage: bash tools/webcheck_go.sh N [N...] - apply checker (+ my review) for each web-check batch and publish it
cd "D:/Tom'sStuff/OrGames/shalishoot"
W="../shalishoot-tests/webcheck"
for N in "$@"; do
  echo "== batch $N"
  if [ "$N" -le 2 ]; then   # already live: remove what the checker rejected
    PYTHONIOENCODING=utf-8 python -c "import json,sys; c=json.load(open(r'$W/checked.json',encoding='utf-8')); json.dump([[x['id'],x['name']] for x in c['$N']],open('tools/remove-checker-$N.json','w',encoding='utf-8'),ensure_ascii=False); print(len(c['$N']),'rejected by the checker')"
    PYTHONIOENCODING=utf-8 python tools/remove_answers.py "tools/remove-checker-$N.json" || exit 1
    MSG="Web batch $N: checker done - removed its rejected answers"
  else
    PYTHONIOENCODING=utf-8 python tools/webcheck_publish.py "$N" || exit 1
    MSG="Web-checked trivia batch $N (checker + Claude review passed)"
  fi
  node -e "const fs=require('fs');global.window={};for(const f of fs.readdirSync('.').filter(f=>/^q-.*\.js$/.test(f)))new Function(fs.readFileSync(f,'utf8'))();let bad=0;for(const q of window.Q)if(q.a)for(const it of q.a.split(';'))if(!(+it.slice(it.lastIndexOf(':')+1)>0))bad++;if(bad){console.log('BAD',bad);process.exit(1)}" || exit 1
  PYTHONIOENCODING=utf-8 python tools/bump_version.py --quiet "web batch $N" >/dev/null
  git add -A && SKIP_REQUIREMENTS_CHECK=1 git commit -q -m "$MSG

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01MbJPsJcjxzTKAn8g62f2j5" && git push -q || exit 1
  PYTHONIOENCODING=utf-8 python -c "import json,os; p=r'$W/published.json'; d=json.load(open(p)) if os.path.exists(p) else ['1']; d.append('$N'); json.dump(d,open(p,'w'))"
  V=$(grep -o "^const APP_V = [0-9]*" index.html | grep -o "[0-9]*$")
  for i in $(seq 1 30); do curl -s "https://tomvinograd.github.io/shalishoot/version.json?$RANDOM" | grep -q "\"v\": $V" && { echo "LIVE $V"; break; }; sleep 10; done
done
