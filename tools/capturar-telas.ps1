# Regrava as capturas do README a partir do próprio protótipo (dados fictícios).
$ErrorActionPreference = 'Continue' # o navegador escreve avisos no erro padrão
$raiz = Split-Path -Parent $PSScriptRoot
$nav = @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", '/usr/bin/google-chrome') |
  Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
if (-not $nav) { 'ERRO  Chrome ou Edge não encontrado'; exit 1 }
$perfil = Join-Path ([IO.Path]::GetTempPath()) ('talentos-' + [Guid]::NewGuid().ToString('N'))
$dest = Join-Path $raiz 'docs/imagens'
New-Item -ItemType Directory -Force $dest | Out-Null
$base = ([Uri](Join-Path $raiz 'src/index.html')).AbsoluteUri
$telas = [ordered]@{ 'boas-vindas' = 'entrada'; 'inicio' = 'c-inicio'; 'vaga-explicada' = 'c-vaga-intel'; 'perfil' = 'c-perfil'; 'ajuda' = 'c-ajuda' }
foreach ($nome in $telas.Keys) {
  $png = Join-Path $dest "$nome.png"
  & $nav --headless=new --disable-gpu --no-first-run --log-level=3 "--user-data-dir=$perfil" --hide-scrollbars --force-prefers-reduced-motion --window-size=1440,900 --virtual-time-budget=12000 "--screenshot=$png" "$base#$($telas[$nome])" 2>$null | Out-Null
  "$nome.png"
}
