# PowerShell script to update room images
$headers = @{
    "apikey" = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im12cWRlamN2dnJtdGNuZXB2aXJ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjU3ODQxMzUsImV4cCI6MjA0MTM2MDEzNX0.0nWJRtPP5VZvKO-dT41Y4wCbY0V0Cge-FxgZzODvFgM"
    "Authorization" = "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im12cWRlamN2dnJtdGNuZXB2aXJ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjU3ODQxMzUsImV4cCI6MjA0MTM2MDEzNX0.0nWJRtPP5VZvKO-dT41Y4wCbY0V0Cge-FxgZzODvFgM"
    "Content-Type" = "application/json"
    "Prefer" = "return=minimal"
}

$baseUrl = "https://mvqdejcvvrmtcnepvirt.supabase.co/rest/v1/rooms"

# Update Desert Suite
$desertSuiteBody = @{
    images = @("https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=600&fit=crop&crop=center")
} | ConvertTo-Json

try {
    $response1 = Invoke-RestMethod -Uri "$baseUrl?name=eq.Desert Suite" -Method PATCH -Headers $headers -Body $desertSuiteBody
    Write-Host "Updated Desert Suite images successfully"
} catch {
    Write-Host "Error updating Desert Suite: $($_.Exception.Message)"
}

# Update Savanna Villa
$savannaVillaBody = @{
    images = @("https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&h=600&fit=crop&crop=center")
} | ConvertTo-Json

try {
    $response2 = Invoke-RestMethod -Uri "$baseUrl?name=eq.Savanna Villa" -Method PATCH -Headers $headers -Body $savannaVillaBody
    Write-Host "Updated Savanna Villa images successfully"
} catch {
    Write-Host "Error updating Savanna Villa: $($_.Exception.Message)"
}

# Update Oasis Room
$oasisRoomBody = @{
    images = @("https://images.unsplash.com/photo-1574362848149-11496d93a7c7?w=800&h=600&fit=crop&crop=center")
} | ConvertTo-Json

try {
    $response3 = Invoke-RestMethod -Uri "$baseUrl?name=eq.Oasis Room" -Method PATCH -Headers $headers -Body $oasisRoomBody
    Write-Host "Updated Oasis Room images successfully"
} catch {
    Write-Host "Error updating Oasis Room: $($_.Exception.Message)"
}

Write-Host "Room image update completed!"
