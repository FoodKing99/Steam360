import Steam360AuthPanel from '@/components/Steam360AuthPanel';

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Steam360 Dashboard</h1>
        <p className="text-sm text-[#9aa89a]">
          Sign in with your password, verify new or changed emails, and track your ShaoScore (SS).
        </p>
      </div>
      <Steam360AuthPanel />
    </div>
  );
}