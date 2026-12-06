import { notFound } from "next/navigation";
import { CallDetailsClient } from './call-detail-client';
import { getCallHistory } from '@/actions/call-history/getCallHistory.action';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function CallDetailsPage({ params }: PageProps) {
  const { id } = await params;
  const result = await getCallHistory(id);
  if (!result.success || !result.data) notFound();
  
  //@ts-ignore - We should try to fix this instead of ignoring
  return <CallDetailsClient initialData={result.data} />;
}