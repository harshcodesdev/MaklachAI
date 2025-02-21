import { CallDetailsClient } from './call-detail-client';
import { getCallHistory } from '@/actions/call-history/getCallHistory.action';

interface PageProps {
  params: {
    id: string;
  };
}

export default async function CallDetailsPage({ params }: PageProps) {
  // Remove the await from params since it's not a Promise
  const { id } = params;
  const result = await getCallHistory(id);
  
  //@ts-ignore - We should try to fix this instead of ignoring
  return <CallDetailsClient initialData={result.data} />;
}