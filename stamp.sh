#!/bin/sh
# 每次更新網站前執行：換新版本號，讓瀏覽器立刻載入新檔案。
cd "$(dirname "$0")" || exit 1
v=$(date +%Y%m%d%H%M%S)
sed -i.bak -E "s/\\?v=[0-9]+\"/?v=$v\"/g; s/var V = '[0-9]+'/var V = '$v'/" index.html && rm -f index.html.bak
echo "$v" > version.txt
echo "版本 $v"
