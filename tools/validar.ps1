# Confere a equipe de agentes, a matriz do case e o que não pode subir. Sai com 1 se houver erro.
$ErrorActionPreference = 'Stop'
$raiz = Split-Path -Parent $PSScriptRoot
$erros = New-Object System.Collections.Generic.List[string]
function Ler($p) { [IO.File]::ReadAllText($p, [Text.Encoding]::UTF8) }

$agentes = @{}
foreach ($f in Get-ChildItem (Join-Path $raiz '.claude/agents') -Filter *.md) {
  $t = (Ler $f.FullName).Replace("`r`n", "`n")
  if ($t -notmatch '^---\n([\s\S]*?)\n---\n') { $erros.Add("$($f.Name): sem cabeçalho"); continue }
  $cab = $Matches[1]
  $nome = [regex]::Match($cab, '(?m)^name:\s*(.+)$').Groups[1].Value.Trim()
  if (-not $nome) { $erros.Add("$($f.Name): sem name"); continue }
  if ($cab -notmatch '(?m)^description:\s*\S') { $erros.Add("$($f.Name): sem description") }
  if ($cab -notmatch '(?m)^tools:\s*\S') { $erros.Add("$($f.Name): sem tools (herdaria todas)") }
  if ($agentes.ContainsKey($nome)) { $erros.Add("nome repetido: $nome") }
  $agentes[$nome] = $true
  foreach ($s in [regex]::Matches($cab, '(?m)^  - ([\w-]+)')) { $k = $s.Groups[1].Value; if (-not (Test-Path (Join-Path $raiz ".claude/skills/$k/SKILL.md"))) { $erros.Add("$($f.Name): skill inexistente '$k'") } }
}

foreach ($f in Get-ChildItem (Join-Path $raiz '.claude/agents') -Filter *.md) {
  $t = Ler $f.FullName
  foreach ($sec in 'Missão','Quando acionar','Antes de agir','Processo','Critérios de aceite','Entrega','Limites') { if ($t -notmatch "(?m)^## $sec") { $erros.Add("$($f.Name): falta a seção '$sec'") } }
}

$ids = @{}; $usados = @{}
foreach ($l in (Ler (Join-Path $raiz 'docs/case/requisitos.md')) -split "`n") {
  if ($l -notmatch '^\| (\d+\.\d+) \|') { continue }
  $c = @($l.Trim().Trim('|') -split '\|' | ForEach-Object { $_.Trim() })
  if ($ids.ContainsKey($c[0])) { $erros.Add("requisito repetido: $($c[0])") }
  $ids[$c[0]] = $true
  foreach ($n in @($c[3], $c[4])) { if (-not $agentes.ContainsKey($n)) { $erros.Add("$($c[0]): agente inexistente '$n'") } else { $usados[$n] = $true } }
  if ($c[3] -eq $c[4]) { $erros.Add("$($c[0]): quem constrói não pode conferir") }
  if (@('ok', 'parcial', 'falta', 'mockup', 'entrega') -notcontains $c[5]) { $erros.Add("$($c[0]): situação inválida '$($c[5])'") }
}
$secoes = @{ 1 = 4; 2 = 13; 3 = 9; 4 = 13; 5 = 9; 6 = 7; 7 = 10; 8 = 14; 10 = 5 }
foreach ($s in $secoes.Keys) { foreach ($i in 1..$secoes[$s]) { if (-not $ids.ContainsKey("$s.$i")) { $erros.Add("requisito sumiu da matriz: $s.$i") } } }
if (-not $ids.ContainsKey('8.16')) { $erros.Add('requisito sumiu da matriz: 8.16') }

Push-Location $raiz
$arquivos = git ls-files --cached --others --exclude-standard
Pop-Location
foreach ($a in $arquivos) {
  if ($a -match '\.(pdf|docx?|eml|msg|xlsx?|pptx?)$') { $erros.Add("arquivo que não pode subir: $a"); continue }
  if (-not (Test-Path -LiteralPath (Join-Path $raiz $a))) { continue } # apagado e ainda não registrado
  if ($a -notmatch '\.(md|js|html|css|ps1|yml|json)$') { continue }
  $t = Ler (Join-Path $raiz $a)
  foreach ($m in [regex]::Matches($t, '[\w.+-]+@[\w-]+(\.[\w-]+)+')) { if ($m.Value -notmatch '\.(example|test)$') { $erros.Add("${a}: e-mail real") } }
  if ($a -ne 'tools/validar.ps1' -and $t -match '[A-Z]:\\(Users|Documentos)\\') { $erros.Add("${a}: caminho do computador do autor") }
}

foreach ($a in $arquivos | Where-Object { $_ -match '\.md$' -and (Test-Path -LiteralPath (Join-Path $raiz $_)) }) {
  $base = Split-Path -Parent (Join-Path $raiz $a)
  foreach ($m in [regex]::Matches((Ler (Join-Path $raiz $a)), '\]\(([^)#\s]+)(#[^)]*)?\)|(?:src|href)="([^"#]+)"')) {
    $alvo = if ($m.Groups[1].Value) { $m.Groups[1].Value } else { $m.Groups[3].Value }
    if ($alvo -match '^(https?:|mailto:)') { continue }
    if (-not (Test-Path -LiteralPath (Join-Path $base $alvo))) { $erros.Add("${a}: link quebrado '$alvo'") }
  }
}

"agentes: $($agentes.Count) | requisitos: $($ids.Count) | agentes com requisito: $($usados.Count) | arquivos: $(@($arquivos).Count)"
$m = & (Join-Path $PSScriptRoot 'montar.ps1') -Conferir
if ($LASTEXITCODE -ne 0) { $erros.Add('src/js/app.js difere de src/partes') }

# cada função é declarada uma vez: nada de reatribuir nem repetir nome (as camadas não voltam)
$app = (Ler (Join-Path $raiz 'src/js/app.js')).Replace("`r`n", "`n")
if ($app -match '(?m)^(?:  var _\w+ = \w+;[ \t]*(?:\n  )?|  )\w+ = function\b') { $erros.Add('src/js/app.js: função redefinida por atribuição') }
[regex]::Matches($app, '(?m)^  function (\w+)\(') | ForEach-Object { $_.Groups[1].Value } | Group-Object | Where-Object Count -gt 1 | ForEach-Object { $erros.Add("src/js/app.js: função declarada duas vezes: $($_.Name)") }
if ($erros.Count) { $erros | Sort-Object -Unique | ForEach-Object { "ERRO  $_" }; exit 1 }
'OK    nada a corrigir'
