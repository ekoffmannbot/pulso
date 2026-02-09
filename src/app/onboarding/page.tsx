'use client';

import { useRouter } from 'next/navigation';
import { OnboardingWizard } from '@/components/config/OnboardingWizard';

export default function OnboardingPage() {
  const router = useRouter();

  return (
    <div className="py-6">
      <OnboardingWizard onComplete={() => router.push('/feed')} />
    </div>
  );
}
