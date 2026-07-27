import { ParticipantDetailView } from "@/features/navigator/ParticipantDetailView";

export default async function ParticipantDetailPage({
  params,
}: {
  params: Promise<{ participantId: string }>;
}) {
  const { participantId } = await params;
  return <ParticipantDetailView participantId={participantId} />;
}
