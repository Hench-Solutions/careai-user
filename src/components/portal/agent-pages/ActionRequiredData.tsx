import { AgentActionRequiredContent } from "@/components/portal/agent-pages/AgentActionRequiredContent";
import { fetchAgentActions } from "@/server/leads";

/** What is, and was, waiting on the signed-in agent, read from the API on every request. */
export async function ActionRequiredData() {
  return (
    <AgentActionRequiredContent actions={await fetchAgentActions("All")} />
  );
}
