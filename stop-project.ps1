# Stop Project Script
# Kills processes listening on ports 5173 (Frontend), 5001 (Backend), 8081 (Metro)

$ports = @(5173, 5001, 8081)

foreach ($port in $ports) {
    $process = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
    if ($process) {
        $pid_to_kill = $process.OwningProcess
        Write-Host "Killing process $pid_to_kill on port $port"
        Stop-Process -Id $pid_to_kill -Force -ErrorAction SilentlyContinue
    } else {
        Write-Host "No process found on port $port"
    }
}

Write-Host "Project stopped."
