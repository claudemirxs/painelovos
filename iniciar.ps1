$ErrorActionPreference='Stop'
$root=Join-Path (Get-Location).Path 'public'
$types=@{'.html'='text/html; charset=utf-8';'.js'='application/javascript; charset=utf-8';'.css'='text/css; charset=utf-8';'.webp'='image/webp'}
$files=@{'/'=(Join-Path $root 'index.html')}
Get-ChildItem (Join-Path $root 'assets') -File | ForEach-Object {
 if($types.ContainsKey($_.Extension)){$files['/assets/'+$_.Name]=$_.FullName}
}
$server=[Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback,3000)
$server.ExclusiveAddressUse=$true
try{$server.Start()}catch{Write-Host 'Porta 3000 indisponivel. Feche o outro programa e tente novamente.';exit 1}
try{
 Write-Host 'Painel Irmaos Ovos - http://localhost:3000/ - deixe esta janela aberta.'
 Start-Process 'http://localhost:3000/'
 while($true){
 $client=$server.AcceptTcpClient()
 try{
 $client.ReceiveTimeout=2000
 $stream=$client.GetStream()
 $reader=[IO.StreamReader]::new($stream)
 $line=$reader.ReadLine()
 if($line -notmatch '^GET (/[^ ?]*)[^ ]* HTTP/1\.[01]$'){continue}
 $path=$Matches[1]
 $valid=$false
 for($i=0;$i -lt 80;$i++){
 $h=$reader.ReadLine()
 if(!$h){break}
 if($h -match '^Host: localhost:3000$'){$valid=$true}
 }
 if(!$valid -or !$files.ContainsKey($path)){continue}
 $body=[IO.File]::ReadAllBytes($files[$path])
 $mime=$types[[IO.Path]::GetExtension($files[$path])]
 $header="HTTP/1.1 200 OK`r`nContent-Type: $mime`r`nCache-Control: no-store`r`nReferrer-Policy: no-referrer`r`nX-Frame-Options: DENY`r`nContent-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src https://caxfixzfqpuljymfimny.supabase.co; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`r`nContent-Length: $($body.Length)`r`nConnection: close`r`n`r`n"
 $bytes=[Text.Encoding]::ASCII.GetBytes($header)
 $stream.Write($bytes,0,$bytes.Length)
 $stream.Write($body,0,$body.Length)
 }catch{}finally{$client.Close()}
 }
}finally{$server.Stop()}
