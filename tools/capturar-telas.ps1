# Regrava as capturas do README a partir do próprio protótipo (dados fictícios).
# Trabalha numa cópia temporária de src, com um roteiro que escolhe o perfil, abre a tela e toca no que for preciso.
$ErrorActionPreference = 'Continue' # o navegador escreve avisos no erro padrão
$raiz = Split-Path -Parent $PSScriptRoot
$nav = @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", '/usr/bin/google-chrome') |
  Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
if (-not $nav) { 'ERRO  Chrome ou Edge não encontrado'; exit 1 }
$tmp = Join-Path ([IO.Path]::GetTempPath()) ('talentos-' + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Force $tmp | Out-Null
Copy-Item (Join-Path $raiz 'src') (Join-Path $tmp 'src') -Recurse
$dest = Join-Path $raiz 'docs/imagens'
New-Item -ItemType Directory -Force $dest | Out-Null

$roteiro = @'
<script>
(function () {
  var q = new URLSearchParams(location.search), esperar = window.setTimeout.bind(window);
  if (!q.get('perfil')) return;
  function achar(sel, texto) {
    return [].filter.call(document.querySelectorAll(sel), function (e) { return e.innerText && e.innerText.trim().indexOf(texto) === 0 && e.offsetParent !== null; })[0];
  }
  var passos = [
    function () { var b = achar('button', 'Escolha o seu perfil'); if (b) b.click(); },
    function () { var b = achar('[role=option]', q.get('perfil')); if (b) b.click(); },
    function () { var b = achar('button', 'Acessar'); if (b) b.click(); },
    function () { location.hash = q.get('tela'); }
  ].concat((q.get('tocar') || '').split('|').filter(Boolean).map(function (t) {
    return function () { var b = achar('main button, main a, main [role=tab]', t); if (b) b.click(); };
  })).concat([function () { window.scrollTo(0, 0); }]);
  function seguir() { var p = passos.shift(); if (!p) return; p(); esperar(seguir, 900); }
  window.addEventListener('load', function () { esperar(seguir, 600); });
})();
</script>
'@
$indice = Join-Path $tmp 'src/index.html'
$html = [IO.File]::ReadAllText($indice)
# o convite do passeio de boas-vindas abre sozinho e cobriria as telas; fica fora só da cópia temporária
$html = $html -replace '<script[^>]*js/tour\.js[^>]*></script>', ''
if ($html -match 'js/tour\.js') { 'ERRO  o passeio continua na cópia; ajuste o roteiro'; exit 1 }
[IO.File]::WriteAllText($indice, ([regex]'<head>').Replace($html, { "<head>`n$roteiro" }, 1), (New-Object Text.UTF8Encoding($false)))
$base = ([Uri]$indice).AbsoluteUri

# nome do arquivo, perfil, tela, o que tocar, largura, altura
$telas = @(
  @('boas-vindas', '', 'entrada', '', 1440, 900),
  @('inicio', 'Colaborador', 'c-inicio', '', 1440, 900),
  @('vaga-explicada', 'Colaborador', 'c-vaga-intel', '', 1440, 900),
  @('perfil', 'Colaborador', 'c-perfil', 'Meus dados', 1440, 900),
  @('lider-vaga', 'Líder', 'c-time', 'Vagas|Ver candidatos', 1440, 900),
  @('lider-area', 'Líder', 'c-area', '', 1440, 900),
  @('rh-visao-geral', 'Administrador', 'c-empresa', '', 1440, 900),
  @('rh-recrutamento', 'Administrador', 'c-rh-match', '', 1440, 900),
  @('ajuda', 'Colaborador', 'c-ajuda', '', 1440, 900),
  @('celular', 'Colaborador', 'c-inicio', '', 390, 844),
  @('fold8-fechado', 'Colaborador', 'c-inicio', '', 416, 657),
  @('fold8-aberto', 'Colaborador', 'c-inicio', '', 816, 616),
  @('fold8-ultra-fechado', 'Colaborador', 'c-inicio', '', 360, 840),
  @('fold8-ultra-aberto', 'Colaborador', 'c-inicio', '', 645, 715),
  @('tablet', 'Colaborador', 'c-inicio', '', 820, 1180)
)
$i = 0
foreach ($t in $telas) {
  $nome, $perfil, $tela, $tocar, $larg, $alt = $t
  $png = Join-Path $dest "$nome.png"
  $url = if ($perfil) { '{0}?perfil={1}&tela={2}&tocar={3}#entrada' -f $base, [Uri]::EscapeDataString($perfil), $tela, [Uri]::EscapeDataString($tocar) } else { "$base#$tela" }
  $i++
  # tela estreita: o navegador não abre janela menor que 500 px, então o produto é carregado numa moldura e a imagem é recortada
  $janela = $larg
  if ($larg -lt 1000) {
    $moldura = Join-Path $tmp "src/moldura$i.html"
    [IO.File]::WriteAllText($moldura, "<!doctype html><meta charset=utf-8><body style='margin:0'><iframe src='$($url.Replace("'", '%27').Replace('&', '&amp;'))' style='width:${larg}px;height:${alt}px;border:0;display:block'></iframe>")
    $url = ([Uri]$moldura).AbsoluteUri
    $janela = [Math]::Max($larg, 500)
  }
  $argumentos = @('--headless=new', '--disable-gpu', '--no-first-run', '--log-level=3', "--user-data-dir=$tmp/nav$i", '--hide-scrollbars', '--force-prefers-reduced-motion', "--window-size=$janela,$alt", '--virtual-time-budget=20000', "--screenshot=$png", $url)
  & $nav @argumentos 2>$null | Out-Null
  if ($janela -gt $larg) {
    Add-Type -AssemblyName System.Drawing
    $img = [Drawing.Bitmap]::FromFile($png)
    $corte = $img.Clone((New-Object Drawing.Rectangle 0, 0, $larg, $img.Height), $img.PixelFormat)
    $img.Dispose(); $corte.Save($png, [Drawing.Imaging.ImageFormat]::Png); $corte.Dispose()
  }
  "$nome.png"
}
