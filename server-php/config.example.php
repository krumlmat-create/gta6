<?php
// Zkopírujte jako config.php (ve stejné složce /api/) a doplňte klíč z console.anthropic.com.
// config.php nikdy nedávejte do Gitu ani nikomu neposílejte.
return [
  'ANTHROPIC_API_KEY' => '',
  'MODEL' => 'claude-haiku-5-5',
  'LIMIT_PER_HOUR' => 30, // max. otázek z jedné IP adresy za hodinu
];
