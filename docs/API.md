# CareAI portal API (web and mobile app)

The web portal and the mobile app use the same APIs. These are for **agents**. Patients can only sign up, sign in and read their own basic details.

## 1. Basics

- **Base URL:** the API address (different for UAT and production). No `/v1` in the path. Swagger, at the API address itself, lists every field.
- **Login token:** send `Authorization: Bearer <token>` on every call except login and sign up.
- **`401`:** the token is missing or expired (the body is empty). Send the user to the login screen. Login returns `expires_At`.
- **Login limit:** 10 attempts per minute.

**Most responses are wrapped like this.** Your data is in `responseObj`:

```json
{
  "errorObj": [{ "errorCode": 0, "errorMessage": "Record found." }],
  "responseObj": {}
}
```

- `errorCode` `0` means success. Otherwise show `errorMessage` to the user.
- `204` (empty body) means nothing was found.
- **Two exceptions:** `/PortalAgentReferral/receipts` and `/PortalAgentReferral/statuses` return a plain list, with no wrapper.

The samples below show only the data.

## 2. Screens and calls

| Screen                          | Call                                                                     |
| ------------------------------- | ------------------------------------------------------------------------ |
| Login                           | `POST /Auth/portal-login`                                                |
| Dashboard                       | `GET /PortalDashboard`                                                   |
| Action Required                 | `GET /PortalLead/actions`                                                |
| Profile / Edit profile          | `GET /PortalProfile`, `POST /PortalProfile`                              |
| Referral & Invoice (commission) | `GET /PortalAgentReferral/receipts`, `GET /PortalAgentReferral/statuses` |
| Case list / case details        | `GET /PortalLead/search`, `GET /PortalLead/{claimNo}`                    |
| New case / edit case            | `POST /PortalLead/register`, `POST /PortalLead/update`                   |
| Upload / view a file            | `POST /PortalLead/upload-document`, `GET /PortalLead/document`           |

## 3. Login

`POST /Auth/portal-login`

```json
{ "User_Type": "AGENT", "Login_Id": "AG001", "Password": "••••••" }
```

`Login_Id` is the agent code or email. For patients use `"User_Type": "PATIENT"` and their member ID.

```json
{
  "user_Type": "AGENT",
  "user_Cd": "AG001",
  "user_Full_Name": "Agent Vinod",
  "email_Id": "agent@example.com",
  "calling_Cd": "",
  "mobile_No": "9876543210",
  "token": "eyJ...",
  "expires_At": "2026-12-22T10:00:00Z"
}
```

`GET /Auth/portal-me` returns the same details without the token.

Patient sign up: `POST /Auth/patient-signup` with `Full_Name`, `Email_Id`, `Password` (6 characters or more).

## 4. Dashboard

`GET /PortalDashboard` gives the whole screen in one call.

```json
{
  "stats": {
    "totalCases": 3,
    "newThisMonth": 2,
    "activeCases": 2,
    "inTreatment": 0,
    "closedCases": 1,
    "closedThisMonth": 1
  },
  "actions": [],
  "cases": [
    {
      "claimNo": "TID262700101",
      "patientName": "Pradyumna Tripathi",
      "memberId": "MEM262700065",
      "statusNm": "Additional Information Required",
      "canEdit": true
    }
  ]
}
```

`actions` holds the open items, in the same shape as Action Required below.

## 5. Action Required

`GET /PortalLead/actions?status=Open&page=1&pageSize=20`

- `status`: `Open` (default), `Closed` or `All`.
- `pageSize`: up to 100.
- Only requests raised by the CareAI team appear here.

```json
{
  "totalCount": 1,
  "page": 1,
  "pageSize": 20,
  "items": [
    {
      "itemId": "TID262700101:INFO",
      "actionType": "INFO",
      "priority": "High",
      "title": "More information needed — Pradyumna Tripathi",
      "description": "Our team needs more information on this case. ...",
      "patientName": "Pradyumna Tripathi",
      "claimNo": "TID262700101",
      "memberId": "MEM262700065",
      "status": "Open",
      "caseStatus": "Additional Information Required",
      "canEditCase": true,
      "requestedDocuments": [
        { "queryCd": "QR0001", "name": "Lab reports", "note": "" }
      ],
      "uploadUrl": "https://<app>/documents?claimNo=TID262700101&token=...",
      "raisedDt": null,
      "resolvedDt": null
    }
  ]
}
```

**What the screen should do**

| Item                                                  | Show                                                                                                     |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Open, has `requestedDocuments` and `uploadUrl`        | The document names and notes, and one **Upload documents** button that opens `uploadUrl` in the browser. |
| Open, has `requestedDocuments`, `uploadUrl` is `null` | "The upload link has expired or was already used. Ask our team to send it again."                        |
| Open, no `requestedDocuments`, `canEditCase` is true  | **Update registration** (the edit case screen).                                                          |
| Closed                                                | The text and dates (`raisedDt`, `resolvedDt`). No buttons.                                               |

The upload page is a CareAI web page. The app does not upload these files itself. Reload the list when the user comes back to the app.

## 6. Profile

`GET /PortalProfile` (agents)

```json
{
  "fullName": "Agent Vinod",
  "email": "agent@example.com",
  "mobileNo": "9876543210",
  "nationalityCd": "IND",
  "nationalityNm": "India"
}
```

`POST /PortalProfile` saves changes. **Email cannot be changed.**

```json
{ "fullName": "Agent Vinod", "mobileNo": "9876543210", "nationalityCd": "IND" }
```

- Always send all three fields. An empty `nationalityCd` clears the nationality.
- `fullName`: required, up to 150 characters.
- `mobileNo`: required, 5 to 20 characters (digits, spaces, `-`, and `+` at the start).
- Nationality list: `GET /PortalMaster/dropdown?mode=ddlNationality`.

## 7. Referral & Invoice (commission)

`GET /PortalAgentReferral/receipts` (plain list). Optional `?status=AWAITING`, `PROCESSING` or `PAID`.

```json
[
  {
    "invoiceNo": "AGR000005",
    "date": "2026-12-21",
    "claimNo": "TID262700090",
    "memberName": "Deepti Ramswaroop Naraniya",
    "hospital": "Sri Balaji Action Medical Institute",
    "treatmentType": "TT0001",
    "commissionUsd": 85.0,
    "status": "AWAITING",
    "statusNm": "Agent Invoice Awaiting"
  }
]
```

- Show `statusNm` to the user. Use `status` in code, because names can change.
- `invoiceNo` is empty until a receipt is raised.
- `commissionUsd` can be `null`; show "—".

`GET /PortalAgentReferral/statuses` (plain list) gives the names for tabs and totals:

```json
[{ "status": "AWAITING", "code": 101, "name": "Agent Invoice Awaiting" }]
```

## 8. Cases

`GET /PortalLead/search?searchBy=Name&searchVal=`

`searchBy` is `Name`, `Email_Id` or `Member_Id`. An empty `searchVal` returns all the agent's cases.

```json
[
  {
    "claimNo": "TID262700102",
    "memberId": "MEM262700076",
    "memberName": "Khushal Agarwal",
    "treatmentType": "IPD",
    "providerNm": "",
    "caseManager": "Case 3 manager",
    "statusCd": 303,
    "statusNm": "Information Received",
    "statusGrp": "301",
    "stepperCd": 1,
    "crtdAt": "2026-12-21T16:16:38",
    "lstUpdtAt": "2026-12-21T16:32:39",
    "documentCds": "QR0001,QR0003"
  }
]
```

- **Progress steps:** get them from `GET /PortalMaster/dropdown?mode=ddlstepper`. A case is on the step whose `value` equals its `stepperCd`.
- **Closed case:** `statusCd` is `329`.
- **Can edit:** only while `statusGrp` is `301`.

`GET /PortalLead/{claimNo}` returns the full case and its `documents`.

## 9. New case and edit case

`POST /PortalLead/register` creates a case. `POST /PortalLead/update` changes one (same fields plus `ClaimNo`, only while `statusGrp` is `301`).

```json
{
  "FirstName": "Asha",
  "MiddleName": "",
  "LastName": "Kapoor",
  "EmailId": "asha@example.com",
  "Dob": "1990-01-15",
  "Gender": "F",
  "Nationality": "IND",
  "CallingCd": "+91",
  "MobileNo": "9876543210",
  "LeadType": "Normal",
  "PatientLocation": "IND",
  "DocumentType": "<from the list>",
  "DocumentNo": "P1234567",
  "TreatmentType": "<from the list>",
  "Department": "<from the list>",
  "ProviderCd": "<from the list>",
  "BranchCd": "<from the list>",
  "DoctorCd": "<from the list>",
  "Diagnosis": "",
  "Treatment": "",
  "CaseNote": "",
  "IcdCode": "I10",
  "IcdDesc": "Essential hypertension",
  "CptCode": "99213",
  "CptDesc": "Office visit",
  "PaymentMode": "<from the list>",
  "Guarantor": "<from the list>"
}
```

- **Required:** `FirstName`, `Gender`, `CallingCd`, `PatientLocation`, `DocumentType`, `DocumentNo`, `TreatmentType`, `PaymentMode`.
- **Limits:** name, `EmailId` and `DocumentNo` up to 50 characters; `MobileNo` digits only, up to 10; `Dob` in the past, `yyyy-MM-dd`.
- The agent code comes from the token. Do not send it.

Reply: `{ "member_Id": "...", "claim_No": "..." }`

## 10. Files

`POST /PortalLead/upload-document` sends **one file per call** (`multipart/form-data`). Use it for the ID and medical reports added with a case, not for requested documents (see section 5).

| Field      | Value                                          |
| ---------- | ---------------------------------------------- |
| `claimNo`  | the case number                                |
| `memberId` | the member ID                                  |
| `docCd`    | `303` ID document, `316` medical report        |
| `docNm`    | `ID Document` or `Medical Report`              |
| `file`     | `.pdf .jpg .jpeg .png .doc .docx`, up to 10 MB |

Reply: `{ "uploaded": ["..."], "errors": [] }`. A rejected file still returns `200`, so **always check `errors`**.

`GET /PortalLead/document?claimNo=&fileName=` returns the file itself.

## 11. Dropdown lists

Each returns `[{ "value", "text" }]`. Show `text`, send `value`.

| Call                                                                   | List                |
| ---------------------------------------------------------------------- | ------------------- |
| `GET /PortalMaster/dropdown?mode=ddlNationality`                       | Nationality         |
| `GET /PortalMaster/dropdown?mode=ddlPatientLocation`                   | Patient location    |
| `GET /PortalMaster/dropdown?mode=ddlProvider`                          | Hospitals           |
| `GET /PortalMaster/dropdown?mode=DrpBranch&filterId=<hospital>`        | Branches            |
| `GET /PortalMaster/dropdown?mode=drpDoctor&filterId=<hospital>`        | Doctors             |
| `GET /PortalMaster/dropdown?mode=ddlDocumentType&filterId=LEAD_ID`     | ID document types   |
| `GET /PortalMaster/dropdown?mode=drpGuarantor&filterId=<payment mode>` | Guarantors          |
| `GET /PortalMaster/dropdown?mode=ddlstepper`                           | Case progress steps |
| `GET /Master/items?itemType=Gender`                                    | Gender              |
| `GET /Master/items?itemType=TreatmentType`                             | Treatment types     |
| `GET /Master/items?itemType=ProviderDepartment&filterId=<treatment>`   | Departments         |
| `GET /Master/items?itemType=PaymentMode`                               | Payment modes       |

ICD and CPT search: `GET /Master/code-search?type=ICD&q=hypertension` returns `[{ "cd", "nm" }]`.

## 12. Not available yet

Delete account, send reminder, follow up, due dates and profile photo. Please leave these out of the app for now.
