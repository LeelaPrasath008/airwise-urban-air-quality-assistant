import { RefreshCw } from 'lucide-react';

export function DashboardLoadingSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading air quality dashboard">
      <div className="h-44 rounded-xl bg-white border border-[#E2E8E5] animate-pulse" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 h-64 rounded-xl bg-white border border-[#E2E8E5] animate-pulse" />
        <div className="h-64 rounded-xl bg-white border border-[#E2E8E5] animate-pulse" />
      </div>
    </div>
  );
}

interface DashboardBlockingErrorProps {
  error: string;
  onRefresh: () => void;
  onOpenLocationModal: () => void;
}

export function DashboardBlockingError({
  error,
  onRefresh,
  onOpenLocationModal,
}: DashboardBlockingErrorProps) {
  return (
    <div
      role="alert"
      className="rounded-xl bg-white border border-[#FCA5A5] p-8 text-center space-y-4"
    >
      <h2 className="text-xl font-semibold text-[#991B1B]">Unable to load air quality data</h2>
      <p className="text-sm text-[#4A5B54] max-w-md mx-auto">{error}</p>
      <div className="flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={onRefresh}
          className="px-4 py-2 text-sm font-medium text-white bg-[#11382B] rounded-lg hover:bg-[#174C3A]"
        >
          Try again
        </button>
        <button
          type="button"
          onClick={onOpenLocationModal}
          className="px-4 py-2 text-sm font-medium text-[#11382B] bg-white border border-[#CBD5D0] rounded-lg hover:bg-[#F2FAF6]"
        >
          Change location
        </button>
      </div>
    </div>
  );
}

interface DashboardDemoBannerProps {
  disclaimer: string;
}

export function DashboardDemoBanner({ disclaimer }: DashboardDemoBannerProps) {
  return (
    <div
      role="status"
      className="rounded-xl bg-[#FEFCE8] border border-[#FDE047] px-5 py-3.5 text-sm text-[#854D0E]"
    >
      <span className="font-semibold">Demonstration data mode:</span> {disclaimer}
    </div>
  );
}

interface DashboardRefreshErrorBannerProps {
  locationName: string;
  error: string;
  loading: boolean;
  onRefresh: () => void;
}

export function DashboardRefreshErrorBanner({
  locationName,
  error,
  loading,
  onRefresh,
}: DashboardRefreshErrorBannerProps) {
  return (
    <div
      role="alert"
      className="rounded-xl bg-[#FEF2F2] border border-[#FCA5A5] px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-[#7F1D1D]"
    >
      <div>
        <p className="font-semibold text-[#991B1B]">
          Could not update air quality readings — displaying last loaded data for {locationName}.
        </p>
        <p className="text-xs text-[#7F1D1D] mt-0.5">{error}</p>
      </div>
      <button
        type="button"
        onClick={onRefresh}
        disabled={loading}
        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#991B1B] bg-white border border-[#FCA5A5] rounded-lg hover:bg-[#FEE2E2] transition-colors whitespace-nowrap shrink-0 self-start sm:self-center disabled:opacity-60"
      >
        <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
        Retry
      </button>
    </div>
  );
}
