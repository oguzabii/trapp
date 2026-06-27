import type { Metadata } from "next";
import { getClubs, getTeams } from "@/lib/queries";
import { requireClubContext } from "@/lib/membership";
import { canManageTeam } from "@/lib/roles";
import { PageHeader } from "@/components/ui/page-header";
import { TeamsScreen } from "@/components/screens/teams-screen";

export const metadata: Metadata = { title: "Teams" };

export default async function TeamsPage() {
  const { role } = await requireClubContext();
  const [teams, clubs] = await Promise.all([getTeams(), getClubs()]);
  return (
    <>
      <PageHeader
        title="Teams"
        description="Mannschaften, Riegen und Gruppen deines Vereins."
      />
      <TeamsScreen teams={teams} clubs={clubs} canManage={canManageTeam(role)} />
    </>
  );
}
