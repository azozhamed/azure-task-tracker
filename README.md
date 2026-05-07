# Azure Task Tracker

Azure Task Tracker is a complete cloud project you can submit, demo, and explain. It is a task board web app with a Node.js/Express backend, a browser frontend, and optional Azure Table Storage persistence.

## What This Project Uses

- Azure App Service to host the web app
- Azure Storage Table to store tasks in the cloud
- Node.js and Express for the API
- HTML, CSS, and JavaScript for the frontend

## Features

- Create tasks
- Move tasks between To do, Doing, and Done
- Delete tasks
- Run locally without Azure credentials
- Store data in Azure when storage settings are configured

## Project Structure

```text
azure-task-tracker/
  public/
    app.js
    index.html
    styles.css
  .env.example
  .gitignore
  package.json
  README.md
  server.js
```

## Run Locally

Install dependencies:

```bash
npm install
```

Start the app:

```bash
npm start
```

Open this URL:

```text
http://localhost:3000
```

Without Azure settings, the app uses temporary memory storage. That is useful for testing, but tasks reset when the server restarts.

## Deploy Quickly With PowerShell

You can deploy from Windows PowerShell if Azure CLI is installed:

```powershell
az login
.\scripts\deploy-azure.ps1 -WebAppName "task-tracker-yourname" -StorageAccount "tasktrackeryourname123"
```

The script creates the resource group, storage account, table, App Service plan, web app, app settings, and then deploys the project.

## Create Azure Resources

Install and sign in to the Azure CLI first:

```bash
az login
```

Set your names. Storage account names must be globally unique and only use lowercase letters and numbers.

```bash
RESOURCE_GROUP=rg-task-tracker
LOCATION=eastus
APP_SERVICE_PLAN=plan-task-tracker
WEB_APP_NAME=task-tracker-yourname
STORAGE_ACCOUNT=tasktrackeryourname123
TABLE_NAME=tasks
```

Create the resource group:

```bash
az group create --name $RESOURCE_GROUP --location $LOCATION
```

Create the storage account:

```bash
az storage account create \
  --name $STORAGE_ACCOUNT \
  --resource-group $RESOURCE_GROUP \
  --location $LOCATION \
  --sku Standard_LRS
```

Get the storage key:

```bash
STORAGE_KEY=$(az storage account keys list \
  --account-name $STORAGE_ACCOUNT \
  --resource-group $RESOURCE_GROUP \
  --query "[0].value" \
  --output tsv)
```

Create the table:

```bash
az storage table create \
  --name $TABLE_NAME \
  --account-name $STORAGE_ACCOUNT \
  --account-key $STORAGE_KEY
```

Create the App Service plan:

```bash
az appservice plan create \
  --name $APP_SERVICE_PLAN \
  --resource-group $RESOURCE_GROUP \
  --sku B1 \
  --is-linux
```

Create the web app:

```bash
az webapp create \
  --name $WEB_APP_NAME \
  --resource-group $RESOURCE_GROUP \
  --plan $APP_SERVICE_PLAN \
  --runtime "NODE:20-lts"
```

Configure Azure environment variables:

```bash
az webapp config appsettings set \
  --name $WEB_APP_NAME \
  --resource-group $RESOURCE_GROUP \
  --settings AZURE_STORAGE_ACCOUNT=$STORAGE_ACCOUNT AZURE_STORAGE_KEY=$STORAGE_KEY AZURE_TABLE_NAME=$TABLE_NAME
```

Deploy the project:

```bash
az webapp up \
  --name $WEB_APP_NAME \
  --resource-group $RESOURCE_GROUP \
  --runtime "NODE:20-lts"
```

Open the deployed site:

```bash
az webapp browse --name $WEB_APP_NAME --resource-group $RESOURCE_GROUP
```

## Presentation Script

Use this short explanation for class:

> My project is an Azure-hosted task tracker. The frontend lets users create, update, and delete tasks. The backend is a Node.js Express API deployed to Azure App Service. For cloud storage, the app connects to Azure Table Storage, so tasks can persist after the app restarts. If Azure credentials are not configured, the app still runs locally using memory storage for development.

## API Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Shows whether the app is using Azure storage or local memory |
| GET | `/api/tasks` | Lists all tasks |
| POST | `/api/tasks` | Creates a task |
| PATCH | `/api/tasks/:id` | Updates a task |
| DELETE | `/api/tasks/:id` | Deletes a task |

## Clean Up Azure Resources

To avoid charges, delete the resource group when you are done:

```bash
az group delete --name $RESOURCE_GROUP --yes --no-wait
```
