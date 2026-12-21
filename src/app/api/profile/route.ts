import type { NextRequest } from "next/server";

import { API_ENDPOINTS, API_MESSAGES } from "@/config/api";
import { LEAD_JSON_MAX_BYTES } from "@/config/lead";
import {
  jsonEnvelope,
  postToApiWithPortalToken,
  readJsonObjectLimited,
  rejectForeignOrigin,
  stringField,
} from "@/server/bff";

export async function POST(request: NextRequest) {
  const blocked = rejectForeignOrigin(request);
  if (blocked) return blocked;

  const body = await readJsonObjectLimited(request, LEAD_JSON_MAX_BYTES);
  if (!body) return jsonEnvelope(null, 400, API_MESSAGES.badRequest);

  // The API validates and only ever changes the signed-in agent's own record.
  const result = await postToApiWithPortalToken<boolean>(
    request,
    API_ENDPOINTS.profile.portal,
    {
      fullName: stringField(body, "fullName"),
      mobileNo: stringField(body, "mobileNo"),
      nationalityCd: stringField(body, "nationalityCd"),
    },
    API_MESSAGES.generic,
  );
  if (!result.ok) return result.response;

  return jsonEnvelope(result.data);
}
