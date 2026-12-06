# Run Graphify against this repository with local-only settings.
$tool = Get-Command graphify -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $tool) {
    [Console]::Error.WriteLine('Graphify is unavailable on PATH. Install the official graphifyy CLI with uv tool install graphifyy.')
    exit 127
}
$allowed = @('--version', '--help', 'extract', 'update', 'cluster-only', 'check-update', 'query', 'explain', 'path', 'affected', 'god-nodes', 'benchmark')
if ($args.Count -eq 0 -or $args[0] -cnotin $allowed) {
    [Console]::Error.WriteLine('Use a local Graphify command: extract, update, cluster-only, check-update, query, explain, path, affected, god-nodes, benchmark, --version or --help.')
    exit 2
}

$root = Split-Path -Parent $PSScriptRoot
$arguments = @($args)
$command = $arguments[0]
if ($command -in @('extract', 'update', 'cluster-only', 'check-update')) {
    $tail = @($arguments | Select-Object -Skip 1)
    $accepted = @('.', '--force')
    if ($command -eq 'extract') { $accepted += '--code-only' }
    if ($command -in @('cluster-only', 'check-update')) { $accepted = @('.') }
    if (@($tail | Where-Object { $_ -cnotin $accepted }).Count) {
        [Console]::Error.WriteLine('Maintenance is scoped to this checkout and local code-only extraction.')
        exit 2
    }
    $arguments = @($command, '.')
    if ($command -eq 'extract') { $arguments += @('--code-only', '--max-workers', '2') }
    if ($command -eq 'cluster-only') { $arguments += @('--no-label', '--no-viz') }
    if ($tail -contains '--force') { $arguments += '--force' }
}

if ($command -in @('query', 'affected')) {
    $values = ConvertFrom-StringData (Get-Content -Raw -LiteralPath (Join-Path $root '.graphifyrc'))
    $flag, $key = if ($command -eq 'query') { '--budget', 'query_budget' } else { '--depth', 'query_depth' }
    if ($arguments.Count -ge 2 -and -not @($arguments | Select-Object -Skip 2 | Where-Object { $_ -eq $flag -or $_ -like "$flag=*" }).Count) {
        $arguments += @($flag, $values[$key])
    }
    if ($command -eq 'query' -and @($arguments | Select-Object -Skip 2 | Where-Object { $_ -eq '--depth' -or $_ -like '--depth=*' }).Count) {
        [Console]::Error.WriteLine('This Graphify query command supports --budget. Use affected for depth-limited reverse traversal.')
        exit 2
    }
}

$settings = @{
    GRAPHIFY_BACKEND = 'none'
    GRAPHIFY_QUERY_LOG_DISABLE = '1'
    GRAPHIFY_MAX_WORKERS = '2'
    GRAPHIFY_VIZ_NODE_LIMIT = '0'
    GRAPHIFY_NO_TIPS = '1'
}
$previous = @{}
Push-Location -LiteralPath $root
try {
    foreach ($name in $settings.Keys) {
        $previous[$name] = [Environment]::GetEnvironmentVariable($name, 'Process')
        [Environment]::SetEnvironmentVariable($name, $settings[$name], 'Process')
    }
    & $tool.Source @arguments
    $result = $LASTEXITCODE
} finally {
    foreach ($name in $previous.Keys) {
        [Environment]::SetEnvironmentVariable($name, $previous[$name], 'Process')
    }
    Pop-Location
}
exit $result
