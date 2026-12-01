#!/bin/sh
# compile les trois langues et ajuste <html lang> et <title>
set -e
for L in fr es it; do
  VITE_LANGUE=$L npx vite build >/dev/null
  TITRE=$(node --input-type=module -e "process.env.VITE_LANGUE='$L'; const s=await import('fs').then(f=>f.readFileSync('src/textes.js','utf8')); const m=s.split('  $L: {')[1].match(/titre: '([^']*)'/); console.log(m[1])")
  node -e "const f='dist-$L/index.html',fs=require('fs');let h=fs.readFileSync(f,'utf8');h=h.replace(/<html lang=\"[a-z]+\">/,'<html lang=\"$L\">').replace(/<title>.*?<\/title>/,'<title>'+process.argv[1]+'</title>');fs.writeFileSync(f,h)" "$TITRE"
done
