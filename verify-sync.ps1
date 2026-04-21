# ERP System Synchronization Verifier
# Runs the live database integration tests and displays results

Write-Host "--- 🚀 Starting ERP System Synchronization Verification ---" -ForegroundColor Cyan
Write-Host "Ensure that http://localhost:5257/api is accessible." -ForegroundColor Yellow

# Run the specific integration test
npx vitest run src/test/SystemSync.test.ts --reporter=verbose

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n✅ SUCCESS: Frontend-Backend-DB synchronization is verified." -ForegroundColor Green
    Write-Host "The system is correctly fetching, creating, updating, and deleting live data." -ForegroundColor Green
} else {
    Write-Host "`n❌ FAILURE: Synchronization check failed." -ForegroundColor Red
    Write-Host "Please check if the API is running and the database is reachable." -ForegroundColor Red
}
