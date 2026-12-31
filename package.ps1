param([string]$DestinationPath)
$ErrorActionPreference = 'Stop'
& node (Join-Path $PSScriptRoot 'build.cjs')
if ($LASTEXITCODE -ne 0) { throw 'Build failed.' }

$sourceFiles = @(
    'index.html', 'server.cjs', 'world.js', 'rules.js', 'render.yaml', 'README.md',
    'page.html', 'style.css', 'render.js', 'client.js', 'score-timing.js', 'music.js', 'elise.mp3',
    'theme.js', 'game-theme.mp3', 'school-props.js', 'school-props.blend', 'make-school-props.py', 'make_notebook.py',
    'make_washroom.py', 'make_pianist.py', 'make_uniform.py', 'make_anatomy.py', 'washroom-fittings.blend', 'wash-entry.js', 'washroom-audio.js', 'mystery.js', 'mystery-art.js', 'build.cjs', 'package.ps1',
    'make_pianist_hair.py', 'make_classroom_props.py', 'make_curved_props.py', 'make_foyer.py', 'make_rooms.py', 'make_wing.py',
    'make_entrance.py', 'make_locker_coat.py', 'make_wall_fan.py', 'make_curtain.py', 'make_hydrant.py', 'make_globe.py',
    'make_evidence.py', 'make_ritual_tools.py', 'make_indoor_shoes.py', 'make_lockup.py', 'make_rescuer.py',
    'make_investigator_head.py', 'make_investigator_jacket.py', 'make_investigator_limbs.py', 'investigator-face.png',
    'make_investigator_ears.py', 'make_investigator_hair.py',
    'make_cardiac.py', 'make_watch_lamp.py', 'make_dispensing.py', 'make_stall_latch.py', 'make_keybed.py', 'make_tape.py', 'cabinet-card.js', 'mirror-print.js', 'stall-print.js',
    'make_seal_stamps.py', 'seal-print.js',
    'make_pane_hand.py', 'pane-print.js',
    'make_chalk.py', 'chalk-paths.js', 'music-board.js',
    'register-print.js',
    'key-warning.js',
    'make_trace_board.py', 'trace-print.js',
    'make_vermilion.py','make_mirror_fingers.py','make_music_pull.py',
    'make_linen.py',
    'slip-ink.js','slip.css','rubbing.js',
    'web-build.cjs','web-load.js','model-codec.js','launch.html','launch.css','prepare-pages.cjs',
    'accompanist-skin.png', 'AGENTS.md', 'package.json', 'test'
) | ForEach-Object { Join-Path $PSScriptRoot $_ }
if (-not $DestinationPath) {
    $parentDir = Split-Path -Parent $PSScriptRoot
    $workspaceOutputs = Join-Path (Split-Path -Parent $parentDir) 'outputs'
    if ((Split-Path -Leaf $parentDir) -eq 'work' -and (Test-Path -LiteralPath $workspaceOutputs -PathType Container)) {
        $DestinationPath = Join-Path $workspaceOutputs 'old-school-coop.zip'
    } else {
        $DestinationPath = Join-Path $PSScriptRoot 'old-school-coop.zip'
    }
}
Compress-Archive -LiteralPath $sourceFiles -DestinationPath $DestinationPath -CompressionLevel Optimal -Force
Write-Output $DestinationPath
