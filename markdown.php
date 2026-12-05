<?php
/**
 * Serves clean Markdown representation when agents request Accept: text/markdown.
 */
$mdFile = __DIR__ . '/index.md';
if (!is_file($mdFile)) {
    http_response_code(404);
    header('Content-Type: text/plain; charset=utf-8');
    echo "Markdown source not found.";
    exit;
}

$content = file_get_contents($mdFile);
header('Content-Type: text/markdown; charset=utf-8');
header('Vary: Accept');
header('Link: </llms.txt>; rel="llms-txt", </index.md>; rel="alternate"; type="text/markdown", </.well-known/mcp/server-card.json>; rel="mcp-server-card"');
header('X-Content-Type-Options: nosniff');
echo $content;
