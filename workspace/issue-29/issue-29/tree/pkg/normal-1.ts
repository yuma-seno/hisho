  require("bun run").dispatch --commenter "${COMMENTER}" # file 1 line a
  bun run dispatch --commenter env ${COMMENTER} note 1 line b
