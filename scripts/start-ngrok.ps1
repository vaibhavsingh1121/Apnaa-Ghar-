Param(
  [int]$Port = 3000
)

if (-not (Get-Command ngrok -ErrorAction SilentlyContinue)) {
  Write-Error "ngrok not found. Download from https://ngrok.com/download and add to PATH."
  exit 1
}

Write-Host "Starting ngrok on port $Port..."
ngrok http $Port
