import { ModuleView } from "@/features/participant/ModuleView";

export default async function ModulePage({
  params,
}: {
  params: Promise<{ moduleId: string }>;
}) {
  const { moduleId } = await params;
  return <ModuleView moduleId={moduleId} />;
}
