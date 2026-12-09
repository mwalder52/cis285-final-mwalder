# Feature plan: Expense Tags

**Repository:** `mwalder52/cis285-final-mwalder`  
**Branch reviewed:** `feature/mwalder-final`  
**Feature:** Expense Tags  
**Status:** Implemented and validated.

## 1. Existing system (Part A)

### Architecture

**Diagram:** [`design/final/architecture.puml`](architecture.puml)

The existing Spliit application is a Next.js application with a React presentation layer, a tRPC API layer, shared application logic in `src/lib/`, and PostgreSQL persistence through Prisma. The browser navigates Next.js App Router pages and layouts under `src/app/`, which render the React views and components. Client-side views use the tRPC React client in `src/trpc/client.tsx` and TanStack Query to issue queries and mutations to the tRPC HTTP route at `/api/trpc`. The route dispatches requests through the tRPC infrastructure and routers under `src/trpc/routers/`; the group expense router exposes list, get, create, update, and delete operations. Expense procedures use Zod schemas from `src/lib/schemas.ts` and delegate data operations to functions in `src/lib/api.ts`. Those functions use the shared Prisma singleton in `src/lib/prisma.ts`, which creates the Prisma Client with the PostgreSQL adapter and connects to the PostgreSQL database. The architecture diagram also records supporting direct Next.js routes, shared balance/statistics/recurrence logic, and the Prisma schema as the source for the generated client.

### Data model

**Diagram:** [`design/final/data-model.puml`](data-model.puml)

The existing Prisma schema defines eight models: `Group`, `Participant`, `Expense`, `ExpensePaidFor`, `Category`, `ExpenseDocument`, `RecurringExpenseLink`, and `Activity`. A Group owns its Participants, Expenses, and Activities. Each Expense belongs to a Group, has a required paying Participant, can have an optional Category, and has related `ExpensePaidFor` rows that associate the expense with participants and their share values. An Expense can also have related documents and an optional recurring-expense link. Activities belong to a Group and record an activity type plus optional participant/expense identifiers and descriptive data. The schema defines the `SplitMode`, `RecurrenceRule`, and `ActivityType` enums. Before this feature, the `Expense` model did not contain tags; the implementation adds a `tags` scalar list. The data-model diagram is updated to show the current schema.

### Request trace: add an expense (current implementation)

1. **Page route — `src/app/groups/[groupId]/expenses/create/page.tsx`:** the Next.js route renders `CreateExpenseForm` and supplies the group ID and runtime feature flags.
2. **Create wrapper — `src/app/groups/[groupId]/expenses/create-expense-form.tsx`:** loads the group with `trpc.groups.get.useQuery()`, loads categories with `trpc.categories.list.useQuery()`, creates the `trpc.groups.expenses.create.useMutation()` mutation, and passes an `onSubmit` callback to `ExpenseForm`.
3. **Shared form — `src/app/groups/[groupId]/expenses/expense-form.tsx`:** builds the React Hook Form instance using `zodResolver(expenseFormSchema)`; on submit it invokes the callback supplied by the create wrapper.
4. **tRPC procedure — `src/trpc/routers/groups/expenses/create.procedure.ts`:** validates `groupId`, `expenseFormValues` (using `expenseFormSchema`), optional `participantId`, and optional `expenseId`; then calls `createExpense()`.
5. **Shared data operation — `src/lib/api.ts`:** `createExpense()` verifies the group and participant IDs, logs the create activity, and calls `prisma.expense.create()` with the expense and its related records.
6. **Persistence:** Prisma Client sends the insert to PostgreSQL. The procedure returns the created expense ID; the wrapper invalidates the expense and statistics queries and navigates back to the group page.

**Current request path:** Next.js create page → `CreateExpenseForm` → shared `ExpenseForm` submit callback → tRPC `create` procedure → `createExpense()` in `src/lib/api.ts` → `prisma.expense.create()` → PostgreSQL.

The edit flow uses `src/app/groups/[groupId]/expenses/edit-expense-form.tsx`, the same shared `ExpenseForm`, `src/trpc/routers/groups/expenses/update.procedure.ts`, and `updateExpense()` in `src/lib/api.ts`.

## 2. Existing code I will change

The following files are the expected implementation touchpoints. The exact changes should be confirmed against the branch when implementation begins.

| File | Responsibility and expected change |
| --- | --- |
| `prisma/schema.prisma` | Defines the database models. Add a `tags` scalar-list field to `Expense`. |
| `prisma/migrations/<generated>_add_expense_tags/migration.sql` | Adds the PostgreSQL array column with an empty-array default so existing expenses remain valid. Generate this migration using the project's Prisma workflow rather than hand-editing migration history. |
| `prisma/migrations/<generated>_enforce_expense_tags_not_null/migration.sql` | Backfills SQL nulls and enforces the non-null database constraint (Prisma's generated array-column DDL permits SQL nulls). |
| `src/lib/schemas.ts` | Defines `expenseFormSchema` and the inferred form types. Add validation/default handling for the tags array. |
| `src/lib/api.ts` | Implements shared database operations. Persist tags in `createExpense()` and `updateExpense()`; include tags in the explicit `getGroupExpenses()` selection and add optional tag filtering to its Prisma `where` clause. |
| `src/trpc/routers/groups/expenses/list.procedure.ts` | Validates list-query inputs and implements cursor pagination. Add an optional single-tag filter input and pass it to `getGroupExpenses()`. |
| `src/app/groups/[groupId]/expenses/expense-form.tsx` | Shared create/edit form. Add tag-entry controls and include tags in create defaults and edit defaults. |
| `src/app/groups/[groupId]/expenses/expense-card.tsx` | Renders each expense in the list. Display the returned tags as compact labels. Its Expense type is inferred from `getGroupExpenses()`, so the API selection must include tags. |
| `src/app/groups/[groupId]/expenses/expense-list.tsx` | Owns the existing text search and paginated list query. Add one selected/entered tag filter and pass it to the list query while preserving text search and pagination. |
| `messages/*.json` | The application uses next-intl message files for UI text. Add translated labels/help text for tag entry and tag filtering according to the project's localization approach. |

**Files expected not to need direct changes:** `create-expense-form.tsx` and `edit-expense-form.tsx` already pass the shared form values to the create/update mutations. The create and update procedures already accept `expenseFormSchema` and pass the parsed `expenseFormValues` object to the shared API functions. They should therefore carry the new field through without procedure-specific changes, unless implementation reveals an additional transformation. The expense get procedure uses `getExpense()`; its current Prisma `include` returns scalar fields by default, so the new scalar field should be available for edit defaults once the Prisma client is regenerated.

## 3. Requirements

### Functional requirements

**FR-01 — Add tags to an expense**

A user can add one or more free-text tags when creating or editing an expense.

- **Given** the user is creating or editing an expense,
- **When** the user enters tags such as `Trip` and `Work` and saves the expense,
- **Then** the tags are validated and persisted with that expense.

**FR-02 — Display tags on expense cards**

The expense list displays the tags associated with each expense.

- **Given** an expense has one or more tags,
- **When** the group expense list displays that expense,
- **Then** its expense card displays each associated tag as a visible label.

**FR-03 — Filter the expense list by one tag**

A user can filter the current group's expense list by one tag.

- **Given** the group has expenses with different tags,
- **When** the user applies one tag filter,
- **Then** the list contains only expenses in that group whose tags include the selected tag.

**FR-04 — Update and remove tags**

A user can change or remove tags while editing an expense.

- **Given** an existing expense has tags,
- **When** the user removes a tag, changes a tag, or clears all tags and saves,
- **Then** the saved expense and its displayed card reflect the updated tag list.

### Nonfunctional requirement

**NFR-01 — Preserve existing expense behavior**

Adding tags must not break existing expense creation, editing, deletion, split calculations, reimbursements, recurring expenses, document handling, text search, or cursor pagination. Existing database rows must remain valid after migration and behave as expenses with no tags.

- **Given** existing expenses were created before the feature is deployed,
- **When** the application is migrated and those expenses are viewed, edited, searched, or paginated,
- **Then** they continue to work and are treated as having an empty tag list unless tags are added.

### Out of scope

- A separate Tag database model or centralized tag-management page.
- Predefined/system-managed tags, tag colors, icons, or descriptions.
- Applying tags to groups or participants.
- Filtering by multiple tags at once.
- Tag analytics, reports, or statistics.
- Searching tags across different groups.
- Sharing tags independently of the expense to which they belong.

## 4. Design

### Database

Add the following field to the existing `Expense` model in `prisma/schema.prisma`:

```prisma
tags String[] @default([])
```

This uses PostgreSQL's supported scalar-list/array type and keeps tags directly on the expense. No additional model or relationship is required. The generated migration adds an empty-array default; a follow-up migration backfills any SQL nulls and enforces `NOT NULL`, so existing and newly created expenses have a consistent value.

**Migration name:** `add_expense_tags` (Prisma will create the timestamp-prefixed migration directory, for example `<timestamp>_add_expense_tags`). The migration should add a non-null `TEXT[]` column with an empty-array default. Generate and verify it with the repository's Prisma migration workflow.

### API

**Create and update**

- Keep the existing `groups.expenses.create` and `groups.expenses.update` tRPC procedures.
- Extend `expenseFormSchema` in `src/lib/schemas.ts` with `tags`.
- The existing create/update procedures already validate with this schema and pass the resulting `expenseFormValues` to `createExpense()` / `updateExpense()`.
- Update those two functions in `src/lib/api.ts` to write the submitted tags to the Expense record. Update must replace the stored array with the submitted array, including an empty array when the user removes all tags.

**Confirmed tag validation policy**

- `tags` is an array of strings and defaults to `[]`.
- Trim leading/trailing whitespace and reject empty tag values.
- Proposed limits: at most 10 tags per expense and at most 30 characters per tag.
- Prevent duplicate tags after trimming using case-insensitive comparison. Preserve the first tag's display casing.
- The list filter accepts one optional non-empty tag string with a maximum length of 30 characters. Matching is exact, including case, as Prisma's scalar-list `has` filter uses exact string equality.

The proposed limits were confirmed before implementation.

**List/filter**

- Extend `src/trpc/routers/groups/expenses/list.procedure.ts` with an optional `tag` input, separate from the existing `filter` text-search input.
- Pass the optional tag to `getGroupExpenses()` in `src/lib/api.ts`.
- Add the tag condition to the existing group-scoped Prisma `where` clause. For a PostgreSQL Prisma scalar list, the intended membership condition is `tags: { has: tag }`.
- Add `tags: true` to the explicit `select` in `getGroupExpenses()`, because `ExpenseCard` receives the result of this query.
- Preserve the existing title/notes OR search, date ordering, `skip`/ `take` pagination, and group ID condition.
- With Prisma's `has` filter, matching is exact string equality. The UI and validation must use a consistent trimming/casing policy so users can reliably apply a tag filter.

### UI

**Create/edit form**

- Existing create route: `src/app/groups/[groupId]/expenses/create/page.tsx`.
- Existing edit route: `src/app/groups/[groupId]/expenses/[expenseId]/edit/page.tsx` (confirm the route directory in the repository if the route is moved).
- Shared UI: `src/app/groups/[groupId]/expenses/expense-form.tsx`.
- Add a tag-entry control that lets users add multiple free-text tags and remove individual tags before saving.
- Initialize new expenses with no tags and populate the control with saved tags when editing.

**Expense card**

- File: `src/app/groups/[groupId]/expenses/expense-card.tsx`.
- Render the tags beneath the expense title (or in another visually clear location within the card) as compact labels.
- Do not change the existing payer, participant, balance, amount, document-count, or date presentation.

**Expense list/filter**

- File: `src/app/groups/[groupId]/expenses/expense-list.tsx`.
- Add a single-tag filter control near the existing `SearchBar`.
- Keep the existing title/notes search independent; the tag filter and text search should apply together when both are populated.
- Pass the selected tag as the new list query parameter.
- Clearing the tag filter restores the unfiltered-by-tag list.
- Ensure changing the filter resets/restarts the infinite query from its first page; do not append pages fetched for a previous filter.

**Conceptual UI sketch**

```text
[ Search expenses...                         ]
[ Filter by tag...                       Clear ]

Groceries
[Work] [Trip]
Paid by Alex · For everyone                   $85.00

Train tickets
[Trip]
Paid by Sam · For everyone                     $42.00
```

This is a conceptual sketch, not a screenshot of the current application.

### Sequence diagram

**Target file:** `design/final/sequence.puml`

The sequence diagram is a proposed design deliverable and does not yet exist in the reviewed branch. It should show the following two flows, using the actual component and procedure names.

**Flow A — Create an expense with tags**

1. User enters expense details and tags in `ExpenseForm`.
2. `ExpenseForm` submits validated values to the `onSubmit` callback supplied by `CreateExpenseForm`.
3. `CreateExpenseForm` calls the tRPC `groups.expenses.create` mutation.
4. `create.procedure.ts` validates the request using `expenseFormSchema`.
5. The procedure calls `createExpense()` in `src/lib/api.ts`.
6. `createExpense()` calls Prisma `expense.create()` with the tags array.
7. Prisma persists the Expense row in PostgreSQL and returns the result.
8. The tRPC result returns to the client; the create wrapper invalidates expense/statistics queries and navigates to the group page.

**Flow B — Filter expenses by one tag**

1. User enters/selects one tag in `ExpenseList`.
2. `ExpenseList` calls the tRPC `groups.expenses.list` query with `groupId`, the existing text `filter` (if any), and the new `tag` parameter.
3. `list.procedure.ts` validates the query and calls `getGroupExpenses()`.
4. `getGroupExpenses()` builds a group-scoped Prisma query with the tag membership condition and existing search/pagination conditions.
5. Prisma queries PostgreSQL and returns matching expenses, including their tags.
6. tRPC returns the paginated result to `ExpenseList`.
7. `ExpenseList` renders the matching `ExpenseCard` components, which display each expense's tags.

**Sequence participants:** User, ExpenseForm, CreateExpenseForm / ExpenseList, tRPC Expenses Router, `expenseFormSchema` (create flow), `list.procedure.ts` (filter flow), `src/lib/api.ts`, Prisma Client, and PostgreSQL.

## Verification checklist before implementation is considered complete

- [x] The architecture diagram remains unchanged and the data-model diagram now includes the `Expense.tags` field.
- [x] The Prisma migrations add tags with an empty-array default, backfill nulls, and enforce `NOT NULL`.
- [x] Create and update persist tags, including clearing all tags.
- [x] The list query returns tags and filters by one tag within the selected group.
- [x] Text search and tag filtering work together.
- [x] Changing tag filters changes the tRPC infinite-query key, keeping pages isolated by filter.
- [x] Expense cards display tags without changing their existing expense details.
- [x] Existing expenses receive an empty tag list during migration and remain usable.
- [x] Automated tests cover schema validation, create/update persistence, tag filtering, and pagination/search behavior.
- [x] `design/final/sequence.puml` is created and all PlantUML diagrams render.

## Test results

| Requirement | Test | Result |
| --- | --- | --- |
| Tag validation defaults, trims, rejects blanks and case-insensitive duplicates, and enforces limits | `src/lib/schemas.test.ts` | PASS |
| Create/update persist tags, including clearing all tags | `src/lib/api.test.ts` | PASS |
| Tag filtering stays group-scoped and composes with text search and pagination; results include tags | `src/lib/api.test.ts` | PASS |
| Migrations provide an empty default and non-null tags column | Prisma migration run and PostgreSQL `information_schema` check (`is_nullable = NO`) | PASS |
| Demo seed is repeatable and creates the requested demo data | Ran `npm run seed:demo` twice; verified 3 participants, 3 expenses, all tagged | PASS |
| PlantUML diagrams parse and render | `plantuml -checkonly` and SVG render for architecture, data model, and sequence | PASS |
| Full Jest suite | `npm test` — 42 suites, 522 tests | PASS |
| TypeScript validation | `npm run check-types` | PASS |
| Lint | `npm run lint` — completed with warnings, no errors | PASS |
