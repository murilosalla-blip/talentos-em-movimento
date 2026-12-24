# Monta src/js/app.js a partir de src/partes, na ordem dos nomes. Com -Conferir, só compara e sai com 1 se divergir.
param([switch]$Conferir)
$ErrorActionPreference = 'Stop'
$raiz = Split-Path -Parent $PSScriptRoot
$u = New-Object Text.UTF8Encoding($false)
function Ler($f) { [IO.File]::ReadAllText($f, $u).Replace("`r`n", "`n") }
$pasta = Join-Path $raiz 'src/partes'
$partes = @(Join-Path $pasta '00-colaborador.js') + @(Get-ChildItem (Join-Path $pasta 'lider') -Filter *.js | Sort-Object Name | ForEach-Object FullName) + @(Join-Path $pasta '99-inicio.js')
$montado = ($partes | ForEach-Object { Ler $_ }) -join ''
$destino = Join-Path $raiz 'src/js/app.js'
if ($Conferir) {
  if ((Ler $destino) -cne $montado) { 'ERRO  src/js/app.js difere de src/partes: rode tools/montar.ps1'; exit 1 }
  'OK    app.js confere com as partes'; exit 0
}
[IO.File]::WriteAllText($destino, $montado, $u)
"montado: $($partes.Count) partes"