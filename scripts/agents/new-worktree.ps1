param(
    [Parameter(Mandatory = $true)][ValidatePattern('^(feat|fix|docs|test|chore)/[a-z0-9][a-z0-9._/-]*$')][string]$Branch,
    [Parameter(Mandatory = $true)][string]$Path,
    [string]$RepoPath
)

$ErrorActionPreference = 'Stop'
if ([string]::IsNullOrWhiteSpace($RepoPath)) {
    $scriptDirectory = Split-Path -Parent $MyInvocation.MyCommand.Path
    $RepoPath = Join-Path $scriptDirectory '../..'
}
$repo = (Resolve-Path $RepoPath).Path
$target = [System.IO.Path]::GetFullPath($Path)

if (-not (Test-Path (Join-Path $repo '.git'))) {
    throw "Git repository not found at: $repo"
}
if (Test-Path $target) {
    throw "Target path already exists; refusing to reuse it: $target"
}
$null = & git -C $repo show-ref --verify --quiet "refs/heads/$Branch"
if ($LASTEXITCODE -eq 0) { throw "Local branch already exists: $Branch" }
$null = & git -C $repo show-ref --verify --quiet "refs/remotes/origin/$Branch"
if ($LASTEXITCODE -eq 0) { throw "Remote branch already exists: origin/$Branch" }

& git -C $repo -c http.sslBackend=schannel fetch origin main
if ($LASTEXITCODE -ne 0) { throw 'git fetch origin main failed.' }
& git -C $repo worktree add -b $Branch $target origin/main
if ($LASTEXITCODE -ne 0) { throw 'Failed to create the worktree.' }

Write-Output "Worktree: $target"
Write-Output "Branch: $Branch"
Write-Output "Base: $(& git -C $target rev-parse HEAD)"
