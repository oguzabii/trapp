import Link from "next/link";
import { notFound } from "next/navigation";
import { getTeamById, getTeamMembers } from "@/lib/queries";
import { requireClubContext } from "@/lib/membership";
import { canManageTeam } from "@/lib/roles";
import { isSupabaseConfigured } from "@/lib/env";
import { PageHeader } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { TeamDetailScreen } from "@/components/screens/team-detail-screen";

export default async function TeamDetailPage({
  params,
}: {
  params: Promise<{ teamId: string }>;
}) {
  const { teamId } = await params;
  const { role } = await requireClubContext();
  const team = await getTeamById(teamId);

  // When Supabase is configured but the team is missing → 404.
  // When not configured, there is simply no data to show.
  if (!team && isSupabaseConfigured()) notFound();

  return (
    <>
      <div>
        <Link
          href="/app/teams"
          className="text-sm font-medium text-brand-700 hover:underline"
        >
          ← Teams
        </Link>
      </div>
      <PageHeader
        title={team?.name ?? "Team"}
        description={
          team
            ? [team.sport, team.age_group, team.season]
                .filter(Boolean)
                .join(" · ") || "Kader verwalten"
            : "Dieses Team ist erst sichtbar, sobald Supabase verbunden ist."
        }
        action={team?.season ? <Badge tone="brand">{team.season}</Badge> : null}
      />
      <TeamDetailScreen
        teamId={teamId}
        members={team ? await getTeamMembers(teamId) : []}
        canManage={canManageTeam(role)}
      />
    </>
  );
}
