param(
  [string]$ResourceGroup = "rg-task-tracker",
  [string]$Location = "eastus",
  [string]$AppServicePlan = "plan-task-tracker",
  [string]$WebAppName,
  [string]$StorageAccount,
  [string]$TableName = "tasks"
)

if (-not $WebAppName) {
  $WebAppName = Read-Host "Enter a globally unique Azure Web App name"
}

if (-not $StorageAccount) {
  $StorageAccount = Read-Host "Enter a globally unique lowercase storage account name"
}

Write-Host "Creating Azure resources for Azure Task Tracker..."

az group create `
  --name $ResourceGroup `
  --location $Location

az storage account create `
  --name $StorageAccount `
  --resource-group $ResourceGroup `
  --location $Location `
  --sku Standard_LRS

$StorageKey = az storage account keys list `
  --account-name $StorageAccount `
  --resource-group $ResourceGroup `
  --query "[0].value" `
  --output tsv

az storage table create `
  --name $TableName `
  --account-name $StorageAccount `
  --account-key $StorageKey

az appservice plan create `
  --name $AppServicePlan `
  --resource-group $ResourceGroup `
  --sku B1 `
  --is-linux

az webapp create `
  --name $WebAppName `
  --resource-group $ResourceGroup `
  --plan $AppServicePlan `
  --runtime "NODE:20-lts"

az webapp config appsettings set `
  --name $WebAppName `
  --resource-group $ResourceGroup `
  --settings AZURE_STORAGE_ACCOUNT=$StorageAccount AZURE_STORAGE_KEY=$StorageKey AZURE_TABLE_NAME=$TableName

az webapp up `
  --name $WebAppName `
  --resource-group $ResourceGroup `
  --runtime "NODE:20-lts"

Write-Host "Deployment complete."
Write-Host "App URL: https://$WebAppName.azurewebsites.net"
