#!/bin/sh
(timeout 140 bun serve.ts > serve.log 2>&1 &); sleep 3; cat serve.log; timeout 100 bun shot.mjs; ls *.png
