$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$entry = Join-Path $root 'server.mjs'
$address = 'http://127.0.0.1:3000'

function Test-ProjectServer($processId) {
    $node = Get-CimInstance Win32_Process -Filter "ProcessId=$processId AND Name='node.exe'"
    if (!$node -or $node.CommandLine -notmatch '^(?:"[^"]+"|\S+)\s+(?:"(?<script>[^"]+)"|(?<script>\S+))(?<dev>\s+--dev)?\s*$') {
        return $false
    }

    $scriptPath = $Matches.script
    $isDev = $Matches.dev
    if ([IO.Path]::IsPathRooted($scriptPath)) {
        return [IO.Path]::GetFullPath($scriptPath) -eq $entry
    }
    if ($scriptPath -notin 'server.mjs', '.\server.mjs', './server.mjs') { return $false }

    # npm start/dev uses a relative path. Verify which project's files it serves.
    $publicDir = if ($isDev) { 'public' } else { 'dist' }
    $name = 'som-' + [Guid]::NewGuid().ToString('N') + '.txt'
    $probe = Join-Path (Join-Path $root $publicDir) $name
    $nonce = [Guid]::NewGuid().ToString('N')
    try {
        [IO.File]::WriteAllText($probe, $nonce)
        $client = New-Object Net.WebClient
        $client.Proxy = $null
        try { return $client.DownloadString("$address/$name") -ceq $nonce }
        finally { $client.Dispose() }
    } finally {
        if ([IO.File]::Exists($probe)) { [IO.File]::Delete($probe) }
    }
}

$mutex = [Threading.Mutex]::new($false, 'Local\SOM-LAB-toggle-3000')
$locked = $false
try {
    try { $locked = $mutex.WaitOne(0) }
    catch [Threading.AbandonedMutexException] { $locked = $true }
    if (!$locked) { throw 'Ja existe uma operacao do servidor em curso.' }

    Set-Location -LiteralPath $root
    $listener = Get-NetTCPConnection -State Listen | Where-Object LocalPort -eq 3000 | Select-Object -First 1
    if ($listener) {
        $server = Get-Process -Id $listener.OwningProcess
        $null = $server.Handle
        if (!(Test-ProjectServer $server.Id)) { throw 'A porta 3000 esta ocupada por outro servidor.' }
        $server.Kill()
        if (!$server.WaitForExit(5000)) { throw 'O servidor ainda nao terminou.' }
        Write-Host 'Server desligado'
    } else {
        if (!(Test-Path -LiteralPath 'dist/index.html')) {
            if (!(Test-Path -LiteralPath 'node_modules/.bin/vite.cmd')) {
                & npm.cmd ci
                if ($LASTEXITCODE -ne 0) { throw 'Falha ao instalar as dependencias.' }
            }
            & npm.cmd run build
            if ($LASTEXITCODE -ne 0) { throw 'Falha ao compilar o site.' }
        }
        $env:PORT = '3000'
        $server = Start-Process -FilePath (Get-Command node.exe).Source -ArgumentList ('"' + $entry + '"') -WorkingDirectory $root -WindowStyle Hidden -PassThru
        try {
            $deadline = [DateTime]::UtcNow.AddSeconds(12)
            do {
                if ($server.HasExited) { throw 'O processo do servidor terminou durante o arranque.' }
                try { $health = Invoke-RestMethod "$address/api/health" -TimeoutSec 1 } catch { $health = $null }
                if ($health.status -eq 'ok' -and !$server.HasExited) { break }
                Start-Sleep -Milliseconds 150
            } while ([DateTime]::UtcNow -lt $deadline)
            if ($health.status -ne 'ok' -or $server.HasExited) { throw 'O servidor nao respondeu na porta 3000.' }
        } catch {
            if (!$server.HasExited) { $server.Kill() }
            throw
        }
        Write-Host 'Server Ligado'
        Write-Host $address
    }
} catch {
    [Console]::Error.WriteLine($_.Exception.Message)
    exit 1
} finally {
    if ($locked) { $mutex.ReleaseMutex() }
    $mutex.Dispose()
}
