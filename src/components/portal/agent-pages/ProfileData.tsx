import { ProfileView } from "@/components/portal/agent-pages/ProfileView";
import { fetchAgentProfile, fetchNationalities } from "@/server/leads";

/** The signed-in agent's own details, read from the API on every request. */
export async function ProfileData() {
  const [profile, nationalities] = await Promise.all([
    fetchAgentProfile(),
    fetchNationalities(),
  ]);
  return <ProfileView profile={profile} nationalities={nationalities} />;
}
