import { CallDetailsClient } from './call-detail-client';
import { getCallHistory } from '@/actions/call-history/getCallHistory.action';

interface PageProps {
  params: {
    id: string;
  };
}

export default async function CallDetailsPage({ params }: PageProps) {
  const result = await getCallHistory(params.id);
  return <CallDetailsClient initialData={result.data} />;
}