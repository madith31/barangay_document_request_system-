# Project proposal

**Project title:** Barangay Document Request System
**Group:** B
**Year and section:** BSIT 3-B
**Leader:** Madith Z. Ebrado
**Member:** Estrella M. Rosete

## Problem

Residents need barangay documents for jobs, school, medical assistance, and business permits. When requests are kept in a paper logbook, it takes time to find one request, and the same personal details are written again every time. Residents must return to the hall just to ask whether a document is ready.

## Users

- **Barangay staff** use the system at the counter to record and process requests.
- **Residents** benefit from faster answers, but do not use the system directly in this version.

## Objectives

1. Keep one record per resident and reuse it for every request.
2. Record each request with its document, purpose, copies, and fee.
3. Show the status of every request from filing to release.
4. Let staff find any request or resident by search and filters.

## Scope

**Included:** residents, document types, document requests, status tracking, search, filters, pagination, and a dashboard.

**Not included:** staff login, online filing by residents, online payment, SMS or email notices, and printing of the certificate.

## Entities

See the [ERD](ERD.md). `residents` and `document_types` each have a one-to-many relationship with `document_requests`.

## Endpoint list

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/dashboard` | Summary counts |
| GET | `/api/residents` | List and search residents |
| POST | `/api/residents` | Add a resident |
| GET, PUT, DELETE | `/api/residents/:id` | View, edit, or delete a resident |
| GET | `/api/document-types` | List document types |
| POST | `/api/document-types` | Add a document type |
| GET, PUT, DELETE | `/api/document-types/:id` | View, edit, or delete a document type |
| GET | `/api/requests` | List, search, and filter requests |
| POST | `/api/requests` | Add a request |
| GET, PUT, DELETE | `/api/requests/:id` | View, edit, or delete a request |
| PATCH | `/api/requests/:id/status` | Move a request to its next status |

## Wireframes

![Wireframes of the dashboard, request list, request details, and request form](images/wireframes.png)

## Task assignment

| Area | Madith Z. Ebrado | Estrella M. Rosete |
| --- | --- | --- |
| Database | Schema, relationships | Sample data |
| Server | Residents and document types: routes, controllers, queries, validation | Document requests, status flow, and dashboard: routes, controllers, queries, validation |
| Server, shared | Project setup, configuration, database connection | Error handling, 404 |
| Client | Resident and document type pages and forms | Request pages and form, dashboard |
| Client, shared | `useForm`, form fields, validation | `api.ts`, `useLoad`, layout and styles |
| Documents | ERD, README | API documentation, Thunder Client collection |
| Presentation | Slides 1 to 5 | Slides 6 to 10 |
