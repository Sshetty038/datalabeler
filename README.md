# DataLabeler

A team-based dataset annotation tool. A **manager** uploads raw text items, and **annotators**
label them (Positive / Negative / Neutral) one at a time to build a training dataset — the same
workflow real ML teams use before any model gets trained.

## Stack
- **Frontend:** React (Vite) + React Router
- **Backend:** Node.js + Express
- **Database:** MongoDB (via Mongoose)

## How the pieces map to an AI pipeline
| Concept | Where it lives |
|---|---|
| Raw unlabeled data | `DataPoint.rawText`, uploaded via Manager view |
| Human-in-the-loop labeling | Annotator view, one item at a time |
| Training-ready dataset | All `DataPoint` docs where `label !== null` |
| Efficient retrieval at scale | Indexed query in `GET /api/datasets/:id/next` — never loads the full collection |

## Project structure
```
datalabeler/
  backend/
    models/        Mongoose schemas: User, Dataset, DataPoint
    routes/         auth.js, datasets.js, datapoints.js
    server.js        Express app entry point
  frontend/
    src/
      pages/          Login, ManagerView, AnnotatorView
      components/     ProgressBar
      api.js           fetch wrapper for the backend
```

---

## 1. Prerequisites

- **Node.js** v18+ — check with `node -v`
- **MongoDB** — either:
  - Install locally ([macOS/Windows/Linux instructions](https://www.mongodb.com/docs/manual/installation/)), or
  - Use a free **MongoDB Atlas** cluster (no local install needed) — https://www.mongodb.com/cloud/atlas/register

---

## 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and set `MONGODB_URI`:
- Local Mongo: `mongodb://localhost:27017/datalabeler` (already the default)
- Atlas: paste the connection string Atlas gives you, e.g.
  `mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/datalabeler`

Run the server:
```bash
npm run dev
```
You should see:
```
Connected to MongoDB
Server running on http://localhost:5000
```

Verify it's alive: open `http://localhost:5000/api/health` in a browser — you should see `{"status":"ok"}`.

---

## 3. Frontend setup

Open a **second terminal** (leave the backend running):

```bash
cd frontend
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

---

## 4. Using the app

1. **Log in** as a manager (pick any username, choose "Manager").
2. Create a dataset (e.g. "Customer Reviews").
3. Paste raw text, one item per line, and upload.
4. **Log out**, log back in as a different username with role "Annotator".
5. Pick the dataset — you'll see one text item at a time. Click Positive / Negative / Neutral
   and the next item loads automatically.
6. Log back in as the manager to watch the progress bar fill up.

---

## 5. How the backend queries work (the important part)

The spec requires pulling the "next unlabeled datapoint" *without* scanning the whole
collection. This is done with:

```js
DataPoint.findOne({ datasetId: id, label: null }).sort({ _id: 1 })
```

combined with a **compound index** defined in `models/DataPoint.js`:

```js
dataPointSchema.index({ datasetId: 1, label: 1 });
```

MongoDB uses this index to jump directly to matching documents instead of reading every
document in the collection — this stays fast even with millions of rows.

> **Extension idea:** with multiple annotators working the same dataset simultaneously, two
> people could be served the same item. A `findOneAndUpdate` "claim" step (marking a
> `claimedBy`/`claimedAt` field atomically) would prevent that — a great next feature to add.

---

## 6. Push this project to GitHub

Run these from the `datalabeler` root folder:

```bash
cd datalabeler
git init
git add .
git commit -m "Initial commit: DataLabeler app"
```

Then create a new **empty** repository on GitHub (no README/gitignore, so it doesn't conflict):
1. Go to https://github.com/new
2. Name it `datalabeler` (or anything you like), leave it empty, click **Create repository**.
3. GitHub will show you a remote URL like `https://github.com/<your-username>/datalabeler.git`.

Connect and push:
```bash
git branch -M main
git remote add origin https://github.com/<your-username>/datalabeler.git
git push -u origin main
```

Refresh the GitHub page — your code is now live there.

**Important:** `.env` is in `.gitignore` so your MongoDB credentials never get pushed. Anyone
cloning your repo copies `.env.example` to `.env` and fills in their own connection string.

---

## 7. Possible next steps (good learning extensions)
- Add password-based auth (bcrypt + JWT) instead of the simplified login.
- Add a "claim" lock so concurrent annotators never see the same item.
- Export a labeled dataset as CSV/JSON for actually training a model.
- Add inter-annotator agreement (require 2 people to agree before a label is "final").
- Add pagination/infinite scroll to a "review all labeled items" screen for the manager.
