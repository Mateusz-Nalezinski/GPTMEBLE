param([string]$RepoPath)

$ErrorActionPreference = 'Stop'
if ([string]::IsNullOrWhiteSpace($RepoPath)) {
    $scriptDirectory = Split-Path -Parent $MyInvocation.MyCommand.Path
    $RepoPath = Join-Path $scriptDirectory '../..'
}
$repo = (Resolve-Path $RepoPath).Path
$worktreeLines = @(& git -C $repo worktree list --porcelain)
if ($LASTEXITCODE -ne 0) { throw 'Failed to read git worktree list.' }

$blocks = @()
$current = @()
foreach ($line in $worktreeLines) {
    if ([string]::IsNullOrWhiteSpace($line)) {
        if ($current.Count -gt 0) { $blocks += ,$current; $current = @() }
    } else {
        $current += $line
    }
}
if ($current.Count -gt 0) { $blocks += ,$current }

foreach ($block in $blocks) {
    $pathLine = $block | Where-Object { $_ -like 'worktree *' } | Select-Object -First 1
    $path = $pathLine.Substring('worktree '.Length)
    $branchLine = $block | Where-Object { $_ -like 'branch *' } | Select-Object -First 1
    $branch = if ($branchLine) { $branchLine.Substring('branch '.Length) -replace '^refs/heads/', '' } else { '(detached)' }
    $headLine = $block | Where-Object { $_ -like 'HEAD *' } | Select-Object -First 1
    $head = if ($headLine) { $headLine.Substring('HEAD '.Length).Substring(0, 12) } else { '(unknown)' }

    $status = @(& git -C $path status --short)
    if ($LASTEXITCODE -ne 0) { $dirty = 'unavailable' }
    elseif ($status.Count -eq 0) { $dirty = 'clean' }
    else { $dirty = "$($status.Count) changed path(s)" }

    [pscustomobject]@{ Branch = $branch; SHA = $head; State = $dirty; Path = $path }
}
