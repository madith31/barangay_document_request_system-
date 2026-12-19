# API documentation

Base URL: `http://localhost:4000/api`

Requests and responses use JSON. Send `Content-Type: application/json` with every body.

## Status codes

| Code | When it is used |
| --- | --- |
| 200 | The record was read or updated |
| 201 | A record was created |
| 204 | A record was deleted. The response has no body |
| 400 | The body, ID, or query parameter is not valid |
| 404 | The record or address does not exist |
| 409 | The request is valid, but the record's current state does not allow it, such as deleting a resident who still has requests |
| 413 | The request body is larger than 100 KB |
| 500 | Something unexpected failed on the server |
| 503 | The database cannot be reached or is not set up. The message says what to check, such as starting MySQL |

## Errors

Every error has the same shape. `fields` appears only when specific fields need fixing.

```json
{
  "error": {
    "message": "Some of the information is not valid.",
    "fields": {
      "firstName": "First name is required.",
      "contactNumber": "Contact number must be 11 digits and start with 09."
    }
  }
}
```

```json
{
  "error": {
    "message": "Resident 999999 was not found."
  }
}
```

## Lists

Every list endpoint returns one page of records and accepts these query parameters:

| Parameter | Default | Meaning |
| --- | --- | --- |
| `page` | 1 | Page number |
| `limit` | 10 | Records per page, up to 100 |
| `search` | none | Text to look for |

---

## Residents

| Method | Endpoint | Body | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/residents` | none | 200 | 400 |
| GET | `/residents/:id` | none | 200 | 400, 404 |
| POST | `/residents` | Resident | 201 | 400 |
| PUT | `/residents/:id` | Resident | 200 | 400, 404 |
| DELETE | `/residents/:id` | none | 204 | 400, 404, 409 |

`search` matches the name, purok, or contact number.

**Body**

| Field | Rules |
| --- | --- |
| `firstName`, `lastName` | Required, up to 60 characters |
| `middleName` | Optional, up to 60 characters |
| `birthDate` | Required, `YYYY-MM-DD`, from 1900 up to today |
| `sex` | `Male` or `Female` |
| `civilStatus` | `Single`, `Married`, `Widowed`, or `Separated` |
| `address` | Required, up to 160 characters |
| `purok` | Required, up to 40 characters |
| `contactNumber` | Required, 11 digits starting with `09` |
| `email` | Optional, a valid email address |

```json
{
  "firstName": "Andrea",
  "middleName": "Lim",
  "lastName": "Evangelista",
  "birthDate": "2002-04-18",
  "sex": "Female",
  "civilStatus": "Single",
  "address": "9 Acacia St.",
  "purok": "Purok 2",
  "contactNumber": "09170009999",
  "email": "andrea@example.com"
}
```

**Sample response: 201**

```json
{
  "id": 15,
  "firstName": "Andrea",
  "middleName": "Lim",
  "lastName": "Evangelista",
  "birthDate": "2002-04-18",
  "sex": "Female",
  "civilStatus": "Single",
  "address": "9 Acacia St.",
  "purok": "Purok 2",
  "contactNumber": "09170009999",
  "email": "andrea@example.com",
  "requestCount": 0,
  "createdAt": "2026-12-17T02:11:49.000Z",
  "updatedAt": "2026-12-17T02:11:49.000Z"
}
```

---

## Document types

| Method | Endpoint | Body | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/document-types` | none | 200 | 400 |
| GET | `/document-types/:id` | none | 200 | 400, 404 |
| POST | `/document-types` | Document type | 201 | 400 |
| PUT | `/document-types/:id` | Document type | 200 | 400, 404 |
| DELETE | `/document-types/:id` | none | 204 | 400, 404, 409 |

`search` matches the name. `?active=true` returns only documents that are offered now.

**Body**

| Field | Rules |
| --- | --- |
| `name` | Required, up to 80 characters, not used by another document type |
| `description`, `requirements` | Required, up to 255 characters |
| `fee` | Number from 0 to 9999, up to 2 decimal places |
| `processingDays` | Whole number from 1 to 60 |
| `isActive` | `true` or `false`. Defaults to `true` |

```json
{
  "name": "Certificate of Good Moral Character",
  "description": "Certifies that a resident has a good reputation in the barangay.",
  "requirements": "Valid ID",
  "fee": 40,
  "processingDays": 1,
  "isActive": true
}
```

**Sample response: 201**

```json
{
  "id": 6,
  "name": "Certificate of Good Moral Character",
  "description": "Certifies that a resident has a good reputation in the barangay.",
  "requirements": "Valid ID",
  "fee": 40,
  "processingDays": 1,
  "isActive": true,
  "requestCount": 0,
  "createdAt": "2026-12-17T02:11:49.000Z",
  "updatedAt": "2026-12-17T02:11:49.000Z"
}
```

---

## Document requests

| Method | Endpoint | Body | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/requests` | none | 200 | 400 |
| GET | `/requests/:id` | none | 200 | 400, 404 |
| POST | `/requests` | Request | 201 | 400 |
| PUT | `/requests/:id` | Request | 200 | 400, 404, 409 |
| PATCH | `/requests/:id/status` | Status | 200 | 400, 404, 409 |
| DELETE | `/requests/:id` | none | 204 | 400, 404 |

`search` matches the reference number, resident name, or purpose. Lists also accept `status`, `documentTypeId`, and `residentId`, and filters can be combined:

`GET /requests?status=Pending&limit=1`

```json
{
  "data": [
    {
      "id": 16,
      "referenceNo": "BR-2026-0016",
      "residentId": 3,
      "residentName": "Jhoanna Villanueva",
      "documentTypeId": 1,
      "documentTypeName": "Barangay Clearance",
      "purpose": "Employment requirement",
      "copies": 2,
      "totalFee": 100,
      "status": "Pending",
      "remarks": null,
      "requestedAt": "2026-12-17T02:09:19.000Z",
      "releasedAt": null,
      "updatedAt": "2026-12-17T02:09:19.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 1,
    "total": 3,
    "totalPages": 3
  }
}
```

### Create or update a request

| Field | Rules |
| --- | --- |
| `residentId` | Required, an existing resident |
| `documentTypeId` | Required, an existing document type that is offered |
| `purpose` | Required, up to 160 characters |
| `copies` | Whole number from 1 to 10 |
| `remarks` | Optional, up to 255 characters |

The server sets `referenceNo`, `status`, and `totalFee` (fee x copies). Only Pending and Processing requests can be updated; others return 409.

```json
{
  "residentId": 1,
  "documentTypeId": 1,
  "purpose": "Employment requirement",
  "copies": 2,
  "remarks": null
}
```

**Sample response: 201**

```json
{
  "id": 17,
  "referenceNo": "BR-2026-0017",
  "residentId": 1,
  "residentName": "Maricel Dela Cruz",
  "documentTypeId": 1,
  "documentTypeName": "Barangay Clearance",
  "purpose": "Employment requirement",
  "copies": 2,
  "totalFee": 100,
  "status": "Pending",
  "remarks": null,
  "requestedAt": "2026-12-17T02:11:49.000Z",
  "releasedAt": null,
  "updatedAt": "2026-12-17T02:11:49.000Z"
}
```

### Change the status

| From | Can move to |
| --- | --- |
| Pending | Processing, Rejected |
| Processing | Ready, Rejected |
| Ready | Released |
| Released, Rejected | none |

`remarks` is required when the status is `Rejected`. Any other move returns 409.

```json
{
  "status": "Processing"
}
```

**Sample response: 200**

```json
{
  "id": 17,
  "referenceNo": "BR-2026-0017",
  "residentId": 1,
  "residentName": "Maricel Dela Cruz",
  "documentTypeId": 1,
  "documentTypeName": "Barangay Clearance",
  "purpose": "Employment requirement",
  "copies": 2,
  "totalFee": 100,
  "status": "Processing",
  "remarks": null,
  "requestedAt": "2026-12-17T02:11:49.000Z",
  "releasedAt": null,
  "updatedAt": "2026-12-17T02:11:49.000Z"
}
```

---

## Dashboard

| Method | Endpoint | Success |
| --- | --- | --- |
| GET | `/dashboard` | 200 |

`popularDocuments` and `waitingLongest` hold up to 5 items each. This sample is shortened.

```json
{
  "statusCounts": {
    "Pending": 3,
    "Processing": 4,
    "Ready": 3,
    "Released": 6,
    "Rejected": 1
  },
  "totalResidents": 15,
  "totalRequests": 17,
  "feesCollected": 460,
  "popularDocuments": [
    {
      "id": 1,
      "name": "Barangay Clearance",
      "requestCount": 6
    },
    {
      "id": 2,
      "name": "Certificate of Residency",
      "requestCount": 4
    }
  ],
  "waitingLongest": [
    {
      "id": 11,
      "referenceNo": "BR-2026-0011",
      "residentId": 13,
      "residentName": "Rowena Soriano",
      "documentTypeId": 4,
      "documentTypeName": "Barangay Business Clearance",
      "purpose": "New carinderia permit",
      "copies": 1,
      "totalFee": 300,
      "status": "Processing",
      "remarks": "Waiting for proof of business address.",
      "requestedAt": "2026-12-14T02:09:19.000Z",
      "releasedAt": null,
      "updatedAt": "2026-12-17T02:09:19.000Z"
    }
  ]
}
```
