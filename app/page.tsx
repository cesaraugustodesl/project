import { HomeMarketplace } from '@/components/home/home-marketplace';

export const revalidate = 0;
export const dynamic = 'force-dynamic';

export default function Home() {
  return <HomeMarketplace />;
}
