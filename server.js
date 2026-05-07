require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const crypto = require("crypto");
const { TableClient, AzureNamedKeyCredential } = require("@azure/data-tables");

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const tableName = process.env.AZURE_TABLE_NAME || "tasks";
const storageAccount = process.env.AZURE_STORAGE_ACCOUNT;
const storageKey = process.env.AZURE_STORAGE_KEY;

let localTasks = [
  {
    id: "sample-1",
    title: "Deploy this project to Azure",
    description: "Use the README steps to publish the app to Azure App Service.",
    status: "todo",
    createdAt: new Date().toISOString()
  }
];

function getTableClient() {
  if (!storageAccount || !storageKey) {
    return null;
  }

  const credential = new AzureNamedKeyCredential(storageAccount, storageKey);
  return new TableClient(
    `https://${storageAccount}.table.core.windows.net`,
    tableName,
    credential
  );
}

async function ensureTable() {
  const client = getTableClient();
  if (!client) return;
  try {
    await client.createTable();
  } catch (error) {
    if (error.statusCode !== 409) {
      throw error;
    }
  }
}

function toTask(entity) {
  return {
    id: entity.rowKey,
    title: entity.title,
    description: entity.description || "",
    status: entity.status,
    createdAt: entity.createdAt
  };
}

function validateTask(input) {
  const title = String(input.title || "").trim();
  const description = String(input.description || "").trim();
  const status = String(input.status || "todo").trim();

  if (!title) {
    return { error: "Task title is required." };
  }

  if (!["todo", "doing", "done"].includes(status)) {
    return { error: "Status must be todo, doing, or done." };
  }

  return { task: { title, description, status } };
}

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    storage: getTableClient() ? "azure-table-storage" : "local-memory"
  });
});

app.get("/api/tasks", async (req, res) => {
  try {
    const client = getTableClient();
    if (!client) {
      return res.json(localTasks);
    }

    const tasks = [];
    for await (const entity of client.listEntities({ queryOptions: { filter: "PartitionKey eq 'task'" } })) {
      tasks.push(toTask(entity));
    }

    tasks.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: "Could not load tasks." });
  }
});

app.post("/api/tasks", async (req, res) => {
  const result = validateTask(req.body);
  if (result.error) {
    return res.status(400).json({ error: result.error });
  }

  const task = {
    id: crypto.randomUUID(),
    ...result.task,
    createdAt: new Date().toISOString()
  };

  try {
    const client = getTableClient();
    if (!client) {
      localTasks.push(task);
      return res.status(201).json(task);
    }

    await client.createEntity({
      partitionKey: "task",
      rowKey: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      createdAt: task.createdAt
    });

    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ error: "Could not create task." });
  }
});

app.patch("/api/tasks/:id", async (req, res) => {
  const result = validateTask(req.body);
  if (result.error) {
    return res.status(400).json({ error: result.error });
  }

  try {
    const client = getTableClient();
    if (!client) {
      const task = localTasks.find((item) => item.id === req.params.id);
      if (!task) return res.status(404).json({ error: "Task not found." });
      Object.assign(task, result.task);
      return res.json(task);
    }

    const entity = await client.getEntity("task", req.params.id);
    const updated = {
      ...entity,
      title: result.task.title,
      description: result.task.description,
      status: result.task.status
    };
    await client.updateEntity(updated, "Replace");
    res.json(toTask(updated));
  } catch (error) {
    res.status(404).json({ error: "Task not found." });
  }
});

app.delete("/api/tasks/:id", async (req, res) => {
  try {
    const client = getTableClient();
    if (!client) {
      localTasks = localTasks.filter((item) => item.id !== req.params.id);
      return res.status(204).send();
    }

    await client.deleteEntity("task", req.params.id);
    res.status(204).send();
  } catch (error) {
    res.status(404).json({ error: "Task not found." });
  }
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

ensureTable()
  .catch((error) => {
    console.warn("Azure Table Storage is not ready yet:", error.message);
  })
  .finally(() => {
    app.listen(port, () => {
      console.log(`Azure Task Tracker running on port ${port}`);
    });
  });
