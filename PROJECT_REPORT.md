# Azure Task Tracker Project Report

## Project Title

Azure Task Tracker

## Project Overview

Azure Task Tracker is a cloud-hosted task management web application. Users can create tasks, organize them by status, update their progress, and delete completed or unwanted tasks.

The project demonstrates how a full web application can use Microsoft Azure for hosting and cloud data storage.

## Problem Statement

Many teams need a simple way to track work. This project solves that problem by providing a lightweight task board that stores task information in the cloud.

## Objectives

- Build a working web app with a frontend and backend
- Deploy the app using Azure App Service
- Store data using Azure Table Storage
- Provide API endpoints for task management
- Make the app easy to run locally and in the cloud

## Azure Services Used

### Azure App Service

Azure App Service hosts the Node.js web application. It runs the Express server and serves the frontend files to users.

### Azure Table Storage

Azure Table Storage stores task records. Each task includes an ID, title, description, status, and creation date.

## System Architecture

```mermaid
flowchart LR
  User["User Browser"] --> Frontend["HTML/CSS/JavaScript Frontend"]
  Frontend --> API["Node.js Express API on Azure App Service"]
  API --> Storage["Azure Table Storage"]
```

## Main Features

- Add new tasks
- View tasks in three columns: To do, Doing, and Done
- Change task status
- Delete tasks
- Show whether the app is using Azure storage or local memory

## API Design

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/health` | Checks app and storage status |
| GET | `/api/tasks` | Gets all tasks |
| POST | `/api/tasks` | Creates a new task |
| PATCH | `/api/tasks/:id` | Updates a task |
| DELETE | `/api/tasks/:id` | Deletes a task |

## How Data Is Stored

When Azure storage settings are configured, each task is saved as an entity in Azure Table Storage.

The table uses:

- `partitionKey`: `task`
- `rowKey`: unique task ID
- `title`: task title
- `description`: task description
- `status`: task status
- `createdAt`: creation timestamp

When Azure storage settings are not configured, the app uses temporary local memory. This makes local testing easier.

## Security Notes

The storage key is not written into the source code. It is stored as an Azure App Service application setting. The `.env.example` file shows the required environment variables without exposing real secrets.

## Testing Plan

1. Start the app locally with `npm start`.
2. Open `http://localhost:3000`.
3. Create a task and check that it appears on the board.
4. Move the task between statuses.
5. Delete the task.
6. Deploy to Azure.
7. Repeat the same tests on the Azure website URL.

## Conclusion

This project shows how to build and deploy a complete web application using Azure. It combines a frontend, backend API, cloud hosting, and cloud storage in one working system.
