$ErrorActionPreference = "Stop"

$root = [System.IO.Path]::GetFullPath($PSScriptRoot)
$rootPrefix = $root.TrimEnd([System.IO.Path]::DirectorySeparatorChar) + [System.IO.Path]::DirectorySeparatorChar
$port = $null

foreach ($candidatePort in (5500..5510)) {
  $probe = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $candidatePort)
  try {
    $probe.Start()
    $probe.Stop()
    $port = $candidatePort
    break
  } catch [System.Net.Sockets.SocketException] {
    try {
      $request = [System.Net.WebRequest]::Create("http://127.0.0.1:$candidatePort/index.html")
      $request.Timeout = 1500
      $response = $request.GetResponse()
      $reader = [System.IO.StreamReader]::new($response.GetResponseStream())
      $page = $reader.ReadToEnd()
      $reader.Close()
      $response.Close()

      if ($page -match "<title>Electrical Wiring Studio") {
        Write-Host "Wiring Studio sudah aktif di http://127.0.0.1:$candidatePort/index.html"
        exit 0
      }
    } catch [System.Net.WebException] {
    }
  }
}

if ($null -eq $port) {
  throw "Port 5500 sampai 5510 sedang digunakan. Tutup server lokal lain atau periksa port tersebut."
}

$listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $port)

try {
  $listener.Start()
  Write-Host "Wiring Studio: http://127.0.0.1:$port/index.html"
  Write-Host "Server lokal read-only. Tekan Ctrl+C untuk berhenti."

  while ($true) {
    $client = $listener.AcceptTcpClient()
    try {
      $stream = $client.GetStream()
      $reader = [System.IO.StreamReader]::new($stream, [System.Text.Encoding]::ASCII, $false, 1024, $true)
      $requestLine = $reader.ReadLine()
      if (-not $requestLine) { continue }

      $requestParts = $requestLine.Split(" ", 3)
      if ($requestParts.Length -lt 2) { continue }
      $method = $requestParts[0].ToUpperInvariant()
      $requestPath = $requestParts[1].Split("?")[0]
      while ($reader.ReadLine() -ne "") { }

      $status = "200 OK"
      $contentType = "application/octet-stream"
      $body = [byte[]]@()

      if ($method -notin @("GET", "HEAD")) {
        $status = "405 Method Not Allowed"
        $contentType = "text/plain; charset=utf-8"
        $body = [System.Text.Encoding]::UTF8.GetBytes("Method not allowed")
      } else {
        $relativePath = [System.Uri]::UnescapeDataString($requestPath.TrimStart("/")).Replace("/", [System.IO.Path]::DirectorySeparatorChar)
        if ([string]::IsNullOrWhiteSpace($relativePath)) { $relativePath = "index.html" }
        $filePath = [System.IO.Path]::GetFullPath([System.IO.Path]::Combine($root, $relativePath))

        if (-not $filePath.StartsWith($rootPrefix, [System.StringComparison]::OrdinalIgnoreCase) -or
            -not [System.IO.File]::Exists($filePath)) {
          $status = "404 Not Found"
          $contentType = "text/plain; charset=utf-8"
          $body = [System.Text.Encoding]::UTF8.GetBytes("Not found")
        } else {
          switch ([System.IO.Path]::GetExtension($filePath).ToLowerInvariant()) {
            ".html" { $contentType = "text/html; charset=utf-8" }
            ".css"  { $contentType = "text/css; charset=utf-8" }
            ".js"   { $contentType = "text/javascript; charset=utf-8" }
            ".mjs"  { $contentType = "text/javascript; charset=utf-8" }
            ".json" { $contentType = "application/json; charset=utf-8" }
            ".svg"  { $contentType = "image/svg+xml" }
            ".png"  { $contentType = "image/png" }
            ".jpg"  { $contentType = "image/jpeg" }
            ".jpeg" { $contentType = "image/jpeg" }
          }
          $body = [System.IO.File]::ReadAllBytes($filePath)
        }
      }

      $header = "HTTP/1.1 $status`r`nContent-Type: $contentType`r`nContent-Length: $($body.Length)`r`nCache-Control: no-store`r`nConnection: close`r`n`r`n"
      $headerBytes = [System.Text.Encoding]::ASCII.GetBytes($header)
      $stream.Write($headerBytes, 0, $headerBytes.Length)
      if ($method -ne "HEAD" -and $body.Length -gt 0) {
        $stream.Write($body, 0, $body.Length)
      }
      $stream.Flush()
    } catch {
      Write-Warning "Permintaan gagal: $($_.Exception.Message)"
    } finally {
      $client.Close()
    }
  }
} finally {
  $listener.Stop()
}
