# Roda tests/testes.html em um navegador sem janela e sai com 1 se houver falha.
$ErrorActionPreference = 'Continue' # o navegador escreve avisos no erro padrão
$raiz = Split-Path -Parent $PSScriptRoot
$nav = @(
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  '/usr/bin/google-chrome'
) | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
if (-not $nav) { 'ERRO  Chrome ou Edge não encontrado'; exit 1 }
$perfil = Join-Path ([IO.Path]::GetTempPath()) ('talentos-' + [Guid]::NewGuid().ToString('N'))
$url = ([Uri](Join-Path $raiz 'tests/testes.html')).AbsoluteUri
$saida = & $nav --headless=new --disable-gpu --no-first-run --log-level=3 "--user-data-dir=$perfil" --allow-file-access-from-files --virtual-time-budget=10000 --dump-dom $url | Out-String
$bloco = [regex]::Match($saida, '<pre id="saida">([\s\S]*?)</pre>').Groups[1].Value
$bloco
if ($bloco -notmatch 'FALHAS: 0') { exit 1 }
