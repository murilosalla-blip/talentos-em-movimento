# Monta src/js/<perfil>.js a partir de src/partes/<perfil>, na ordem dos nomes. Cada perfil só enxerga a própria pasta.
# Com -Conferir, só compara e sai com 1 se divergir.
param([switch]$Conferir)
$ErrorActionPreference = 'Stop'
$raiz = Split-Path -Parent $PSScriptRoot
$u = New-Object Text.UTF8Encoding($false)
function Ler($f) { [IO.File]::ReadAllText($f, $u).Replace("`r`n", "`n") }
$erro = $false
foreach ($pasta in Get-ChildItem (Join-Path $raiz 'src/partes') -Directory | Sort-Object Name) {
  $partes = @(Get-ChildItem $pasta.FullName -Filter *.js | Sort-Object Name | ForEach-Object FullName)
  $montado = ($partes | ForEach-Object { Ler $_ }) -join ''
  $nome = "src/js/$($pasta.Name).js"; $destino = Join-Path $raiz $nome
  if ($Conferir) {
    if (-not (Test-Path $destino) -or (Ler $destino) -cne $montado) { "ERRO  $nome difere de src/partes/$($pasta.Name): rode tools/montar.ps1"; $erro = $true }
    else { "OK    $nome confere com as partes" }
  } else {
    [IO.File]::WriteAllText($destino, $montado, $u)
    "montado: $nome ($($partes.Count) partes)"
  }
}
if ($erro) { exit 1 }
exit 0
