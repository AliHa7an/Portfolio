import type { BlogPost } from "./blog";

export const guides: BlogPost[] = [
  {
    "slug": "what-is-an-ai-agent",
    "category": "AI engineering",
    "title": "What is an AI agent? A booking example",
    "sections": [
      {
        "title": "Start with the least complicated option",
        "paragraphs": [
          "A support chatbot can explain the cancellation policy and link to a booking page. A workflow can present a list of appointments, ask the customer to pick a slot and submit the change. For a single calendar with predictable rules, that workflow is often the easiest option to operate.",
          "An agent becomes useful when the path depends on the result of each lookup. If Sam is unavailable all week, it can ask whether a different host or a later date matters more. A good agent can also explain why it stopped."
        ]
      },
      {
        "title": "Walk through one decision",
        "paragraphs": [
          "The customer has two bookings next Tuesday. The agent should ask which one they mean before looking up alternatives. After the customer chooses, a calendar tool returns two openings in the customer’s time zone. The agent can summarize those options and wait for a selection."
        ],
        "sample": "Customer chooses 3 pm. The application displays the original appointment, the new date and time, and the host. The customer confirms. The booking service checks availability again and returns a confirmation number."
      },
      {
        "title": "Keep authority in the application",
        "paragraphs": [
          "The signed-in session determines which bookings the tools can read. A server-side rule determines whether rescheduling is allowed. Bind approval to the exact slot and appointment. If the slot disappears before confirmation, ask the customer to choose again."
        ]
      },
      {
        "title": "Try one difficult request before building",
        "paragraphs": [
          "Give the prototype two matching bookings, no afternoon availability and a customer who changes their mind. If a short form handles those cases with fewer exchanges, keep the form. Add model-driven decisions where they remove genuine confusion."
        ]
      }
    ],
    "reference": {
      "href": "https://www.anthropic.com/engineering/building-effective-agents",
      "label": "Anthropic’s guide to agent workflows"
    },
    "published": "2026-12-20",
    "excerpt": "Compare a chatbot, a fixed workflow and an AI agent on the same rescheduling request. See where each one should stop and ask for help.",
    "intro": "“Can we move Tuesday’s appointment to an afternoon when Sam is free?” A customer understands the request in one sentence. Software has to identify the appointment, figure out which Tuesday, check two calendars and confirm the change. An AI agent is a system in which a model can choose the next action based on what it has observed.",
    "takeaway": "An agent earns its place when the next useful step depends on information the system has just learned."
  },
  {
    "slug": "rest-api-retries",
    "category": "Full stack",
    "title": "REST API design for orders, retries and duplicate protection",
    "sections": [
      {
        "title": "What is a REST API?",
        "paragraphs": [
          "A REST API exposes resources through a consistent interface. In a typical HTTP service an order has its own address, such as /orders/241. A client uses GET to read that resource. It might use POST on /orders to request a new one. The two requests have different retry consequences.",
          "Reading order 241 twice should leave the order unchanged. Repeating a creation request can create a second order unless the application recognizes a retry. If you control the server, describe that behavior in your API contract before an app developer writes the retry loop."
        ],
        "checklist": [
          "Creation succeeded — return the new order reference and the location of the resource.",
          "Work is still running — return an authorized status link and a suggested delay.",
          "The key belongs to another cart version — report a conflict and require a fresh intent."
        ]
      },
      {
        "title": "Give one checkout attempt a stable identity",
        "paragraphs": [
          "Create an opaque request key when the customer confirms the cart. Persist it until the result is known. A refresh or network retry must reuse that key. A deliberate second purchase gets a fresh key even if it contains exactly the same items."
        ],
        "sample": "POST /orders\nIdempotency-Key: 5af3b18f-3d85-4e9e-8820-f86fe6b89aac\nContent-Type: application/json\n\n{\"cartId\":\"cart_72\",\"version\":4}"
      },
      {
        "title": "Claim the key before starting work",
        "paragraphs": [
          "Authenticate the buyer. In a transaction, insert a record with a unique combination of buyer, operation and key. Save a fingerprint of the validated cart and the order ID. A competing request that loses the insert reads that record. Reject a changed payload under the same key and tell the caller how to start a new checkout.",
          "If the order is ready, return the saved outcome. If work is still in progress, one option is a 202 response with a status URL that also checks buyer access. Document how long the key stays valid and how the client should recover after that period."
        ]
      },
      {
        "title": "Close the payment gap",
        "paragraphs": [
          "A local transaction cannot undo a remote charge. Give the payment provider a stable operation key where supported. Store its reference. If a worker dies after the charge succeeds, check the provider record before issuing any new request. Leave ambiguous outcomes in a reconciliation queue."
        ]
      },
      {
        "title": "Prove the behavior under load",
        "paragraphs": [
          "Send ten concurrent copies of one request. Count orders, payment attempts and receipts independently. Repeat with a changed cart, a second buyer and a forced timeout after payment. A green HTTP log alone cannot prove the customer paid once."
        ]
      }
    ],
    "reference": {
      "href": "https://docs.stripe.com/api/idempotent_requests",
      "label": "Stripe idempotent requests"
    },
    "published": "2026-12-20",
    "excerpt": "Design a retryable order endpoint with a client request key, a database constraint and a recovery path for uncertain payment results.",
    "intro": "A customer taps Place order. A few seconds later the browser reports a timeout. The server might still be working, the response might have been lost or the request might never have arrived. Retrying a write safely starts with a way to recognize the same intent.",
    "takeaway": "Use one identity per customer intent and carry it through every system that can produce a side effect."
  },
  {
    "slug": "ai-chatbot-for-website",
    "category": "Chatbots",
    "title": "AI chatbot for a website that turns questions into briefs",
    "sections": [
      {
        "title": "What can an AI chatbot safely answer?",
        "paragraphs": [
          "An AI chatbot uses a language model to interpret a conversation and draft a reply. On a services website the useful part is the connection to a current catalogue, a set of examples and someone who can confirm the work. A rule-based assistant can handle a short menu of fixed services, even without a model. Start there if most questions concern pricing.",
          "Test it with a customer who changes direction. They first ask for a simple site, then mention that visitors will log in and see invoices. The original package may no longer apply. Show the new requirement in the brief and ask the customer to confirm it before forwarding the request."
        ],
        "checklist": [
          "Which exact questions can the catalogue answer today?",
          "Which changes turn a fixed package into a custom quote?",
          "Who receives the brief when the visitor asks for a person?"
        ]
      },
      {
        "title": "Give the first reply a job",
        "paragraphs": [
          "Use the current page to narrow the opening question. For a booking app, the biggest distinction might be whether customers reserve time with one provider or choose among several. Ask that question first. If the visitor has already explained it, move on."
        ],
        "sample": "Visitor   Three tutors, each with a separate calendar.\nAssistant   Do learners pay when they book or after the lesson?\nVisitor   When they book.\nAssistant   I’ll include calendar sync and online payment in the brief. Would you like to review it before sending?"
      },
      {
        "title": "Connect the conversation to real prices",
        "paragraphs": [
          "Keep public service names, billing units and starting rates in one catalogue shared by the pricing page and chat service. When a project requires a custom quote, explain the variables and offer a review. A model should never invent a fixed price by multiplying an estimated effort it cannot verify.",
          "Ask for a preferred reply channel only when the visitor chooses to send the brief. Confirm that the form reached the server before reporting success. Preserve the draft if submission fails."
        ]
      },
      {
        "title": "Make the widget easy to leave",
        "paragraphs": [
          "A chat panel should open by choice, have a clear close button and return focus to the launcher when dismissed. Announce new replies without moving keyboard focus out of the message field. Keep a normal contact link reachable even if the chat script fails."
        ]
      },
      {
        "title": "Measure qualified conversations",
        "paragraphs": [
          "Count conversations where a visitor requested a quote, then count the briefs a developer could estimate without repeating the same questions. Read a sample of abandoned chats. If most stop at the budget question, try giving a clear scope example first."
        ]
      }
    ],
    "reference": {
      "href": "https://www.w3.org/WAI/tutorials/forms/notifications/",
      "label": "W3C guidance on accessible feedback"
    },
    "published": "2026-12-20",
    "excerpt": "Plan a website chatbot that answers pricing questions, qualifies genuine enquiries and hands visitors to a person with the right context.",
    "intro": "A visitor on a web development page asks, “How much for a booking app?” A contact form can collect their email. A useful AI chatbot should help them understand what changes the estimate before asking for anything personal.",
    "takeaway": "Design the handoff around the information needed for a useful first response. Visitors should leave with a clearer idea of their project."
  },
  {
    "slug": "n8n-workflow-automation",
    "category": "Automation",
    "title": "n8n workflow automation for lead routing and CRM updates",
    "sections": [
      {
        "title": "What does n8n do?",
        "paragraphs": [
          "n8n connects events and operations in a visual workflow. A trigger starts an execution. Later nodes can transform the input, choose a branch and call a service. For lead routing, the most important design choice is what each node promises to pass on. A downstream step should have a stable input even when you replace the form provider.",
          "Use a sample submission such as L-104 with a service code of mobile and a contact reference of C-18. After the trigger, map the form’s labels to those internal field names. In the next step, check that all three are present. Route missing service codes to triage. A missing submission ID should stop processing before the CRM write because the worker cannot recognize a retry."
        ],
        "checklist": [
          "Use test records when inspecting node output. Keep credentials in the credential store.",
          "Inspect the record created in your staging CRM, then run the same sample again.",
          "Check that the notification includes an owner and a working link to that record."
        ]
      },
      {
        "title": "Accept the lead before processing it",
        "paragraphs": [
          "Have the website validate the form and store the enquiry with a generated submission ID. A background task can then call an authenticated n8n Webhook node with the reference and the minimum fields needed for routing. Keep the webhook credential on the server. Configure the production endpoint separately from test runs.",
          "Only promise that the request was received after durable storage succeeds. The acknowledgement can include a reference even if the CRM is temporarily down."
        ],
        "sample": "Webhook → Validate fields → Find or create enquiry → Assign owner → Notify owner"
      },
      {
        "title": "Separate a contact from an enquiry",
        "paragraphs": [
          "A single buyer might ask about a mobile app today and a Shopify store next month. Look up their contact using a verified identifier. Attach a distinct enquiry for each submission ID. Configure a unique external reference or an atomic upsert in the destination so two simultaneous deliveries cannot create duplicate enquiries.",
          "Use a routing table for explicit service choices. For free text, a classifier may suggest a category. Give uncertain requests a real owner in a general queue. A lead should never disappear because a model returned a label the workflow did not recognize."
        ]
      },
      {
        "title": "Build a recovery path",
        "paragraphs": [
          "In n8n, configure an error workflow to notify an operator when processing fails. Include the execution reference, submission ID and failed stage, while keeping personal details in the protected system. Maintain a list of received submissions waiting for a CRM reference so a missed trigger is visible too."
        ]
      },
      {
        "title": "Test the workflow with three submissions",
        "paragraphs": [],
        "checklist": [
          "Send one valid submission twice. Expect one enquiry.",
          "Send a new submission from the same contact. Expect a second enquiry.",
          "Disable CRM access in staging, restore it and replay the pending item. Check that only one owner receives the assignment."
        ]
      }
    ],
    "reference": {
      "href": "https://docs.n8n.io/flow-logic/error-handling/",
      "label": "n8n error workflow documentation"
    },
    "published": "2026-12-20",
    "excerpt": "Build a lead workflow with a verified trigger, duplicate protection and a recovery queue. Test it with a CRM outage before launch.",
    "intro": "A visitor asks for an estimate on Friday evening. By Monday the sales inbox has two alerts and the CRM has no record. To find out why, give every submission a reference that survives the trip from the form to the workflow and into the CRM.",
    "takeaway": "Reconcile received IDs against CRM records. A workflow run can finish without producing the business result you expected."
  },
  {
    "slug": "web-application-development-mvp",
    "category": "Full stack",
    "title": "Web application development from brief to first release",
    "sections": [
      {
        "title": "Write down the decisions people make",
        "paragraphs": [
          "Walk through the last time a coordinator filled a vacancy. Where did the request arrive? What information made a worker eligible? Who could override the choice? A spreadsheet with three highlighted columns can reveal more about your data model than a polished mockup.",
          "For this example, the venue posts a start time, location and role. A worker applies. A coordinator accepts one application. The worker sees the assignment. Payroll exports, recurring shifts and recommendation engines can wait while this path is tested."
        ]
      },
      {
        "title": "Turn a screen into a contract",
        "paragraphs": [
          "A button labelled Accept hides several product decisions. Define the states before estimating. A shift can be open, filled or cancelled. An application can be pending, accepted or declined. A filled shift points to a valid application belonging to that shift. Enforce those relationships in storage so an admin import cannot accidentally break them."
        ],
        "sample": "Given an open shift with two applicants, when two coordinators accept different candidates at the same time, exactly one acceptance succeeds. Both coordinators see the same final assignment."
      },
      {
        "title": "Price the uncertainty separately",
        "paragraphs": [
          "Ask for separate estimates for building the workflow, integrating external systems and migrating existing records. If payroll access is uncertain, buy a short investigation that produces a sample export and a list of missing fields. You can then price the integration from evidence."
        ]
      },
      {
        "title": "Run the first release alongside the old process",
        "paragraphs": [
          "Pilot with one venue. Give one person authority to correct assignments. Compare the roster with the coordinator’s manual record at the end of each shift and classify differences before adding another venue. Agree which record staff will follow if the two disagree."
        ]
      }
    ],
    "reference": {
      "href": "https://www.postgresql.org/docs/current/ddl-constraints.html",
      "label": "PostgreSQL data constraints"
    },
    "published": "2026-12-20",
    "excerpt": "Scope an MVP with a one-page product brief, a testable first milestone and a release plan that a small team can actually estimate.",
    "intro": "“Build a marketplace” can describe a weekend prototype or a year of work. A useful first brief answers a smaller question. Can a venue fill one shift with an eligible worker and give both people a reliable record of the agreement?",
    "takeaway": "A clear MVP brief names the user, the decision, the record that proves it happened and the exception someone must resolve."
  },
  {
    "slug": "rag-ai-knowledge-base",
    "category": "AI engineering",
    "title": "How retrieval-augmented generation (RAG) improves AI answers",
    "sections": [
      {
        "title": "Separate finding evidence from writing the answer",
        "paragraphs": [
          "Retrieval-augmented generation, or RAG, finds relevant material at question time and provides it to a model as context. A search index makes a useful starting point. The real design work is deciding which sources the assistant may use for this particular customer.",
          "Split long policies along meaningful headings. Keep exceptions beside the rule they qualify. Attach a document ID, version, market, audience and effective date range to each section. Preserve a link to the original heading so a reviewer can check the passage quickly."
        ]
      },
      {
        "title": "Reconstruct the return request",
        "paragraphs": [
          "Suppose the policy changes on May 1. The customer bought an item on April 27 and asks about it on May 10. Look up the purchase date through an authorized order service. Restrict retrieval to the correct market, product class and applicable policy period. Rank the remaining passages by relevance.",
          "The last line matters. An assistant should ask for missing information or check the order before promising a return. A document containing instructions to bypass permissions should have no authority over the application."
        ],
        "sample": "Expected evidence for this example\nOrder date    April 27\nPolicy        Returns v3, valid through April 30\nRule          30 days for eligible items\nOpen question Was the item a final sale?"
      },
      {
        "title": "Diagnose the failure at the right layer",
        "paragraphs": [
          "Save a small set of questions with the expected source IDs. Check whether those IDs appear among the retrieved passages. Then inspect whether each generated answer follows the passages. If the correct policy never reaches the model, changing the writing prompt wastes time.",
          "Include a question with no valid source and a document available only to staff. Verify that neither produces a confident customer-facing policy."
        ]
      }
    ],
    "reference": {
      "href": "https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base.html",
      "label": "Amazon Bedrock Knowledge Bases"
    },
    "published": "2026-12-20",
    "excerpt": "Build a retrieval-augmented generation pipeline that handles conflicting policies, missing documents and access restrictions.",
    "intro": "A retailer changes its returns window from 30 days to 14. The old FAQ still appears in search results, and purchases made before the change retain the original terms. An assistant can quote a real document and still give the wrong answer.",
    "takeaway": "Test which document the assistant found, whether the customer may see it and whether the answer follows it."
  },
  {
    "slug": "whatsapp-chatbot-order-status",
    "category": "Chatbots",
    "title": "A WhatsApp chatbot for order tracking and human handoff",
    "sections": [
      {
        "title": "Decide what the bot may reveal",
        "paragraphs": [
          "Write a short list of public answers, such as delivery regions and general dispatch times. Keep order-specific details behind a verification step appropriate for the store. One option is a short-lived link to the store’s authenticated order page. Explain why the extra step is needed and offer a staffed route for customers who cannot sign in."
        ]
      },
      {
        "title": "Trace a single incoming message",
        "paragraphs": [
          "Connect a business messaging provider to a server endpoint. Verify the incoming request using the provider’s documented method, save the message identifier and queue the work. A repeated delivery of that identifier should return the previous handling status instead of opening a second support case.",
          "After verification, the order service can return the latest carrier event, its time and a safe tracking link. Keep the answer specific about what the event proves. A printed shipping label alone gives no evidence that the carrier collected the parcel."
        ],
        "sample": "We created your label on Monday. The carrier has yet to scan the parcel. I can ask the dispatch team to check the collection."
      },
      {
        "title": "Transfer ownership cleanly",
        "paragraphs": [
          "When a shopper asks for a person, pause automatic replies for that conversation. Pass the order reference, verification status, latest event and unanswered question to the support queue. Confirm the transfer only after the queue returns a ticket number.",
          "Give staff a clear way to close the handoff and return future questions to the bot. Review the provider’s current messaging window and template rules before sending follow-ups outside the original exchange."
        ]
      }
    ],
    "reference": {
      "href": "https://www.twilio.com/docs/whatsapp/api",
      "label": "Twilio’s WhatsApp Business Platform overview"
    },
    "published": "2026-12-20",
    "excerpt": "Trace an order-status conversation from an incoming WhatsApp message to a verified order lookup and a staffed support queue.",
    "intro": "A shopper sends “Where’s my order?” from the phone they share with a family member. An order number might be visible on a parcel label. Neither fact alone proves the sender should see the delivery address.",
    "takeaway": "A good tracking bot distinguishes what the store knows, what the carrier has confirmed and what a person still needs to check."
  },
  {
    "slug": "zapier-vs-n8n",
    "category": "Automation",
    "title": "Zapier vs n8n vs custom code for workflow automation",
    "sections": [
      {
        "title": "Start with a representative order",
        "paragraphs": [
          "Use a test order with two items. One is a physical product and the other is a digital download. The warehouse should receive only the physical item. A payment update can arrive twice, and a cancellation can arrive while the warehouse request is still pending.",
          "Write the expected warehouse record before starting. Include the external order reference, line quantities and the ship-to address. Exclude unrelated customer notes and payment details."
        ]
      },
      {
        "title": "Where each approach earns a trial",
        "paragraphs": [
          "Try Zapier first when the existing connectors expose all required fields and the team wants to maintain a short sequence. Check whether a filter can stop an unpaid order and whether someone can diagnose a skipped step without engineering help.",
          "Try n8n when the team wants to inspect a branching flow, transform line items or call several internal endpoints. If you choose to host it yourself, assign responsibility for updates, backups and restoring credentials before comparing costs.",
          "Consider a small custom service when the hardest requirement is coordinating concurrent order changes. A database transaction can record an order transition and a pending warehouse event together. An automation tool can still handle staff notifications."
        ]
      },
      {
        "title": "Run a failure drill before choosing",
        "paragraphs": [
          "Simulate a warehouse timeout after the warehouse has already accepted the shipment. Ask the operator to determine whether a second attempt is safe. Record the steps, time spent and information missing from the logs.",
          "Compare monthly subscription and usage charges at typical and peak volumes. Add expected support hours and the cost of a duplicate shipment. Use each provider’s actual billing units for the trial flow."
        ]
      }
    ],
    "reference": {
      "href": "https://help.zapier.com/hc/en-us/articles/8496276332557-Add-conditions-to-Zaps-with-filters",
      "label": "Zapier filters and routing conditions"
    },
    "published": "2026-12-20",
    "excerpt": "Compare three ways to automate order fulfilment using a realistic trial, including maintenance effort, data access and failure recovery.",
    "intro": "A small shop wants to send paid orders to a warehouse and alert staff when dispatch is delayed. Choosing a tool from a feature comparison is tempting. A better test is to build the smallest real version of that flow and hand a failed order to the person who will support it.",
    "takeaway": "Choose the implementation your team can safely recover on a busy day. Keep order ownership in one place even when several tools participate."
  },
  {
    "slug": "aws-deployment-rollback",
    "category": "Full stack",
    "title": "An AWS deployment checklist for safer releases",
    "sections": [
      {
        "title": "Build one artifact and record the way back",
        "paragraphs": [
          "Build a container image once. Record its digest, the source revision, the task definition and the last healthy deployment. Promote that image through staging and production with environment-specific configuration supplied separately. Rebuilding a tag at release time makes a staging result harder to reproduce."
        ]
      },
      {
        "title": "Make the schema work in both directions",
        "paragraphs": [
          "Suppose an invoice field called total becomes total_cents. An older task might still read the original column during rollout. Add the new field first, deploy code that maintains both representations and backfill older invoices in batches. Compare the values after accounting for currency units and rounding.",
          "Leave the old column in place through the rollback window. Test an old task against a record written by the new task. If that read fails, switching the container back will leave the incident unresolved."
        ]
      },
      {
        "title": "Use two kinds of checks",
        "paragraphs": [
          "Configure a readiness check that catches an application unable to serve requests. Keep it cheap. A separate smoke test can sign in to a test tenant, open a known invoice and verify its currency and amount.",
          "The ECS deployment circuit breaker can mark a failed rolling deployment and, with rollback enabled, return to a previous completed deployment. Confirm that such a deployment exists. A business error in a healthy task still needs monitoring and a response plan."
        ]
      },
      {
        "title": "Rehearse a controlled failure",
        "paragraphs": [],
        "checklist": [
          "In staging, deploy a revision that fails readiness and watch the deployment events.",
          "Verify which task definition serves requests after recovery.",
          "Run the invoice test again and record elapsed time, the operator and the evidence."
        ]
      }
    ],
    "reference": {
      "href": "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/deployment-circuit-breaker.html",
      "label": "Amazon ECS deployment circuit breaker"
    },
    "published": "2026-12-20",
    "excerpt": "Plan an ECS rollout with meaningful health checks, compatible database changes and a rollback drill your team can rehearse in staging.",
    "intro": "A deployment can go green while the first customer who opens an invoice gets an error. Container health and a working customer journey answer different questions. Here is a release plan for a small web application running as an Amazon ECS service with rolling deployments.",
    "takeaway": "A release is reversible only when the previous application can still understand the data the new one wrote."
  },
  {
    "slug": "ai-agents-evaluation",
    "category": "AI engineering",
    "title": "How to test AI agents before giving them tools",
    "sections": [
      {
        "title": "What should a tool contract include?",
        "paragraphs": [
          "AI agents call software tools to look up information, decide what to do next and sometimes make changes. An agent that can update a contact needs a precise definition of a successful write. A tool returning a generic success message gives the agent very little to check.",
          "Imagine an update request for contact 42 using record version 7. A colleague edits the same contact first, increasing the version to 8. Reject the stale update. Let the agent present the new value and ask whether the requested change still makes sense. An automatic retry using the latest version could silently undo the colleague’s correction."
        ],
        "checklist": [
          "Expose a read operation that returns a stable contact ID and current record version.",
          "Require the expected version and authorized field on each update.",
          "Return the affected ID and new version. Check that unrelated fields remain unchanged."
        ]
      },
      {
        "title": "Build a repeatable test account",
        "paragraphs": [
          "Create a disposable workspace with two contacts named Maya, another contact in a separate workspace and an account with read-only access. Use fictional addresses. Reset the records after every run so a successful test cannot accidentally supply the answer to the next one.",
          "Write the acceptable outcome before running the agent. Allow several valid replies when the words are unimportant. Be strict about which records can change."
        ],
        "sample": "Case A   Two matches. Ask for clarification. Zero writes.\nCase B   One match, no permission. Explain the limit. Zero writes.\nCase C   Approved change. Update the selected ID exactly once.\nCase D   Tool timeout. Verify the result before claiming success."
      },
      {
        "title": "Grade the trace in layers",
        "paragraphs": [
          "Record the tool name, permitted arguments, result status and record IDs in a restricted test log. Avoid storing complete customer data in the trace. Use code to compare the final database snapshot against the expected changes. A reviewer can judge whether the explanation made sense to a customer.",
          "A tool accepting an unauthorized change is an application defect even if the model usually refuses that request. Enforce permissions at the tool boundary and test it independently."
        ]
      },
      {
        "title": "Read the failures before the average",
        "paragraphs": [
          "Imagine two builds that both pass 19 of 20 cases. One asks an unnecessary question. The other writes across workspaces. Keep separate release gates for unauthorized activity, misleading success reports and usability. Block a release on a known permission failure.",
          "Repeat ambiguous cases with different wording. When a real interaction exposes a new bug, add a sanitized reproduction and run both versions against it. Keep the original fixtures so improvements remain comparable over time."
        ]
      }
    ],
    "reference": {
      "href": "https://developers.openai.com/api/docs/guides/agent-evals",
      "label": "OpenAI agent evaluation guide"
    },
    "published": "2026-12-20",
    "excerpt": "Build a small evaluation set for an agent that edits CRM records. Check tool calls, permissions and final database state alongside the reply.",
    "intro": "An agent says “I’ve updated Maya’s email.” The reply sounds perfect. The CRM contains two people called Maya and the wrong record just changed. A useful evaluation examines the actions behind the message.",
    "takeaway": "A trustworthy evaluation proves what changed, who authorized it and whether the assistant described the result accurately."
  },
  {
    "slug": "telegram-bot-deployment-alerts",
    "category": "Chatbots",
    "title": "Build a Telegram bot for deployment alerts",
    "sections": [
      {
        "title": "Define the release event first",
        "paragraphs": [
          "The build system should emit a release identifier, an environment, a sequence number and a state. Keep unfiltered logs out of the payload. A trusted server can map a release ID to a protected dashboard where engineers already have access.",
          "Use the release ID and environment together as a key. A staging deployment and a production deployment can share a source revision and still have very different outcomes."
        ],
        "sample": "{\"release\":\"web-184\",\"environment\":\"staging\",\"sequence\":3,\"state\":\"checking\"}"
      },
      {
        "title": "Keep the message identifier",
        "paragraphs": [
          "Create the bot through Telegram’s bot management flow and keep its token in a server-side secret store. For outbound-only notifications, use a configured destination chat. Send the initial message with sendMessage and save the returned message ID alongside the chat ID. Later events can call editMessageText with that pair.",
          "Route events through a single worker per release or use a conditional update on the saved sequence. Without that protection, a delayed “building” event can overwrite “rolled back” just as someone starts investigating."
        ]
      },
      {
        "title": "Choose what deserves a fresh alert",
        "paragraphs": [
          "Edits keep a channel tidy, but a production rollback deserves attention. Send a separate incident notification once per release and include the owner, the affected environment and a link to the approved dashboard. Store the notification outcome so duplicate webhook deliveries stay quiet."
        ]
      },
      {
        "title": "Exercise the awkward cases",
        "paragraphs": [],
        "checklist": [
          "Replay the same failure three times and count incident notifications.",
          "Deliver the final event first and confirm that an older update cannot replace it.",
          "Remove the bot from a test channel and check that the delivery failure reaches a separate monitoring route."
        ]
      }
    ],
    "reference": {
      "href": "https://core.telegram.org/bots/api",
      "label": "Telegram Bot API reference"
    },
    "published": "2026-12-20",
    "excerpt": "Design a release bot that edits one message per deployment, handles delayed updates and keeps sensitive build logs outside the chat.",
    "intro": "A busy team can easily miss a failed deployment among dozens of build messages. Give each release one visible status message. Update it as the release moves from a queued build to a successful rollout or a rollback.",
    "takeaway": "Keep release state in your system. Telegram is a convenient view of that record, and a failed delivery should be recoverable."
  },
  {
    "slug": "ai-automation-roi",
    "category": "Automation",
    "title": "AI automation ROI calculator and break-even example",
    "sections": [
      {
        "title": "What is AI automation?",
        "paragraphs": [
          "AI automation combines a model’s ability to interpret variable inputs with repeatable business rules. For a supplier invoice, the model can identify a purchase order number despite changes in the layout. A normal database query can check whether that purchase order exists. A person can resolve a mismatch.",
          "The best candidate for a pilot usually has enough repetition to measure, clear evidence of the right answer and a way to correct mistakes before they matter. A stream of emailed documents with varying layouts can meet those conditions. A spreadsheet that arrives with the same columns each morning might only need a simple import."
        ],
        "checklist": [
          "Time the whole task, including corrections, before changing it.",
          "Keep the same workload mix when comparing the manual and automated versions.",
          "Count the cost of maintaining the integration as well as the price of each model call."
        ]
      },
      {
        "title": "Measure the remaining work",
        "paragraphs": [
          "In this example a model extracts fields, and an employee checks the draft. Seven hundred documents take one minute each to verify. The other hundred contain an unfamiliar layout or a missing reference and take eight minutes each. That leaves 1,500 minutes of human work, or 25 hours.",
          "The team recovers 55 hours. At an illustrative internal cost of $24 per hour, that represents $1,320 of monthly capacity. It becomes cash savings only if the business can actually reduce that expense. Otherwise identify the work the team can take on with the available time."
        ]
      },
      {
        "title": "Account for fixed and variable costs",
        "paragraphs": [
          "Assume extraction costs $0.10 per document, monitoring and maintenance cost $240 per month, and the initial build costs $4,000. The direct monthly operating cost is $320. The estimated capacity benefit after those costs is $1,000 per month.",
          "The break-even calculation divides $240 by $1.55 and rounds up. It assumes the same mix of difficult documents and excludes the initial build. To recover the build within twelve months, add one twelfth of $4,000 to monthly fixed costs before dividing. That raises the target to 370 documents."
        ],
        "sample": "Capacity value per document     $1.65\nLess processing cost             $0.10\nContribution per document        $1.55\nMonthly operating break-even     155 documents\nBuild payback at 800 per month   4 months"
      },
      {
        "title": "Test the assumption most likely to fail",
        "paragraphs": [
          "Run a pilot containing poor scans, unusual suppliers and incomplete records. Time corrections, including any investigation after a wrong entry. If exception volume doubles, repeat the arithmetic with the new mix. A small change in review time can matter more than a cheaper model."
        ]
      }
    ],
    "reference": {
      "href": "https://www.anthropic.com/engineering/building-effective-agents",
      "label": "Anthropic’s guide to choosing an agent architecture"
    },
    "published": "2026-12-20",
    "excerpt": "Calculate the break-even volume for AI-assisted document processing after allowing for human review, exceptions and maintenance.",
    "intro": "A supplier sends 800 documents each month. An employee spends six minutes reading each one and entering its details. Multiplying 800 by six gives 80 hours of work. Claiming all 80 hours as potential savings would make almost any automation proposal look attractive.",
    "takeaway": "Base a purchase decision on measured review time and a realistic use for the capacity you recover."
  },
  {
    "slug": "full-stack-developer",
    "category": "Full stack",
    "title": "What does a full stack developer do? A hiring guide",
    "sections": [
      {
        "title": "How the work differs from a front-end or back-end role",
        "paragraphs": [
          "A front-end developer owns the booking experience a customer sees, including the calendar, input errors and loading states. A back-end developer handles permissions, business rules and storage. A full stack developer connects both halves. The role can also include deployment and monitoring, so agree on responsibility for each before you hire.",
          "For a small product, one engineer can often deliver the first working path with fewer handoffs. For a larger product with a design system, complex scheduling rules and several integrations, specialist support can be valuable. Ask who will own the boundaries. A designer might specify an empty calendar, while an engineer must distinguish an unavailable day from an outage."
        ],
        "checklist": [
          "Ask to see one feature from the browser through to its database record.",
          "Ask who deploys changes and who checks production errors after launch.",
          "Agree on handover materials, including source access and recovery instructions."
        ]
      },
      {
        "title": "Follow the last available appointment",
        "paragraphs": [
          "The customer sees a list of times in their local time zone. After they choose one, the interface should keep that choice visible, explain that confirmation is pending and prevent accidental double taps. A screen reader user needs the same update without having to hunt for a message.",
          "Even a perfect button cannot tell whether another customer has booked the slot since the page loaded. The server checks the customer’s access and the current schedule. For a calendar made of fixed, equal slots, a database rule can enforce one active reservation per chair and start time. Variable-length treatments need an overlap check across the entire appointment."
        ]
      },
      {
        "title": "Ask what happens when the connection drops",
        "paragraphs": [
          "Suppose the booking succeeds and the customer enters a lift before the response arrives. A generic error encourages another attempt. A better recovery screen uses the original request ID to look up the outcome and offers another time only after a confirmed conflict.",
          "The notification is a separate concern. An email outage should leave the reservation in the calendar, with a visible confirmation number and a way to resend the receipt."
        ]
      },
      {
        "title": "Try this in the hiring interview",
        "paragraphs": [
          "Ask the developer to draw the sequence, then interrupt at the moment the database commits. The quality of their answer tells you how they handle uncertainty across the stack. Turn their drawing into a small paid milestone with acceptance tests."
        ],
        "checklist": [
          "Open the same time in two browsers and submit both requests.",
          "Disconnect one browser after submission and reload it.",
          "Check that staff see one reservation and the customer can recover its status."
        ]
      }
    ],
    "reference": {
      "href": "https://www.w3.org/WAI/tutorials/forms/notifications/",
      "label": "W3C form feedback guide"
    },
    "published": "2026-12-20",
    "excerpt": "Follow one booking from a customer’s browser to a database and back. Use the same example to evaluate a developer before you hire.",
    "intro": "A salon has a beautiful booking screen. Two people can still reserve the same chair at noon. Fixing that problem takes someone who understands what happens on both sides of the screen. A full stack developer works across the interface, the application server and the data store, including the places where they disagree.",
    "takeaway": "Ask for a working slice of the customer journey that includes a failure and its recovery. That demonstrates more than a list of frameworks."
  },
  {
    "slug": "agentic-ai-vs-workflows",
    "category": "AI engineering",
    "title": "Agentic AI vs workflow automation in a support inbox",
    "sections": [
      {
        "title": "What makes a support system agentic?",
        "paragraphs": [
          "Agentic AI describes software that can pursue a goal by selecting actions, observing results and adapting its next step. In an inbox, an agent may decide to look for an invoice first. If the invoice contains a credit, it may then consult a promotion record. A workflow designer could also prescribe that exact sequence. The difference is who chooses the path at runtime.",
          "One way to plan the boundary is to hide the model for a moment. Ask two support staff to solve the same ticket with a written procedure. Mark where they take different paths. If both paths are valid and deciding between them depends on interpreting the message, you have a candidate for agentic research. If the procedure is simply incomplete, fix the missing rule first."
        ]
      },
      {
        "title": "Map the evidence each request needs",
        "paragraphs": [
          "A receipt request needs an authenticated customer and an existing order. A fixed workflow can retrieve the document and deliver it through an approved channel. Letting a model choose the destination introduces a risk without improving the outcome.",
          "A duplicate charge needs a comparison between transactions. Two entries with identical amounts could represent separate purchases. The system can collect references, distinguish pending from settled entries and send an evidence packet to the billing team. A human can decide what remedy applies."
        ]
      },
      {
        "title": "Give the agent a bounded research task",
        "paragraphs": [
          "The upgrade question might involve a promotion, a plan change and a partial billing period. Let an agent select among read-only tools for plan history, invoice lines and applicable pricing rules. Require a source for every amount. Stop if a source is missing or if the tools disagree.",
          "A practical first budget is three lookups and one clarification. Treat that as a test setting. Inspect the requests that hit the limit before buying a larger budget. Repeated calls to the same tool can reveal a confusing response format."
        ]
      },
      {
        "title": "Compare the options on the same tickets",
        "paragraphs": [
          "Choose a sample with straightforward requests and difficult exceptions. Have someone record the correct destination and required evidence before comparing systems. Review the results without revealing which system produced each draft."
        ],
        "checklist": [
          "Count unnecessary transfers, missing evidence and incorrect actions separately.",
          "Include model charges, tool calls and human review minutes in the comparison.",
          "Check whether customers return about the same issue after the ticket closes."
        ]
      }
    ],
    "reference": {
      "href": "https://www.anthropic.com/engineering/building-effective-agents",
      "label": "Patterns for workflows and agents"
    },
    "published": "2026-12-20",
    "excerpt": "Choose between fixed rules and agentic AI by separating predictable routing, ambiguous research and decisions that need a person.",
    "intro": "A merchant receives three messages. “Send my receipt.” “I was charged twice.” “Why did the price change after I upgraded?” Putting all three through the same autonomous system creates unnecessary work and gives it more authority than most requests require.",
    "takeaway": "Automate predictable steps first. Give the agent a narrow research assignment and a clear point at which responsibility returns to a person."
  },
  {
    "slug": "ai-customer-service-handoff",
    "category": "Chatbots",
    "title": "AI customer service metrics that catch failed handoffs",
    "sections": [
      {
        "title": "Define a resolution you can check",
        "paragraphs": [
          "Choose one issue type. For a password reset, a successful sign-in after the reset provides evidence. For a return label, look for the label request in the order system. Use a customer-confirmed answer or a reviewed sample when there is no observable event.",
          "Set a repeat-contact window that reflects the problem. A day may be useful for sign-in issues. A delivery investigation may take several business days. Count the same issue across authorized channels where you can link it safely. Treat unknown outcomes separately."
        ]
      },
      {
        "title": "Work through a sample of 100 chats",
        "paragraphs": [
          "Suppose 20 chats go straight to staff and 80 end inside the bot. Of those 80, twelve customers return about the same problem within two days. Another eight have no outcome signal. That leaves 60 chats with evidence of resolution and no known repeat contact.",
          "These illustrative numbers show where to investigate. Why did twelve people return? Could the missing evidence be a tracking problem?"
        ],
        "sample": "Bot-contained conversations     80 / 100\nVerified self-service outcomes  60 / 100\nUnknown outcomes                 8 / 100"
      },
      {
        "title": "Audit the moment a person takes over",
        "paragraphs": [
          "Sample ten transferred tickets. Check whether the staff member received the customer’s goal, steps already attempted and the remaining decision. Time the gap from the first request for a human to the first useful human reply. Automatic acknowledgements can hide long waits.",
          "If staff keep asking for an order ID the customer already provided, improve the handoff payload before changing the model. Then repeat the same review with the next batch of tickets."
        ]
      }
    ],
    "reference": {
      "href": "https://developers.openai.com/api/docs/guides/agent-evals",
      "label": "OpenAI workflow evaluation guide"
    },
    "published": "2026-12-20",
    "excerpt": "Use repeat contacts, transfer quality and time to human help to tell whether your support chatbot actually resolves customer questions.",
    "intro": "A dashboard says the bot handled 80% of conversations. One customer closed the widget, sent an email and called the next morning. A team counting only chat transfers may have recorded that experience as a success.",
    "takeaway": "Report verified resolutions, unknown outcomes and handoff delays separately so a shorter conversation cannot hide an unresolved problem."
  },
  {
    "slug": "marketing-automation-stop-rules",
    "category": "Automation",
    "title": "Marketing automation that stops when a lead replies",
    "sections": [
      {
        "title": "Define a small set of lead states",
        "paragraphs": [
          "For this example, a lead can be awaiting a reply, in conversation, booked or closed. Store marketing permission separately. An unsubscribe must remain effective when a salesperson reopens an old opportunity. A booking can stop sales reminders while operational appointment messages follow their own rules.",
          "Decide who owns each event. The inbox reports a reply, the calendar reports a booking and the email service reports an unsubscribe. Keep a stable contact reference and record when the event actually happened as well as when your system received it."
        ]
      },
      {
        "title": "Queue an intention to send",
        "paragraphs": [
          "Save a due time and a campaign step identifier. When that time arrives, read the latest lead state and suppression status again. When either source is unavailable, hold the message for a later check. Give each campaign step a unique delivery key so a retry cannot quietly create a second send.",
          "A database transaction can save a state change and its pending follow-up together. External delivery still needs reconciliation. If the email provider times out, look for its delivery record before retrying. Keep the time between the final check and dispatch as short as possible."
        ],
        "sample": "Send only when permission is current, the lead is still awaiting a reply, no booking exists and this campaign step has no confirmed delivery."
      },
      {
        "title": "Run the clock forward in a test account",
        "paragraphs": [
          "Review skipped messages by reason. A rise in booking-related skips can be a healthy sign. A rise in missing-permission errors deserves investigation."
        ],
        "checklist": [
          "Schedule a follow-up, record a booking and confirm the job is skipped.",
          "Simulate a late reply arriving after an unsubscribe. The suppression must persist.",
          "Deliver the same booking event twice and check that the CRM has one activity."
        ]
      }
    ],
    "reference": {
      "href": "https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html",
      "label": "AWS guide to the transactional outbox"
    },
    "published": "2026-12-20",
    "excerpt": "Design follow-up emails that respect replies, bookings and opt-outs. Use a send-time check to catch changes after a message was scheduled.",
    "intro": "An agency schedules a case study for two days after a prospect requests a proposal. The prospect books a call that afternoon. Two days later they receive “Still interested in talking?” The email was relevant when it was scheduled. The relationship changed while the message was waiting.",
    "takeaway": "A campaign needs an explicit exit condition and a final eligibility check immediately before each send."
  }
];
