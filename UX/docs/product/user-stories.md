# Course Algérie --- V1 User Stories & User Flows

**Version:** 1.0\
**Target:** Q1 2027\
**Status:** Active Development\
**Purpose:** Canonical product-level inventory of V1 user stories and their main flows. This
document is intended to align Product, UX/UI, Backend and Frontend before API contracts and screen
design.

---

# 0. Product principles

Course Algérie is a multi-tenant platform for running, trail, ultra-endurance and hiking events in
Algeria.

V1 contains four isolated applications:

- **Main Web / Runner** --- public discovery and runner account.
- **Organizer** --- event, race, registration, finance and staff management.
- **Staff** --- payment review and field/check-in operations.
- **Superadmin** --- administration, moderation, finance, compliance and platform management.

The same backend/business data is shared, but authentication, sessions and permissions are isolated
by application/role.

## Important product rules

1.  A runner should be asked only for information/choices that genuinely require a user decision.
2.  During registration, the system determines the applicable race group/category from the runner's
    profile and eligibility. The runner does **not** manually choose incompatible race groups or
    categories.
3.  The main optional runner choice during registration is the **eligible public wave/sas**, when
    multiple compatible waves exist.
4.  Waves can expose an estimated level and reference performance to make the correct sas easy to
    choose. These indicators are informational unless explicitly configured as eligibility
    conditions.
5.  `EXTERNAL_REDIRECT` races are informational on Course Algérie and redirect the runner to the
    organizer's external registration system. They do not use Course Algérie registration quotas,
    payment processing, bib assignment, Pass QR or event bib-fee billing.
6.  A FREE integrated registration costs the runner **0 DA**, requires no runner payment transaction
    and still counts as a successful registration for platform billing.
7.  Platform billing is based on successful integrated registrations, not on whether the runner
    actually paid.
8.  Superadmin is not only a moderator: Superadmin can create organizer content and operate it on
    behalf of organizers who are not yet members, then invite the real organizer and transfer
    control.
9.  Public organizer pages are **presentation/showcase pages**, not public KYC/legal profiles.
10. Sensitive documents such as health proofs, payment receipts, proxy CNI and KYC documents are
    private and access-controlled.

---

# A. Public Discovery

## A1 --- Browse events

**As a visitor/runner, I want to browse available events so that I can discover races.**

Flow: 1. Open the event catalogue. 2. See available events. 3. Browse event cards. 4. Open an event.

## A2 --- Search events

Search events by relevant text such as event name, location or organizer.

## A3 --- Filter events

Filter events by relevant public criteria such as date, location, discipline, race format and
availability.

## A4 --- Sort events

Sort public event results according to available sorting options.

## A5 --- View calendar

View events through a calendar, including official and predictive/recurring event information where
applicable.

## A6 --- View event

View the public event page including: - event information - location - races - dates - pricing -
availability - registration method - organizer presentation - event content - relevant
documents/information

Progressive visibility using `reveal_at` is supported.

## A7 --- View race

View a race including: - distance/format - time limit where applicable - GPX/profile -
D+/D-/altitude information where available - waves - participation conditions - categories -
required equipment - aid stations - rewards - additional documents - price - availability -
registration method

## A8 --- View organizer presentation page

**As a visitor, I want to see an organizer's public presentation page.**

This is a showcase/landing page, not a public administrative profile.

Possible content: - logo - name - description - presentation text - website - social links - public
contact information - photos/gallery - organized races/events

The organizer controls its presentation content.

Private information such as KYC, legal documents and banking details is not exposed.

If the organizer has not yet claimed/joined the platform, the page must visibly indicate that the
content is managed by Course Algérie.

## A9 --- View organizer races

View the events/races associated with the organizer presentation page.

## A10 --- View informational pages

Access public informational pages such as: - About - Contact - Become an organizer - legal/public
informational content as applicable

## A11 --- Contact Course Algérie

Submit a public contact request and access official contact/social links.

---

# B. Runner Account & Profile

## B1 --- Create runner account

Create an account with the required personal information.

## B2 --- Login

Log in to the Runner application.

## B3 --- Login with Google

Authenticate through Google OAuth.

Google OAuth is available for Runner accounts only.

## B4 --- Logout

End the current authenticated session.

## B5 --- Verify email

Verify the runner's email address.

## B6 --- Recover password

Request and complete password recovery.

## B7 --- View profile

View personal runner information and account information.

## B8 --- Edit profile

Update editable profile information.

## B9 --- Manage personal information

Manage information used by the platform and race eligibility, such as: - identity information - date
of birth - sex where relevant to race eligibility - phone - address - other required runner
information

## B10 --- Verify phone

Verify the runner's phone number when required.

## B11 --- Upload profile picture

**As a runner, I want to upload a profile picture so that my account has a personal image.**

The image is optional.

When the account is created through Google OAuth, the Google profile picture can be used as the
initial Course Algérie profile picture.

The Course Algérie profile picture then belongs to the Course Algérie profile and is not
continuously synchronized with Google.

## B12 --- Remove profile picture

Remove the current profile picture and return to the default avatar state.

## B13 --- Manage security and sessions

View/manage relevant security and active sessions.

## B14 --- View notification center

View platform notifications.

---

# C. Runner Health Proofs

## C1 --- View health proofs

View existing medical certificates and sports licenses.

## C2 --- Upload health proof

Upload a medical certificate or sports license.

## C3 --- Replace health proof

Upload a new/replacement proof.

## C4 --- Track health proof expiration

View expiration dates/status.

## C5 --- Reuse valid health proof

Reuse a valid existing health proof during registration instead of uploading it again.

## C6 --- Receive health proof expiration alert

Receive configurable expiration notifications.

## C7 --- Handle expired health proof warning

An expired proof produces a warning in V1 rather than a universal platform-level hard block.

Race-specific requirements may still require validation.

---

# D. Event/Race Participation Eligibility

This is primarily a system-driven domain. The runner should not manually configure eligibility when
it can be derived automatically.

## D1 --- Determine eligible race configuration

**As a runner, I want the system to determine which race configuration applies to me so that I do
not have to understand internal race-group rules.**

The system evaluates relevant information such as: - age - sex - category restrictions - minimum
age - ITRA points - prior result - custom participation conditions - required health proof - other
configured eligibility requirements

Example:

> Male, 27 years old → automatically mapped to the applicable Male 18--29 race group/category.

Incompatible race groups/categories are not presented as choices.

## D2 --- Check eligibility

Determine whether the runner can participate.

Possible result: - `ELIGIBLE` - `NOT_ELIGIBLE` - `WARNING`

## D3 --- Explain eligibility result

Show the runner why a condition is not satisfied or why a warning exists.

---

# E. Registration

Registration is the core runner workflow.

## E1 --- Start registration

Start registration from an integrated race.

## E2 --- Select race

Enter the registration flow for the selected race.

For normal UI, the race is already selected by the runner by clicking Register.

## E3 --- Determine eligible race group/category

The system automatically determines the applicable race group/category.

The runner does not manually choose incompatible race groups or categories.

## E4 --- Select eligible wave

If several compatible public waves exist, allow the runner to choose among them.

A wave may expose: - start time - estimated level - reference performance - equivalent race/chrono -
descriptive guidance

Example:

> Intermediate --- approximately equivalent to 1h30--1h45 on a half marathon.

These performance indicators are guidance unless explicitly configured as eligibility requirements.

If only one compatible wave exists, no unnecessary choice is required.

Private waves are not available as normal public runner choices.

## E5 --- Check eligibility

Run the final eligibility check before the registration can be confirmed.

## E6 --- Attach health proof

Attach an existing valid health proof or upload a new one when the race requires it.

## E7 --- Complete required information

Provide missing information required by the race/registration configuration.

## E8 --- Complete required documents

Complete race-specific required documents.

## E9 --- Acknowledge required documents

Explicitly acknowledge documents/conditions that require runner acceptance.

## E10 --- Upload required documents

Upload documents required by the race.

## E11 --- Review registration

Show the runner a final review before confirmation.

The review should include: - event/race - automatically determined category/group - selected wave -
runner information - documents/proofs - final price - relevant warnings - required acknowledgements

## E12 --- View final price

Show the final client price.

For PAID races, the runner sees the final bib price.

For FREE races:

> **Inscription gratuite --- aucun paiement requis.**

## E13 --- Detect duplicate registration

Prevent duplicate active registration for the same race.

## E14 --- Display multiple-race warning

If the runner is already registering for another race in the same event, display an informational
warning.

This does not automatically block registration.

## E15 --- Display nearby-race warning

Warn when another registration exists for a nearby race, where the product considers this useful.

This is informational unless a separate business rule says otherwise.

## E16 --- Display date/time overlap warning

Warn when the runner has another race whose actual date/time overlaps.

This is informational unless a separate business rule says otherwise.

## E17 --- Reserve registration slot

For capacity-controlled integrated races: 1. Check availability. 2. Atomically protect quota. 3.
Create a temporary registration lock. 4. Hold the slot for up to 15 minutes. 5. Prevent another
runner from consuming the same protected slot.

Redis is used for the registration lock and PostgreSQL transactional protection is used for quota
integrity.

## E18 --- Release registration slot

Release the temporary slot when: - registration succeeds/finalizes, - registration is
abandoned/cancelled where applicable, - or the 15-minute lock expires.

Expired locks release the slot immediately.

There is no waitlist in V1.

## E19 --- Confirm registration

After all required validation/payment conditions are satisfied, transition the registration to
`CONFIRMED`.

Successful registration is the fundamental platform billing event.

---

# F. Runner Payment

## F1 --- View payment requirements

Understand whether payment is required and what amount is due.

## F2 --- Select/use supported manual payment method

For integrated PAID races, supported V1 methods include: - cash handover - manual proof such as CCP,
BaridiMob or bank transfer

The manual method does not change the final client price.

## F3 --- Submit payment proof

Upload a payment proof when required.

## F4 --- View payment review status

See whether payment is: - pending - under review - paid - rejected/anomalous - otherwise applicable

## F5 --- Receive payment anomaly notification

Receive a notification when a payment requires attention.

## F6 --- Complete FREE registration without payment

For a FREE race: - final runner price = 0 DA - no payment method - no payment proof - no runner
payment transaction - payment state = `NOT_REQUIRED` - successful validation can lead directly to
`CONFIRMED`

FREE still generates organizer platform billing with the applicable 50% platform-fee reduction.

---

# G. Runner Registration Management

## G1 --- View registrations

View registration history.

## G2 --- View registration details

View the full status/details of a registration.

## G3 --- View confirmed Pass

View the Pass associated with a confirmed registration.

## G4 --- Access registration status

Understand states such as: - `PENDING_PAYMENT` - `CONFIRMED` - `CANCELLED` - `REJECTED` -
`DISQUALIFIED`

## G5 --- Transfer registration/bib

Transfer a registration/bib to another runner where allowed.

## G6 --- Generate transfer token

Generate/use a transfer token with an expiration.

## G7 --- Accept transfer

Recipient accepts the transfer after eligibility checks.

## G8 --- Revalidate transfer eligibility

Revalidate eligibility when the transfer is accepted.

## G9 --- Validate transfer health proof

Validate required health proof during transfer acceptance.

## G10 --- View transfer history

View transfer history.

Runner-to-runner financial settlement remains outside the platform in V1.

Direct race upgrade/downgrade is not supported in V1.

---

# H. Organizer Account & Presentation

## H1 --- Create organizer account

Create/activate an organizer account.

## H2 --- Verify organizer account

Complete required account verification.

## H3 --- View organizer dashboard

View organizer activity and business overview.

## H4 --- Customize organizer presentation

Customize the public organizer showcase page.

## H5 --- Manage organizer branding

Manage public logo, images and presentation content.

## H6 --- Manage organizer public links/contact

Manage public website, social links and contact information.

## H7 --- Manage subscription

View/manage the applicable subscription.

## H8 --- View contracts/payment terms

View applicable contracts and payment terms.

## H9 --- Sign contract online

Sign an applicable contract online.

## H10 --- Record contract signed in person

Allow a contract to be recorded as signed in person by the appropriate administrative workflow.

---

# I. Organizer Events

## I1 --- View events

View organizer events.

## I2 --- Create event

Create an event.

## I3 --- Edit event

Edit event content and configuration.

## I4 --- Configure event visibility

Manage draft/publish visibility and progressive visibility where applicable.

## I5 --- Manage event series/editions

Associate events with a series/edition structure.

## I6 --- Manage localization

Manage multilingual event content.

## I7 --- Manage event media

Manage: - cover - logo - gallery

## I8 --- Manage public organizer contacts

Configure public organizer/event contact information.

## I9 --- Configure reveal date

Configure `reveal_at` where applicable.

## I10 --- Postpone event

Record an event postponement and trigger applicable notifications/workflows.

## I11 --- Cancel event

Record event cancellation and trigger applicable workflows.

## I12 --- Terminate event

Terminate an event according to the lifecycle rules.

## I13 --- Manage content revisions

Create revisions of event content when moderation is required.

---

# J. Organizer Race Configuration

## J1 --- Create race

Create a race inside an event.

## J2 --- Edit race

Edit race information.

## J3 --- Configure race format

Configure standard or time-limited race.

## J4 --- Configure distance

Set race distance.

## J5 --- Configure time limit

Configure a time limit where applicable.

## J6 --- Configure distance per lap

For timed races, configure optional distance-per-lap.

## J7 --- Upload GPX

Upload a GPX file.

## J8 --- Calculate route metrics

Automatically calculate: - distance - D+ - D- - minimum altitude - maximum altitude - elevation
profile

## J9 --- Override route metrics

Manually override calculated metrics where necessary.

## J10 --- Configure aid stations

Create/configure aid stations.

## J11 --- Configure time barriers

Configure global/checkpoint time barriers.

In V1 these are informational/declarative rather than a full live timing engine.

## J12 --- Configure participation conditions

Configure: - minimum age - ITRA points - prior result - custom conditions

## J13 --- Configure required equipment

Configure mandatory/recommended equipment.

## J14 --- Configure categories

Configure race-specific categories.

## J15 --- Configure rewards

Configure rewards/reward groups.

## J16 --- Configure additional documents

Attach required race/event documents.

## J17 --- Configure race pricing

Configure PAID or FREE mode.

## J18 --- Configure registration mode

Choose: - `INTEGRATED` - `EXTERNAL_REDIRECT`

For `EXTERNAL_REDIRECT`, configure the external registration URL.

## J19 --- Configure registration closing

Choose: - fixed closing datetime - manual organizer closure

`max_participants` may be nullable.

Unlimited-capacity races remain open until configured closure or manual closure.

---

# K. Multi-stage Races

## K1 --- Create race group

Create a multi-stage `RaceGroup`.

## K2 --- Add stages

Add multiple linked race stages.

## K3 --- Configure one registration for multiple stages

Configure one registration, one price and one Pass QR for the group.

## K4 --- View linked stages

Allow runner/organizer to understand the stages belonging to the race group.

Parallel independent races remain independent registrations.

---

# L. Organizer Registration Management

## L1 --- View registration queue

View registrations and their statuses.

## L2 --- Filter registrations

Filter by event, race, wave, category, status and relevant operational criteria.

## L3 --- View registration details

View runner and registration details permitted to the organizer.

## L4 --- Review runner payment

Review manual payment submissions.

## L5 --- Approve runner payment

Approve a valid payment.

## L6 --- Reject runner payment

Reject an invalid payment.

## L7 --- Mark payment anomaly

Mark a suspicious/ambiguous payment for anomaly handling.

## L8 --- Correct/reverse payment state

Apply an auditable correction/reversal where supported.

## L9 --- Apply organizer waiver

Mark runner payment as `WAIVED_BY_ORGANIZER`.

Important: - waiver means the organizer stops trying to collect runner money; - it does not mean
Course Algérie received money; - platform fees acquired by successful registration remain due.

## L10 --- View payment history

View payment history and audit information.

---

# M. Waves & Quotas

## M1 --- Create wave

Create a race wave/sas.

## M2 --- Edit wave

Edit wave configuration.

## M3 --- Make wave public/private

Control whether a wave is publicly selectable.

## M4 --- Configure wave start

Set wave start time.

## M5 --- Configure wave description

Add runner-facing guidance.

## M6 --- Configure estimated level

Define an estimated level such as: - beginner - intermediate - advanced - elite

The exact vocabulary can be configured by product.

## M7 --- Configure reference performance

Provide an indicative reference such as: - equivalent to \~1h30 half marathon - equivalent to \~42
min 10K - performance range

This is guidance unless explicitly configured as a hard eligibility condition.

## M8 --- Restrict wave by category

Limit wave eligibility to configured categories.

## M9 --- Create quota pool

Create quota pools.

## M10 --- Configure race quota

Configure a quota at race level.

## M11 --- Configure wave quota

Configure a quota at race + wave level.

## M12 --- Configure category quota

Configure a quota at race + wave + category level.

## M13 --- Configure automatic quota

Use automatic quota allocation.

## M14 --- Configure controlled phased quota

Use controlled quota phases.

## M15 --- Manage quota reallocation

Manage pending/reallocation operations for controlled pools.

## M16 --- View quota usage

View current and remaining quota.

## M17 --- Close quota

Close a quota/wave when applicable.

## M18 --- Protect quota atomically

The system must prevent overselling under concurrent registrations.

This is a business requirement, not merely an implementation detail.

## M19 --- Manage 15-minute registration locks

Temporary registration slot locks expire after 15 minutes and release the slot.

No V1 waitlist exists.

---

# N. Organizer Bib Management

## N1 --- Assign sequential bib

Assign bib sequentially after successful registration.

## N2 --- Reserve Elite/VIP bib

Reserve specific bibs manually.

Reserved bibs are excluded from public stock.

## N3 --- Assign Elite/VIP by invitation

Assign reserved bibs to invited Elite/VIP runners.

## N4 --- Override bib

Organizer can manually override a bib with audit history.

## N5 --- Override wave

Organizer can manually override a runner's wave with audit history.

## N6 --- Transfer bib

Transfer bib/registration between runners.

---

# O. Pickup, Check-in & Fulfillment

## O1 --- Configure pickup sessions

Create one or more pickup sessions.

## O2 --- Configure multi-day pickup

Configure multi-day pickup periods.

## O3 --- Configure excluded dates

Exclude dates from pickup availability.

## O4 --- Configure daily schedule overrides

Override schedules for specific days.

## O5 --- Configure pickup audience

Target applicable runner audiences.

## O6 --- Configure pickup locations

Configure pickup locations.

## O7 --- Configure check-in locations

Configure check-in locations.

## O8 --- Configure equipment items

Configure equipment/items to be fulfilled.

## O9 --- Scan Pass QR

Staff scans the runner Pass QR.

## O10 --- Validate Pass

Validate Pass authenticity and eligibility.

The Pass QR uses HMAC-SHA256 and must support anti-double-scan protection.

## O11 --- Fallback runner search

Authorized staff can search for a runner when QR scanning is unavailable.

## O12 --- Check in runner

Record runner check-in.

## O13 --- Check out runner

Record checkout where applicable.

## O14 --- Fulfill equipment item

Record per-item fulfillment.

## O15 --- Full fulfillment

Mark all applicable items as fulfilled.

## O16 --- Partial fulfillment

Mark only supplied items as fulfilled.

## O17 --- Track remaining fulfillment

Track remaining/reliquat items.

## O18 --- Proxy pickup

Allow an authorized person to pick up for another runner.

## O19 --- Capture proxy CNI

Capture and securely store required proxy identity documentation.

## O20 --- Notify runner of proxy pickup

Automatically notify the runner after proxy pickup.

No full offline synchronization is included in V1.

---

# P. Organizer Staff Management

## P1 --- Invite staff

Organizer invites a staff member.

## P2 --- Manage staff

View, manage and deactivate staff access.

## P3 --- Assign payment staff role

Assign `STAFF_PAYMENT`.

Permissions: - payment receipt review - payment anomaly handling - payment history

No unrelated field/check-in access.

## P4 --- Assign check-in staff role

Assign `STAFF_CHECKIN`.

Permissions: - QR scanning - Pass validation - runner operational information - check-in/check-out -
equipment fulfillment - proxy pickup

No financial access.

## P5 --- Reuse staff account

A staff account may be reused across multiple organizers/events according to assigned permissions.

---

# Q. Organizer Finance

## Q1 --- View event financial dashboard

View: - successful registrations - quota usage - gross runner amount collected - platform fee - net
amount actually collected by organizer - amount already paid to Course Algérie - remaining amount
due - invoice history - settlement history

## Q2 --- View FREE event finances

For FREE events, show separately: - successful registrations - gross collected = 0 DA - platform fee
due - amount already paid - remaining amount due

Never represent an uncollected platform fee as negative runner cash collected.

## Q3 --- View invoices

View organizer invoices.

Supported invoice concepts include: - subscription invoices - event bib-fee invoices -
notification-credit invoices - provisional billing - final billing - reconciliation billing - debit
invoices - credit notes

## Q4 --- View invoice details

View lines, metadata and due dates.

## Q5 --- View invoice history

View historical invoices and changes.

## Q6 --- View settlement history

View settlement movements.

## Q7 --- Make organizer payment

Record a payment toward an organizer invoice.

## Q8 --- Submit late payment proof

Submit proof for a payment where applicable.

## Q9 --- View remaining balance

View the remaining amount due.

## Q10 --- Receive payment reminders

Receive payment reminders.

## Q11 --- Export financial data

Export operational/financial data.

## Q12 --- Handle capacity-limited billing

For limited-capacity races, support billing before, during or after registration according to
contract.

Provisional billing can later be reconciled.

Possible reconciliation: - additional amount due - settled balance - credit note

## Q13 --- Handle no-capacity billing

For no-capacity races, final successful-registration count after closure drives billing.

## Q14 --- Understand platform billing basis

Organizer billing is based on successful integrated registrations.

`EXTERNAL_REDIRECT` creates no event bib-fee billing.

FREE registrations generate platform fees with the applicable 50% reduction.

---

# R. Organizer Notifications & Broadcasts

## R1 --- View notifications

View organizer notifications.

## R2 --- Create broadcast

Prepare mass communication.

Supported reasons: - postponement - cancellation - custom announcement

## R3 --- Submit broadcast for moderation

Broadcast content enters Superadmin moderation before sending.

## R4 --- Send transactional notifications

System sends relevant transactional notifications such as: - registration confirmation - payment
review/anomaly - health-proof expiration - event postponement - event cancellation -
pickup/check-in - proxy pickup

## R5 --- Use paid notification channels

Where enabled: - SMS - WhatsApp

These use prepaid notification credits.

## R6 --- Manage notification credits

Use a prepaid credit wallet.

Rules: - message pricing is versioned - credits decrement on successful delivery - no postpaid
usage - sending is blocked when credits are insufficient

---

# S. Staff Application --- Payment

## S1 --- Staff login

Authenticate into Staff application.

## S2 --- View contextual event home

See the events/organizers relevant to the staff role.

## S3 --- View payment queue

View payment submissions when assigned `STAFF_PAYMENT`.

## S4 --- View payment receipt

Open a payment receipt.

## S5 --- Approve payment

Approve a valid payment.

## S6 --- Reject payment

Reject an invalid payment.

## S7 --- Mark anomaly

Mark a payment anomaly.

## S8 --- View payment history

View authorized payment history.

No check-in or unrelated permissions are exposed to payment-only staff.

---

# T. Staff Application --- Check-in

## T1 --- Select pickup session

Choose the active pickup session.

## T2 --- Scan Pass

Scan runner Pass QR.

## T3 --- Validate Pass

Validate the Pass.

## T4 --- Search runner manually

Use authorized fallback search.

## T5 --- Check in/check out

Record operational check-in/check-out.

## T6 --- Fulfill equipment

Record full or partial fulfillment.

## T7 --- Process proxy pickup

Process authorized proxy pickup and required CNI capture.

No financial access is available to `STAFF_CHECKIN`.

---

# U. Superadmin Governance & Platform Operations

Superadmin is a separate administrative application with mandatory MFA/TOTP.

## U1 --- Superadmin login

Log into the isolated Superadmin application.

## U2 --- MFA/TOTP authentication

Complete mandatory MFA/TOTP authentication.

---

## Organizer governance

### U3 --- View organizers

View organizer accounts and their status.

### U4 --- Create organizer

Create an organizer record even when the organizer has not yet joined Course Algérie.

### U5 --- Invite organizer

Send an invitation to the organizer's email.

### U6 --- Link organizer account

When the invited organizer creates their account, link it to the existing organizer record.

Existing events/races/content remain attached.

### U7 --- Review KYC

Review organizer KYC documents.

### U8 --- Approve organizer

Approve an organizer.

### U9 --- Reject KYC

Reject KYC with the applicable reason/workflow.

### U10 --- Suspend organizer

Suspend an organizer.

---

## Superadmin-managed organizer content

### U11 --- Create organizer presentation

Create the public showcase/presentation for an organizer.

### U12 --- Edit organizer presentation

Maintain organizer showcase content.

### U13 --- Create event on behalf of organizer

Create an event even if the organizer has not yet joined the platform.

### U14 --- Create race on behalf of organizer

Create races on behalf of an organizer.

### U15 --- Edit event on behalf of organizer

Maintain event content.

### U16 --- Edit race on behalf of organizer

Maintain race content/configuration.

### U17 --- Configure registration on behalf of organizer

Configure integrated/external registration, pricing, closing and other registration settings.

### U18 --- Configure waves on behalf of organizer

Create/configure waves and guidance.

### U19 --- Configure quotas on behalf of organizer

Configure quota pools and allocation.

### U20 --- Manage event content on behalf of organizer

Maintain the majority of event content so that Course Algérie can populate the platform even before
organizer onboarding.

---

## Content moderation

### U21 --- Review event

Review event before publication when moderation is required.

### U22 --- Approve event

Approve event publication.

### U23 --- Reject event

Reject event with reason.

### U24 --- Review content revision

Review revised event/race/public content.

### U25 --- Approve content revision

Approve a content revision.

### U26 --- Reject content revision

Reject a content revision with reason.

---

## Ownership/control transfer

### U27 --- Transfer organizer control

Transfer management of an organizer's content from Course Algérie/Superadmin-managed state to the
organizer.

Important distinction:

- **creator** = who originally created the content
- **owner/organizer** = the organizer to whom the content belongs
- **manager/controller** = who currently has operational control

The creator can be Superadmin while the organizer remains the business owner.

### U28 --- Retain administrative oversight

Superadmin retains appropriate administrative access after organizer control is transferred.

### U29 --- Show unclaimed/managed status publicly

Public pages must clearly indicate when an organizer has not yet joined/claimed the platform and the
page/content is managed by Course Algérie.

After onboarding/claiming, the public presentation can display the appropriate verified/claimed
status.

---

# V. Superadmin Finance

## V1 --- View global finance

View platform-wide financial information.

## V2 --- Manage invoices

Create/manage organizer invoices.

## V3 --- Manage settlements

Record and manage organizer settlements.

## V4 --- Record cash payment

Record a cash payment entered by Superadmin.

## V5 --- Apply write-off

Write off organizer debt.

A `WRITE_OFF` is a debt waiver, **not a payment**.

## V6 --- Manage refunds/credits

Manage financial refunds/credits where supported.

## V7 --- Reconcile billing

Perform provisional/final/reconciliation billing.

## V8 --- Send payment reminders

Manage payment reminders.

## V9 --- View financial ledger

View traceable financial movements: - `PAYMENT` - `REFUND` - `OFFSET` - `WRITE_OFF`

Corrections use reversals/corrective movements instead of deleting history.

---

# W. Superadmin Pricing, Subscriptions & Payment Methods

## W1 --- Manage pricing

Configure platform pricing.

## W2 --- Manage subscription plans

Create/edit subscription plans.

## W3 --- Manage features

Define feature availability.

## W4 --- Manage special offers

Create/manage special offers.

## W5 --- Manage payment methods

Manage the platform payment-method catalogue.

## W6 --- Manage country/currency eligibility

Control where payment methods are available by country/currency.

---

# X. Legal, Privacy & Compliance

## X1 --- Manage legal documents

Manage versioned: - CGU - CGV - privacy documents - KYC-related documents - other applicable legal
documents

## X2 --- Apply role-specific legal documents

Define which legal documents apply to which roles/workflows.

## X3 --- Manage multilingual legal content

Maintain legal content in supported languages.

## X4 --- Record consent

Record versioned user consent.

## X5 --- Require re-acceptance

Require renewed consent when a legal document changes and re-acceptance is required.

## X6 --- Manage retention policies

Configure central retention policies.

## X7 --- Anonymize data

Anonymize data according to policy.

## X8 --- Archive data

Archive data according to policy.

## X9 --- Hard-delete permitted data

Perform controlled deletion where legally/product-wise permitted.

## X10 --- Journal retention execution

Keep an execution journal for retention operations.

## X11 --- Manage litigation holds

Prevent deletion/anonymization when a litigation hold applies.

## X12 --- Audit sensitive-media access

Log access to sensitive media.

Sensitive media includes: - health proofs - payment receipts - proxy CNI - KYC documents

## X13 --- Access sensitive media securely

Use short-lived signed URLs and appropriate secure storage.

Sensitive storage is encrypted at rest.

---

# Y. Notifications Infrastructure & Moderation

## Y1 --- Deliver email notifications

Send transactional email.

## Y2 --- Deliver push notifications

Send push notifications.

## Y3 --- Queue notifications

Use asynchronous notification processing.

## Y4 --- Retry notification delivery

Retry failed deliveries according to configured policy.

## Y5 --- Rate-limit notifications

Apply notification rate limits.

## Y6 --- Log notification delivery

Record notification delivery state/history.

## Y7 --- Moderate broadcast

Superadmin reviews broadcast content before sending.

## Y8 --- Approve broadcast

Approve broadcast.

## Y9 --- Reject broadcast

Reject broadcast with reason.

---

# Z. Audit & Governance

## Z1 --- Audit administrative actions

Record important Superadmin actions.

## Z2 --- Audit organizer actions

Record sensitive/configuration changes where required.

## Z3 --- Audit financial changes

Maintain immutable/traceable financial history.

## Z4 --- Audit registration-sensitive changes

Track important registration, bib, wave and eligibility changes.

## Z5 --- Audit sensitive media access

Record who accessed protected documents/media.

---

# AA. Core System / Reliability User Stories

These are system-level stories that support the user-facing workflows.

## AA1 --- Protect registration concurrency

The system must prevent two concurrent registrations from consuming the same limited slot.

## AA2 --- Protect quota transactionally

Quota changes must be atomic and transaction-safe.

## AA3 --- Expire registration locks

A temporary registration lock expires after 15 minutes and immediately releases the slot.

## AA4 --- Prevent duplicate active registration

The system must enforce duplicate-registration protection.

## AA5 --- Snapshot registration financial values

A successful registration stores the final client price and platform-fee values applicable at that
moment.

## AA6 --- Preserve financial history

Financial operations are traceable and historical records are not deleted to correct mistakes.

## AA7 --- Make financial operations idempotent

Repeated requests must not create duplicate financial effects.

## AA8 --- Scope API authorization

Every protected operation must enforce role, tenant, organizer, event and resource authorization as
applicable.

## AA9 --- Protect sensitive files

Sensitive files use access control, signed short-lived URLs and encrypted storage.

## AA10 --- Correlate requests

System logs support request correlation and structured observability.

## AA11 --- Backup and restore

Critical data can be backed up and restored.

## AA12 --- Support staging validation

Critical concurrency, security, load and restore scenarios are validated before production.

---

# AB. Registration State & Business Meaning

## Registration lifecycle

```text
PAID:
PENDING_PAYMENT
      ↓
CONFIRMED
      ↓
CANCELLED / REJECTED / DISQUALIFIED
```

FREE registration:

```text
Eligibility + documents validated
      ↓
CONFIRMED
```

## Runner payment lifecycle

```text
NOT_REQUIRED
PENDING
UNDER_REVIEW
ANOMALY_DETECTED
PAID
WAIVED_BY_ORGANIZER
```

`WAIVED_BY_ORGANIZER` does not mean Course Algérie received payment.

---

# AC. Main End-to-End Flows

## AC1 --- Public discovery → registration

```text
Browse events
  ↓
Search/filter
  ↓
View event
  ↓
View race
  ↓
Register
  ↓
Determine eligible race group/category
  ↓
Check eligibility
  ↓
Select compatible public wave (if multiple)
  ↓
Health proof/document validation
  ↓
Review
  ↓
Final price
  ↓
Duplicate/warning checks
  ↓
Reserve slot (capacity-limited)
  ↓
Payment / FREE confirmation
  ↓
CONFIRMED
  ↓
Pass available
```

## AC2 --- Capacity-limited registration

```text
Runner starts registration
        ↓
Eligibility
        ↓
Quota availability
        ↓
15-minute Redis lock
        ↓
Registration/payment workflow
        ↓
SUCCESS → slot permanently consumed
        OR
EXPIRATION/CANCEL → slot released
```

Both Redis locking and PostgreSQL transactional quota protection are required.

## AC3 --- FREE registration

```text
Race = FREE
   ↓
Price = 0 DA
   ↓
No payment method
   ↓
No payment proof
   ↓
No runner payment transaction
   ↓
Eligibility/documents validated
   ↓
CONFIRMED
   ↓
Platform fee still acquired
   ↓
50% FREE platform-fee reduction snapshot
```

## AC4 --- External registration

```text
Public race page
   ↓
Registration method = EXTERNAL_REDIRECT
   ↓
Runner clicks registration
   ↓
Redirect to organizer external URL
```

No Course Algérie: - quota - payment - bib assignment - Pass QR - event bib-fee billing

## AC5 --- Superadmin populates platform before organizer joins

```text
Superadmin
   ↓
Create organizer record
   ↓
Create organizer presentation
   ↓
Create event
   ↓
Create races
   ↓
Configure race data
   ↓
Publish/maintain according to moderation rules
   ↓
Public sees content
   ↓
Public sees "managed by Course Algérie" / unclaimed indication
```

## AC6 --- Organizer onboarding and control transfer

```text
Existing organizer record
        ↓
Superadmin sends invitation
        ↓
Organizer receives email
        ↓
Organizer creates account
        ↓
Account linked to existing organizer
        ↓
Existing events/races remain attached
        ↓
Superadmin transfers operational control
        ↓
Organizer manages content
        ↓
Superadmin retains administrative oversight
```

## AC7 --- Organizer payment review

```text
Runner submits manual payment proof
        ↓
Payment = UNDER_REVIEW
        ↓
Organizer/STAFF_PAYMENT reviews
        ↓
APPROVE → PAID
REJECT → rejected workflow
ANOMALY → anomaly workflow
```

## AC8 --- Pickup/check-in

```text
Staff login
   ↓
Select event/pickup session
   ↓
Scan Pass
   ↓
Validate Pass
   ↓
Check-in
   ↓
Fulfill equipment
   ↓
Full/partial fulfillment
   ↓
Optional checkout
```

Proxy:

```text
Proxy arrives
   ↓
Authorized lookup/Pass
   ↓
Capture CNI
   ↓
Validate proxy pickup
   ↓
Fulfill items
   ↓
Notify runner
```

## AC9 --- Organizer billing

```text
Successful integrated registrations
        ↓
Platform fee acquired
        ↓
Contract determines billing timing
        ↓
Provisional/final invoice where applicable
        ↓
Organizer settlement
        ↓
Ledger movement
        ↓
Remaining balance / settled / credit
```

---

# AD. V1 Explicit Exclusions

The following are **not V1 user stories**:

- Direct CIB / Edahabia / Chargily Pay e-payment
- Full offline Staff PWA synchronization
- Public volunteer registration / full Form Builder
- OCR extraction of payment receipts
- Direct race upgrade/downgrade
- Advanced anti-abuse fingerprinting/scoring
- Waitlists
- Lottery/draw engine
- Integrated race chronometer
- Live race timing
- Live GPS tracking
- Automated runner refunds
- Photo marketplace
- AI photo/bib recognition
- Advanced medical OCR
- Advanced BI/GMV analytics
- National performance index
- Facial biometric search

---

# AE. User Story → UX → API Contract Rule

Every implemented story should ultimately map through:

```text
User Story
    ↓
User Flow
    ↓
Screen(s)
    ↓
User Action
    ↓
API Contract
    ↓
Business Rule
    ↓
Database effect
    ↓
Test
```

The goal is that Product/UX, Backend and Frontend can work independently while sharing the same
source of truth.

## Recommended mapping format

---

Story Screen Action API Input Output

---

E1 Race detail Register `POST /registrations/start` raceId registration context

E4 Registration Select wave `POST /registrations/:id/wave` waveId updated registration

E5 Registration Check `POST /registrations/:id/eligibility-check` registrationId eligibility
eligibility result

E10 Review Confirm `POST /registrations/:id/confirm` confirmation registration data

L5 Payment review Approve `POST /payments/:id/approve` paymentId payment status

M1 Wave editor Create `POST /races/:id/waves` wave data wave

U13 Superadmin Create `POST /admin/organizers/:id/events` event data event event
----------------------------------------------------------------------------------------------------------------------

Exact endpoints are to be defined in the API contract phase.

---

# AF. V1 Definition of Done

V1 is complete when:

- all V1 Must-Have functionality is implemented and tested;
- PAID registration works end-to-end;
- FREE registration works without any runner payment transaction;
- FREE registration applies and snapshots the 50% platform-fee reduction;
- CONFIRMED registrations acquire platform fees immutably;
- organizer waivers do not create fake runner cash collection;
- organizer invoices, payments, refunds, credits and write-offs are fully traceable;
- limited-capacity and no-capacity billing both work;
- all four applications are functional and role-isolated;
- staff payment/check-in scopes are enforced;
- contracts can be signed online or recorded as signed in person;
- Superadmin can validate organizers and control financial/compliance workflows;
- Superadmin can populate the platform on behalf of non-member organizers;
- organizer invitation and account linking work;
- organizer control can be transferred without recreating existing content;
- concurrency, security, backup/restore and critical load scenarios pass staging validation;
- Business Rule → Database → API → Screen → Test coverage is signed off.

---

# AG. Suggested next documents

This document should remain product-level.

The next documents should be derived from it:

```text
docs/
├── product/
│   ├── user-stories.md          ← this document
│   ├── business-rules.md
│   └── user-flows.md
│
├── ux/
│   └── screens.md
│
└── api/
    └── openapi.yaml
```

The recommended implementation sequence is:

```text
1. Finalize user stories
2. Finalize business rules
3. Detail user flows
4. Define screens/wireframes
5. Map screens → actions → API contracts
6. Implement backend
7. Implement frontend
8. Validate end-to-end flows
```

This avoids designing API endpoints in isolation from the actual product behavior.
