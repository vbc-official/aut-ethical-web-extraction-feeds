<#
.SYNOPSIS
PowerShell runner for standalone skill repository aut-ethical-web-extraction-feeds.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/aut-ethical-web-extraction-feeds'
)

$ErrorActionPreference = 'Stop'
$SkillId = '237'
$SkillSlug = 'aut-ethical-web-extraction-feeds'
$RepoUrl = 'https://github.com/vbc-official/aut-ethical-web-extraction-feeds.git'

$RequiredInputs = @(
    @{ Field = 'Target Public Sources'; Detail = 'Feed URLs (RSS/Atom), `sitemap.xml` URLs, or documented public API endpoints.' },
    @{ Field = 'Politeness & Rate Budget'; Detail = 'Minimum delay between requests, max concurrency (typically 1 per host), and `User-Agent` contact string.' },
    @{ Field = 'Caching & State Store'; Detail = 'Where `ETag`, `Last-Modified`, and previously seen item IDs/URLs are persisted (SQLite or JSON).' },
    @{ Field = 'Downstream Output Format'; Detail = 'Target output schema (JSONL, SQLite table, Markdown digest, or webhook notification).' }
)
$Checklist = @(
    'Feed/sitemap/API collector with `robots.txt` check and transparent `User-Agent`.',
    'Conditional HTTP caching (`ETag` / `If-Modified-Since`) and `304` handling.',
    'Per-host rate limiter, `Retry-After` backoff, and `defusedxml` parsing.',
    'Deduplicated output verified across two consecutive runs.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Ethical Public Data Fetching via RSS, Sitemaps, and Rate-Limited APIs'
            Category = 'Workflow Automation & Scripting'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
