***STEP-2 PART-A UML DIAGRAM PROMPT:***

# Task: Reverse-Engineer the Existing Spliit Architecture and Data Model

Act as a senior software architect and software engineering analyst. Your task is to examine the existing Spliit codebase in this repository and create two accurate PlantUML diagrams documenting its current architecture and database model.

## 1. Important Context and Constraints

This repository contains an independent copy of Spliit, an MIT-licensed open-source expense-sharing application similar to Splitwise. The application will eventually be extended and customized .

However, **this task is strictly limited to documenting the existing application.**

Before any changes are made to the application, we need to understand how the original system is structured and how its data is modeled.

Follow these rules:

- Do not modify existing application source code.
- Do not modify the Prisma schema or existing database migrations.
- Do not implement any new functionality.
- Do not propose or implement architectural improvements.
- Do not redesign the existing application.
- Do not assume how a component works based on its filename alone.
- Inspect the actual source code and follow dependencies and function calls to establish how the system works.
- Document the existing implementation, not how you think it should work.
- Do not invent classes, components, relationships, fields, or architectural connections.
- If something cannot be verified from the source code, explicitly identify it rather than guessing.

Your only deliverables for this task are two PlantUML files:

1. `design/final/architecture.puml`
2. `design/final/data-model.puml`

Create the `design/final/` directory if it does not already exist.

## 2. Part A: Existing System Architecture

Create a PlantUML component diagram documenting the existing architecture of Spliit.

Save the diagram to:

`design/final/architecture.puml`

### Source Code Investigation

Inspect the relevant areas of the repository, including but not limited to:

- `src/app/`
- `src/components/`
- `src/trpc/routers/`
- `src/lib/`
- `prisma/`
- `prisma/schema.prisma`

Follow the actual dependencies and interactions between these areas.

### Required Architecture Components

The diagram must represent the following architectural layers:

**A. Browser and Presentation Layer**
- The user's web browser.
- Next.js application pages and routes.
- Relevant React components.
- Identify how pages and components interact with the application's API layer.

**B. API Layer**
- The tRPC API infrastructure.
- Relevant tRPC routers located in `src/trpc/routers/`.
- Identify the responsibilities of the routers.
- Show how API operations connect to shared application logic.

**C. Shared Application Logic**
- Relevant modules in `src/lib/`.
- Shared validation and schema definitions, including files such as `schemas.ts`, where applicable.
- Business logic, utility functions, and other shared services that are actually used by the application.

**D. Persistence Layer**
- Prisma ORM.
- Prisma schema.
- PostgreSQL database.
- Show how the application accesses and persists data.

### Diagram Requirements

- Use appropriate PlantUML component diagram notation.
- Group related components into logical packages or boundaries.
- Show the browser, frontend, API, shared logic, Prisma, and PostgreSQL.
- Include meaningful arrows indicating which components call or depend on other components.
- Label important interactions where doing so improves clarity.
- Represent actual dependencies rather than generic assumptions.
- Avoid including every source file. Focus on the important architectural components and their relationships.
- Make the diagram readable and organized.

The diagram should communicate the application's actual architecture from the user's browser through the frontend, API, application logic, ORM, and database.

## 3. Part A: Existing Database Model

Create a PlantUML class diagram documenting the existing Prisma database models and their relationships.

Save the diagram to:

`design/final/data-model.puml`

### Primary Source of Truth

Read the complete:

`prisma/schema.prisma`

The Prisma schema is the primary source of truth for this diagram.

Do not substitute an inferred data model based on application behavior.

### Required Models

Include every one of the following Prisma models:

- Group
- Participant
- Expense
- ExpensePaidFor
- Category
- ExpenseDocument
- RecurringExpenseLink
- Activity

For every model, include its main fields and their actual Prisma data types.

Include important field attributes where relevant, such as:
- Primary keys.
- Foreign keys.
- Unique constraints.
- Optional fields.
- Default values.
- Auto-generated identifiers.
- Timestamp fields.

### Required Enums

Include every one of the following enums:

- SplitMode
- RecurrenceRule
- ActivityType

Show all enum values exactly as defined in the Prisma schema.

### Required Relationships

Represent all relationships between the models, including:

- One-to-one relationships.
- One-to-many relationships.
- Many-to-many relationships, where applicable.
- Optional relationships.
- Referential connections through foreign keys.

Use accurate multiplicities, including `1`, `0..1`, `0..*`, and `1..*`, as appropriate.

For example, if one Group has many Expense records, represent that relationship with the correct multiplicity.

Do not assume that every relationship is mandatory. Verify the actual Prisma relation definitions and optionality.

### Diagram Requirements

- Use PlantUML class diagram notation.
- Represent each Prisma model as a class.
- Represent enums using appropriate PlantUML enum notation.
- Include the model fields and their corresponding Prisma types.
- Include relationships with meaningful relationship labels where appropriate.
- Show foreign-key relationships accurately.
- Preserve optionality and multiplicity.
- Include all eight required models and all three required enums.
- Do not omit models or fields simply to make the diagram smaller.

The result should provide a complete representation of the existing Prisma data model.

## 4. Verification and Quality Assurance

Before considering the task complete, perform the following checks.

### Architecture Verification
- Confirm that the major architectural components exist in the repository.
- Confirm that the connections shown in the diagram are supported by actual imports, calls, or dependencies.
- Confirm that the frontend, API, shared logic, Prisma, and PostgreSQL layers are represented.
- Remove any speculative or unsupported connections.

### Data Model Verification
- Compare the class diagram against the complete `prisma/schema.prisma` file.
- Confirm that all eight required models are present.
- Confirm that all three required enums are present.
- Verify the fields and types against the schema.
- Verify foreign keys and relationships.
- Verify relationship multiplicities and optionality.
- Confirm that no existing model or enum values were accidentally omitted.

### PlantUML Validation
- Ensure both files contain valid PlantUML syntax.
- Ensure each diagram has the appropriate `@startuml` and `@enduml` delimiters.
- Use readable names, labels, and organization.
- Avoid unnecessary visual complexity.
- If PlantUML rendering or validation tools are available in the environment, use them to verify both diagrams.

## 5. Final Deliverable Report

After creating and validating the two files, provide a concise report containing:

1. The files created and their repository paths.
2. A summary of the existing architecture represented in the component diagram.
3. A summary of the models, enums, and relationships represented in the data model.
4. Any ambiguities, missing information, or architectural details that could not be verified.
5. Confirmation that the existing application source code, Prisma schema, and database migrations were not modified.
6. Whether both PlantUML diagrams passed syntax or rendering validation.

**Important:** This is a reverse-engineering and documentation task. Accuracy to the existing implementation is more important than diagram aesthetics or architectural recommendations. Do not proceed to SplitSmart feature development or modify the original Spliit application.




===================================================================================================================




***Step-3 Feature Implementation Prompt:***

"You are working in a GitHub Codespace on my copy of Spliit (Next.js, TypeScript,
tRPC, Prisma, PostgreSQL), on the current branch feature/mwalder-final.
Do not create branches. Do not commit or push.

Read docs/final/feature-plan.md, then inspect the files it lists.
Implement the feature exactly as planned:
- Follow existing patterns: tRPC procedures in src/trpc/routers, zod validation,
  shadcn/ui components, UI text in messages/en-US.json.
- If the feature needs new data, update prisma/schema.prisma and create the
  migration yourself (npx prisma migrate dev --name <name>). Never edit old migrations.
- Validate input on the server. Do not modify .devcontainer/.
- Write at least 3 Jest unit tests (*.test.ts next to the code) for the new
  logic, run them, and make them pass.
- Add an idempotent script "seed:demo" in package.json that creates a demo group
  with id "final-demo", 3 participants and a few expenses that show the feature.

Then run npm test and npm run check-types, fix any problems you caused, and
report what you changed and the test results. Do not claim a test passed unless
you ran it.

Finally, add a "Test results" table (requirement, test, pass/fail) to
docs/final/feature-plan.md, and list the files I need to commit."




===================================================================================================================




***Post Implementation Fixes***

I am experiencing a few problems with the new feature added. When the site is loaded on the "Expenses" page, it does not show the previous expenses that I had added to the group, it just appears that the expenses list is continuosly loading. In addition to that, I tried to add a new expense to the group and i got the following error:

## Error Type
Runtime TRPCClientError

## Error Message

Invalid `prisma.expense.create()` invocation:

{
  data: {
    id: "tpSJEPT3XM_bqjTRCPP99",
    groupId: "HKxyVUgD50Csy3u-m5KOn",
    expenseDate: new Date("2026-12-09T00:00:00.000Z"),
    categoryId: 30,
    amount: 10000,
    originalAmount: undefined,
    originalCurrency: undefined,
    conversionRate: undefined,
    title: "Uber from Airport",
    paidById: "lohVhusHQRqtVtTV6M9_w",
    splitMode: "EVENLY",
    recurrenceRule: "NONE",
    recurringExpenseLink: {},
    paidFor: {
      createMany: {
        data: [
          {
            participantId: "lohVhusHQRqtVtTV6M9_w",
            shares: 100
          },
          {
            participantId: "vr4-0GxPynnTwsVEGoj7Q",
            shares: 100
          },
          {
            participantId: "7tBeydIpzFXfdqKRQquG0",
            shares: 100
          }
        ]
      }
    },
    isReimbursement: false,
    documents: {
      createMany: {
        data: []
      }
    },
    notes: "driver was funny, gave him an extra tip which is included in the amount",
    tags: [
    ~~~~
      "car"
    ],
?   createdAt?: DateTime,
?   recurringExpenseLinkId?: String | Null
  }
}

Unknown argument `tags`. Available options are marked with ?.

Next.js version: 16.3.8 (Turbopack)


Use this error to troubleshoot each of these issues and implement a fix.




===================================================================================================================




***Post Implementation Fixes***

I am still having issues with the site. On the expenses page, it will try to load the expenses for a few seconds and then it gives me an on screen error saying "Could not load expenses. Check your connection and try again." and a retry button is shown that repeats this error. The balances page and the stats page are stuck infinitely loading and nothing shows up on screen for those pages. The information and settings pages are working as intended. The activity page is also working as intended, as it shows the previous expenses I had made initially and the additional one I had just added while testing the new implementation. This proves that the expenses are being recorded. However, there is still the error when I attempt to create a new expense. This is the error I was given when I attempted to create a new expense:

## Error Type
Runtime TRPCClientError

## Error Message

Invalid `prisma.expense.create()` invocation:

{
  data: {
    id: "jrW0eE_Qn82et7EP7Tumt",
    groupId: "HKxyVUgD50Csy3u-m5KOn",
    expenseDate: new Date("2026-12-09T00:00:00.000Z"),
    categoryId: 7,
    amount: 6000,
    originalAmount: undefined,
    originalCurrency: undefined,
    conversionRate: undefined,
    title: "Bottoms Up Bar",
    paidById: "7tBeydIpzFXfdqKRQquG0",
    splitMode: "BY_AMOUNT",
    recurrenceRule: "NONE",
    recurringExpenseLink: {},
    paidFor: {
      createMany: {
        data: [
          {
            participantId: "lohVhusHQRqtVtTV6M9_w",
            shares: 2000
          },
          {
            participantId: "vr4-0GxPynnTwsVEGoj7Q",
            shares: 900
          },
          {
            participantId: "7tBeydIpzFXfdqKRQquG0",
            shares: 3100
          }
        ]
      }
    },
    isReimbursement: false,
    documents: {
      createMany: {
        data: []
      }
    },
    notes: "",
    tags: [
    ~~~~
      "food and drinks"
    ],
?   createdAt?: DateTime,
?   recurringExpenseLinkId?: String | Null
  }
}

Unknown argument `tags`. Available options are marked with ?.

Next.js version: 16.3.8 (Turbopack)


Troubleshoot these issues again and implement the fixes. Make sure that you are following the standard testing procedures that I instructed you to follow for each new implementation that you do.




===================================================================================================================




***Post Implementation Fixes***

Your previous chat got stuck and now the site is having an issue with loading at all. Continue where you left off on your previous tests and see if you can get the site working again with all the proper fixes that we needed in place.




===================================================================================================================




***Post Implementation Fixes***

Everything on the pages appears to be working properly, however I am still having issues with creating a new expense. I have received the following error when I attempted to create a new expense:

Error Type
Runtime TRPCClientError

Error Message
Invalid __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$prisma$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["prisma"].expense.create() invocation in
/workspaces/cis285-final-mwalder/.next/dev/server/chunks/[root-of-the-server]_0obhxae..js:796:149

793 });
794 const isCreateRecurrence = expenseFormValues.recurrenceRule !== TURBOPACK__imported__module$5b$project$5d2f$src$2f$generated$2f$prisma$2f$enums$2e$ts__$5b$app$2d$route$5d$$28$ecmascript$29$["RecurrenceRule"].NONE;
795 const recurringExpenseLinkPayload = createPayloadForNewRecurringExpenseLink(expenseFormValues.recurrenceRule, expenseFormValues.expenseDate, groupId);
→ 796 return TURBOPACK__imported__module$5b$project$5d2f$src$2f$lib$2f$prisma$2e$ts__$5b$app$2d$route$5d$$28$ecmascript$29$["prisma"].expense.create(
Unique constraint failed on the constraint: Expense_pkey


Code Frame
68 | )
69 |

70 | return prisma.expense.create({
| ^
71 | data: {
72 | id: expenseId,
73 | groupId,

Next.js version: 16.3.8 (Turbopack)

In addition to this issue, I have also noticed that the activity page has been tracking each new expense that I've added while testing, but on the expense page the only expenses that are listed are the two that I created before we implemented the new tag feature. Those two were the only ones that were created succesfully. Each of the other expenses I have tried to add have given me an error when I clicked the create button, but each of those are still listed in the activity page despite not being in the expenses page.

Troubleshoot the issues and implement the fix using the standard testing procedures.




===================================================================================================================