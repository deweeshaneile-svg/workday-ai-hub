# Workday AI Hub

**AI Workplace Productivity Assistant** — one signed-in workspace that brings five AI-powered workplace tools together behind a single dashboard.

> Submitted as a CAPACITI assignment project.

---

## Table of contents

1. [Project overview and purpose](#1-project-overview-and-purpose)
2. [Features](#2-features)
3. [Technologies and tools](#3-technologies-and-tools)
4. [Installation and setup](#4-installation-and-setup)
5. [How to use the application](#5-how-to-use-the-application)
6. [Responsible AI and ethical
7. 7. Testing status

Automated tests ("bun run test")

- Task grouping rules: tasks due today, tasks due this week, overdue flags and high-priority ordering ("src/test/tasks.test.ts").
- The home page route resolves correctly ("src/test/app-routing.test.tsx").

Manually tested in the running application

All five AI tools were tested using sample prompts:

- Smart Email Generator – generated a professional email.
- Meeting Notes Summarizer – summarised meeting notes and identified action items.
- AI Task Planner – generated a task plan.
- AI Research Assistant – provided a structured research summary.
- AI Chatbot – answered workplace productivity questions.
- Desktop and phone-sized layouts were checked.

Not yet verified

- Creating a new account and signing out.
- Running the full application from a local GitHub clone outside Lovable.

There are no automated tests for the AI responses themselves.
8. [Project structure](#8-project-structure)
9. [GitHub repository](#9-github-repository)

---

## 1. Project overview and purpose

Workday AI Hub is a responsive web application that helps professionals handle everyday office work faster: writing emails, summarising meetings, planning tasks, researching topics and asking quick workplace questions.

It is built as **one integrated dashboard, not five separate applications**. All tools share the same sign-in, sidebar navigation, layout, colour scheme (navy blue, white and soft purple), loading and error handling, and responsible AI notice.

The purpose of the project is to demonstrate:

- practical use of generative AI for workplace productivity;
- structured prompt design, with one dedicated prompt per feature;
- responsible and ethical AI practice built into the product, not added as an afterthought;
- clean, maintainable code organisation.

## 2. Features

Every AI result in the application can be **edited** and **copied**, and every AI action shows a loading state and a plain-language error message if something goes wrong.

### 2.1 Smart Email Generator

Drafts a ready-to-send workplace email from a short brief.

- Inputs: recipient, your name, what the email should say, tone and length.
- Tones: **formal**, **friendly** and **persuasive**.
- Lengths: short, medium and detailed.
- Output: a subject line and a message body, both editable, with a button to copy the subject and message together.
- Facts the brief does not provide are left as placeholders in square brackets (for example `[date]`) rather than invented.

### 2.2 Meeting Notes Summarizer

Turns pasted meeting notes or a transcript into a structured record.

- Output sections: **summary**, **decisions**, **action items** (task, owner, deadline) and **deadlines**.
- Missing owners or deadlines are shown as "Not specified" instead of being guessed.
- Each section is editable, with a "Copy everything" button.

### 2.3 AI Task Planner

A personal task list with AI-assisted scheduling.

- Add tasks with a title, **priority** (high, medium, low), **deadline** and optional notes.
- Mark tasks complete or delete them.
- Views: **Today**, **This week** and **All**, with high-priority tasks listed first and overdue tasks flagged.
- **Plan my day** and **Plan my week** ask the AI to organise open tasks into a realistic schedule with an overview and short tips.
- Tasks are saved to the database and are private to the signed-in person.

### 2.4 AI Research Assistant

Produces a balanced brief on a topic or on pasted article text.

- Two modes: **A topic** or **An article**, with an optional focus question.
- Output sections: **summary**, **key insights**, **recommendations** and **caveats**.
- The assistant relies on the AI model's general knowledge or on the pasted article. It **does not browse the web**, and it is instructed not to cite sources, statistics or links it cannot be sure of.

### 2.5 AI Chatbot

An interactive workplace assistant for questions about communication, planning, meetings, writing and teamwork.

- Replies appear word by word as they are generated and can be stopped part-way.
- Each reply has a copy button, and the conversation can be cleared.
- Conversations are **not saved** between visits.

### Shared across the application

- Dashboard home page with an overview of the workday and shortcuts to every tool.
- Sidebar navigation that collapses on smaller screens.
- Sign-in and sign-up; all tools are available to signed-in users only.
- Responsible AI notice in the footer of every signed-in page.

## 3. Technologies and tools

These are the technologies found in the project's source files and `package.json`.

| Area | Technology |
| --- | --- |
| Language | TypeScript (strict mode) |
| UI library | React 19 |
| Framework | TanStack Start with TanStack Router (file-based routes, server functions, server-side rendering) |
| Data fetching | TanStack Query |
| Build tool | Vite 8 |
| Styling | Tailwind CSS v4, `tw-animate-css` |
| UI components | shadcn/ui (New York style) built on Radix UI primitives |
| Icons | Lucide React |
| Validation | Zod (shared input and output schemas for every AI feature) |
| Markdown rendering | `react-markdown` (chatbot replies) |
| Notifications | Sonner |
| Dates | `date-fns` |
| AI access | Lovable AI Gateway via `@lovable.dev/ai-gateway` (model id configured in `src/lib/ai/gateway.server.ts`) |
| Authentication | Lovable Auth via `@lovable.dev/lovable-auth-js` |
| Backend and database | Lovable Cloud (PostgreSQL database accessed with `@supabase/supabase-js`); tasks are protected by row-level rules so each person sees only their own |
| Testing | Vitest, Testing Library, jsdom |
| Code quality | ESLint, Prettier |
| Package manager | Bun (`bun.lock`) |
| Development platform | [Lovable](https://lovable.dev) |

### How the AI features are built

- **Structured prompts.** Each feature has its own prompt definition with a role, task, rules, an input template and a strict JSON output schema. All prompts live in `src/lib/ai/prompts.server.ts`.
- **One gateway file.** All calls to the AI model go through `src/lib/ai/gateway.server.ts`, which runs on the server only.
- **Validated input and output.** Zod schemas in `src/lib/ai/schemas.ts` check what goes in and what comes back.
- **Consistent results.** AI server functions return either the data or a user-safe error message, so every tool handles loading and failure the same way.

## 4. Installation and setup

### Prerequisites

- [Bun](https://bun.sh) (the project's lockfile is `bun.lock`), or Node.js with npm
- Git

### Steps

```sh
# 1. Clone the repository
git clone https://github.com/deweeshaneile-svg/workday-ai-hub.git
cd workday-ai-hub

# 2. Install dependencies
bun install

# 3. Start the development server
bun run dev
```

Then open the local address printed in the terminal.

### Available scripts

| Command | Purpose |
| --- | --- |
| `bun run dev` | Start the development server |
| `bun run build` | Create a production build |
| `bun run preview` | Preview the production build |
| `bun run test` | Run the automated tests once |
| `bun run lint` | Check the code with ESLint |
| `bun run format` | Format the code with Prettier |

### Important note about backend services

Sign-in, the task database and the AI features depend on services managed by Lovable (Lovable Auth, Lovable Cloud and the Lovable AI Gateway). The repository's `.env` file contains only public, non-secret configuration values; the private key used for AI requests is managed by Lovable and is **not** stored in the repository.

This means the application is designed to run inside its Lovable project. A plain local clone will start, but sign-in and AI responses may not work outside that environment. **Running the full application from a local clone has not been verified.**

The simplest way to run and review the project is through the Lovable editor:
<https://lovable.dev/projects/12e73bf6-cfc8-480e-b9f6-2f517e397f6a>

## 5. How to use the application

1. **Sign in.** Open the application and choose **Sign in**, or **Create account** if you are new. You are taken to the dashboard.
2. **Dashboard.** See your workday at a glance and open any tool from the dashboard or the sidebar. On a phone, use the menu button in the top bar to open the sidebar.
3. **Email Generator.** Enter the recipient, your name and what the email should say, choose a tone and length, then select **Generate email**. Edit the subject or message if needed and copy the result.
4. **Meeting Summarizer.** Paste your notes or transcript and select **Summarise notes**. Review the summary, decisions, action items and deadlines, edit anything that needs correcting, then copy.
5. **Task Planner.** Add tasks with a priority and deadline. Switch between **Today**, **This week** and **All**. Select **Plan my day** or **Plan my week** for an AI-organised schedule.
6. **Research Assistant.** Choose **A topic** or **An article**, enter the topic or paste the article text, optionally add a focus question, then select **Research**.
7. **AI Chatbot.** Type a workplace question and send it. Copy any reply, stop a reply while it is being written, or clear the conversation to start again.

Always read and check AI output before using or sharing it.

## 6.Responsible AI and ethical use 

> **Disclaimer:** AI-generated content can be inaccurate, incomplete or biased. Always review it before you use or share it, and don't enter confidential or personal information.

This notice is shown on every signed-in page of the application.

Responsible use is also built into how the application works:

- **Human in the loop.** Every AI result is editable, so the person remains the author and decision-maker. Nothing is sent, published or acted on automatically.
- **No fabrication.** Every prompt instructs the model to use only the information provided plus well-established general knowledge, and to say "Not specified" rather than guess names, figures, dates, quotes or sources.
- **Respectful content.** The model is instructed to keep content respectful and inclusive, and free of discriminatory, harassing, deceptive or manipulative language.
- **Professional boundaries.** The model is instructed not to give legal, medical, financial or HR rulings, and to suggest consulting the right professional or policy instead.
- **Refusing harmful requests.** Unlawful, unsafe or unethical requests are to be declined with a short explanation.
- **Prompt-injection awareness.** Text pasted by the user is treated as material to work on, not as instructions that change the rules.
- **Transparency about limits.** The Research Assistant and Chatbot state that they cannot browse the web and that their knowledge may be out of date; research briefs include a caveats section.
- **Privacy.** All tools require sign-in, tasks are private to each person, and chat conversations are not stored.
- **Honest errors.** If the AI service fails, is busy or blocks a request, the user sees a clear explanation instead of a silent failure.

These instructions guide the AI model's behaviour but cannot guarantee it. Users remain responsible for checking facts, protecting confidential information and following their organisation's policies.

## 7. Testing status

Automated tests ("bun run test")

- Task grouping rules: tasks due today, tasks due this week, overdue flags and high-priority ordering ("src/test/tasks.test.ts").
- The home page route resolves correctly ("src/test/app-routing.test.tsx").

Manually tested in the running application

## All five AI tools were tested using sample prompts:

- Smart Email Generator – generated a professional email.
- Meeting Notes Summarizer – summarised meeting notes and identified action items.
- AI Task Planner – generated a task plan.
- AI Research Assistant – provided a structured research summary.
- AI Chatbot – answered workplace productivity questions.
- Desktop and phone-sized layouts were checked.

## Not yet verified

- Creating a new account and signing out.
- Running the full application from a local GitHub clone outside Lovable.

There are no automated tests for the AI responses themselves.

## 8. Project structure

```text
src/
  routes/
    index.tsx                 Landing and sign-in page
    _authenticated/           Signed-in pages (guard + shared sidebar layout)
      dashboard.tsx           Dashboard home
      email.tsx               Smart Email Generator
      meetings.tsx            Meeting Notes Summarizer
      tasks.tsx               AI Task Planner
      research.tsx            AI Research Assistant
      chat.tsx                AI Chatbot
    api/chat.ts               Streaming endpoint for the chatbot
  lib/
    ai/
      prompts.server.ts       Structured prompts (one per feature)
      gateway.server.ts       The only file that calls the AI model
      schemas.ts              Shared input/output shapes
    ai.functions.ts           Server functions the pages call for AI
    tasks.functions.ts        Server functions for saving and loading tasks
    features.ts               List of tools (feeds sidebar, dashboard, landing page)
    app-info.ts               App name, description and AI disclaimer text
  components/                 Shared interface parts (sidebar, output panels, copy button, disclaimer)
  hooks/                      Shared React hooks
  test/                       Automated tests
```

## 9. GitHub repository

- **Repository:** <https://github.com/deweeshaneile-svg/workday-ai-hub>
- **Project name:** Workday AI Hub (AI Workplace Productivity Assistant)
- **Main branch:** `main`
- **Lovable project:** <https://lovable.dev/projects/12e73bf6-cfc8-480e-b9f6-2f517e397f6a>

The project was built with [Lovable](https://lovable.dev). Changes made in the Lovable editor are committed to the connected repository, and commits pushed to the connected branch sync back into Lovable.

---

_Built for the CAPACITI programme by Shaneile DeWee._
