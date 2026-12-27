import React, { useMemo, useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import {
  ShieldAlert,
  LogOut,
  HelpCircle,
  Lock,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { Pricing, type PricingPlan } from '../../../components/ui/pricing';
import { VERIFIED_PRICING_TIERS } from '../../config/seoContent';

export const SubscriptionPaywall: React.FC = () => {
  const {
    subscription,
    renewSubscription,
    toggleStorePause,
    activeStore,
    setIsSettingsModalOpen,
  } = useStore();
  const { logout } = useAuth();

  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('annual');
  const [isRenewing, setIsRenewing] = useState(false);
  const [renewingPlanId, setRenewingPlanId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const isStorePaused =
    activeStore?.status === 'paused' || activeStore?.subscriptionStatus === 'unpaid';
  const isBlocked = subscription.status === 'blocked';
  const isCancelled = subscription.status === 'cancelled';
  const isGracePeriod = subscription.status === 'grace_period';

  const currentPlanId = useMemo(() => {
    const raw = String(subscription.name || '').toLowerCase();
    if (raw.includes('starter')) return 'starter';
    if (raw.includes('enterprise') || raw.includes('wholesal') || raw.includes('multi')) {
      return 'enterprise';
    }
    return 'growth';
  }, [subscription.name]);

  const handleRenew = async (planId: string, cycle: 'monthly' | 'annual') => {
    setIsRenewing(true);
    setRenewingPlanId(planId);
    setFeedback(null);
    try {
      if (isStorePaused && activeStore) {
        await toggleStorePause(activeStore.id, false);
      }
      await renewSubscription({ planId, billingCycle: cycle });
      setFeedback({
        type: 'success',
        text: 'Subscription payment verified! Full store operations and terminal access restored.',
      });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err?.message || 'Renewal failed. Please check payment method.',
      });
    } finally {
      setIsRenewing(false);
      setRenewingPlanId(null);
    }
  };

  const plans: PricingPlan[] = useMemo(() => {
    const paidTiers = VERIFIED_PRICING_TIERS.filter((tier) => tier.monthlyInr > 0);
    return paidTiers.map((tier) => {
      const isCurrent = tier.id === currentPlanId;
      const isBusy = isRenewing && renewingPlanId === tier.id;
      const isGrowth = tier.id === 'growth';
      return {
        id: tier.id,
        kicker: isCurrent
          ? 'Current Plan'
          : isGrowth
            ? 'Recommended'
            : tier.id === 'starter'
              ? 'Single-Counter'
              : 'Multi-Location',
        name: tier.name,
        description: tier.tagline,
        price: tier.monthlyInr,
        yearlyPrice: tier.annualMonthlyInr,
        period: '/month',
        isPopular: isGrowth,
        popularLabel: 'Popular',
        buttonId: `paywall-btn-plan-${tier.id}`,
        disabled: isRenewing,
        buttonText: isBusy
          ? 'Processing Payment...'
          : `Renew ${billingCycle === 'annual' ? 'Annual' : 'Monthly'} (${tier.name.split('&')[0].trim()})`,
        onAction: () => handleRenew(tier.id, billingCycle),
        monthlyNote: `Month-to-month (or ₹${tier.annualMonthlyInr.toLocaleString('en-IN')}/mo billed yearly)`,
        yearlyNote: `₹${tier.annualTotalInr.toLocaleString('en-IN')} billed upfront per year (vs ₹${tier.monthlyInr.toLocaleString('en-IN')}/mo)`,
        taxNote: 'GST (18%) pending final tax registration confirmation',
        features: tier.features,
      };
    });
  }, [billingCycle, currentPlanId, isRenewing, renewingPlanId]);

  return (
    <div className="min-h-[80vh] bg-[#07080a] py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Status Header Card */}
        <div className="rounded-2xl bg-[#0c0d0e] border border-white/[0.1] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-white/[0.06] border border-white/[0.12] text-zinc-200 shrink-0">
              <Lock className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-white/[0.06] border border-white/[0.12] text-zinc-200 text-[11px] font-bold font-mono uppercase tracking-wider">
                <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {isStorePaused
                    ? 'Store Paused: Unpaid Subscription'
                    : isBlocked
                      ? 'Access Blocked: Payment Past Due'
                      : isCancelled
                        ? 'Subscription Cancelled'
                        : isGracePeriod
                          ? 'Grace Period Active'
                          : 'Subscription Notice'}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#FAFAFA] tracking-tight">
                {isStorePaused ? 'Store Operations Paused' : 'Restore Store Operations'}
              </h2>
              <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl leading-relaxed">
                Access to POS Billing, Inventory, and CRM for{' '}
                <strong className="text-[#FAFAFA]">{activeStore?.name || 'your store'}</strong> is currently restricted
                {activeStore?.pausedReason ? ` (${activeStore.pausedReason})` : ' due to subscription status'}.
                Select a plan below to restore immediate access.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 p-4 rounded-xl bg-[#07080a] border border-white/[0.08] text-xs tabular-nums shrink-0">
            <div>
              <span className="text-[10px] text-zinc-500 uppercase font-mono block">Current Plan</span>
              <span className="font-bold text-[#FAFAFA] uppercase">{subscription.name || 'Growth'}</span>
            </div>
            <div>
              <span className="text-[10px] text-zinc-500 uppercase font-mono block">Renewal Due</span>
              <span className="font-mono text-zinc-200 font-bold">{subscription.renewalDate || 'Overdue'}</span>
            </div>
            <div>
              <span className="text-[10px] text-zinc-500 uppercase font-mono block">Current Rate</span>
              <span className="font-mono text-[#FAFAFA] font-bold">₹{subscription.priceMonthly || 1499}/mo</span>
            </div>
          </div>
        </div>

        {feedback && (
          <div
            role="status"
            className={`p-4 rounded-xl border text-xs flex items-center gap-2.5 ${
              feedback.type === 'success'
                ? 'bg-white/[0.06] border-white/[0.18] text-[#FAFAFA]'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-200'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-[#FAFAFA] shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Interactive Pricing Component with NumberFlow & Monochrome Confetti */}
        <Pricing
          idPrefix="paywall-billing"
          plans={plans}
          eyebrow="Subscription Renewal & Plan Selection"
          title="Select a plan to reactivate your store"
          description="Compare verified INR tiers and toggle annual billing for a 25% lower monthly rate. Amounts are confirmed server-side."
          currency="INR"
          locale="en-IN"
          billingCycle={billingCycle}
          onBillingCycleChange={setBillingCycle}
          monthlyLabel="Monthly Billing"
          annualLabel="Annual Billing"
          annualSavingsLabel="Save 25%"
          enableConfetti
        />

        {/* Footer Utility Actions */}
        <div className="pt-4 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <button
            type="button"
            onClick={() => setIsSettingsModalOpen(true)}
            className="text-zinc-300 hover:text-white underline underline-offset-4 transition-colors cursor-pointer"
          >
            View Billing &amp; Invoice Records
          </button>

          <div className="flex items-center gap-5">
            <a
              href="mailto:support@ellic.com"
              className="text-zinc-400 hover:text-[#FAFAFA] flex items-center gap-1.5 transition-colors"
            >
              <HelpCircle className="w-4 h-4" />
              <span>Support</span>
            </a>

            <button
              type="button"
              onClick={() => logout()}
              className="text-rose-400 hover:text-rose-300 flex items-center gap-1.5 font-semibold cursor-pointer transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
