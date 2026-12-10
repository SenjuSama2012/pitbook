bun ./node_modules/typescript/bin/tsc --noEmit exit 0
bun ./node_modules/typescript/bin/tsc -p tsconfig.emit.json --noEmit exit 0
bun tools/check_seams.mjs exit 0
bun tools/check_data_shape.mjs exit 0
bun tools/test_update_report.mjs exit 0
bun tools/test_book_logic.mjs exit 0
python3 tools/test_book_server.py exit 0
