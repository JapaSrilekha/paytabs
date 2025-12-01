# PowerShell smoke tests for Banking POC

Write-Host "Running smoke tests against gateway: http://localhost:8081 and core: http://localhost:8082"

function Post($url, $body) {
    $json = $body | ConvertTo-Json -Depth 10
    Write-Host "POST $url -> $json"
    try {
        $r = curl -s -X POST $url -H "Content-Type: application/json" -d $json
        Write-Host "Response: $r`n"
    } catch {
        Write-Host "Error invoking $url: $_"
    }
}

# 1) Top-up valid card
Post "http://localhost:8081/transaction" @{ cardNumber = '4123456789012345'; pin = '1234'; amount = 100; type = 'topup' }

# 2) Withdraw valid card
Post "http://localhost:8081/transaction" @{ cardNumber = '4123456789012345'; pin = '1234'; amount = 50; type = 'withdraw' }

# 3) Unsupported range -> should be rejected by gateway
Post "http://localhost:8081/transaction" @{ cardNumber = '5123456789012345'; pin = '0000'; amount = 10; type = 'topup' }

# 4) Invalid PIN
Post "http://localhost:8081/transaction" @{ cardNumber = '4123456789012345'; pin = '9999'; amount = 10; type = 'topup' }

# 5) Withdraw too much (simulate insufficient funds)
Post "http://localhost:8081/transaction" @{ cardNumber = '4123456789012345'; pin = '1234'; amount = 99999; type = 'withdraw' }

Write-Host "Smoke tests finished. Check Admin dashboard at /admin/dashboard to see transactions, and System2 /transactions endpoints for logs."
