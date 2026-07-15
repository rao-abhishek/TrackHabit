// ============================================================================
// RewardsShop — Point Redemption Store
// ============================================================================
// Implements strict financial guards: purchases are blocked if balance < cost.

'use client';

import React, { useState, useCallback } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { HydrationGuard, HydrationSkeleton } from '@/components/ui/hydration-guard';
import { useHabits } from '@/context/habit-context';
import { REWARDS_CATALOG } from '@/lib/constants';
import { canAffordPurchase } from '@/lib/utils/points';
import type { RewardItem } from '@/types/domain';

export function RewardsShop() {
  const { profile, purchaseReward, locks } = useHabits();
  const [purchasingId, setPurchasingId] = useState<string | null>(null);

  const balance = profile?.totalPoints ?? 0;

  const handlePurchase = useCallback(async (reward: RewardItem) => {
    // Financial bounds check: short-circuit if insufficient balance
    if (!canAffordPurchase(balance, reward.cost)) {
      return; // The context will show the warning toast
    }

    setPurchasingId(reward.id);
    try {
      await purchaseReward(reward.id, reward.cost);
    } finally {
      setPurchasingId(null);
    }
  }, [balance, purchaseReward]);

  return (
    <HydrationGuard fallback={<HydrationSkeleton height="h-64" />}>
      <Card padding="md">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-display font-semibold text-white">
              Rewards Shop
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Spend your hard-earned points on power-ups and cosmetics
            </p>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-accent-amber/10 border border-accent-amber/20">
            <span className="text-accent-amber text-sm">💰</span>
            <span className="text-accent-amber font-display font-bold text-sm">
              {balance.toLocaleString()}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {REWARDS_CATALOG.map((reward) => {
            const affordable = canAffordPurchase(balance, reward.cost);
            const isPurchasing = purchasingId === reward.id || locks[`purchase-${reward.id}`] === true;

            return (
              <div
                key={reward.id}
                className={`
                  relative p-4 rounded-xl border transition-all duration-300
                  ${affordable
                    ? 'bg-surface-200/60 border-surface-300/50 hover:border-surface-400'
                    : 'bg-surface-200/30 border-surface-300/20 opacity-60'
                  }
                `}
              >
                <div className="flex items-start gap-3">
                  <span className="text-2xl">{reward.icon}</span>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-sm text-white">{reward.name}</h3>
                    <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                      {reward.description}
                    </p>

                    <div className="flex items-center justify-between mt-3">
                      <span
                        className={`
                          text-xs font-mono font-bold
                          ${affordable ? 'text-accent-amber' : 'text-gray-600'}
                        `}
                      >
                        {reward.cost} pts
                      </span>

                      <Button
                        size="sm"
                        variant={affordable ? 'primary' : 'secondary'}
                        disabled={!affordable || isPurchasing}
                        loading={isPurchasing}
                        onClick={() => handlePurchase(reward)}
                      >
                        {affordable ? 'Buy' : 'Locked'}
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Category badge */}
                <span className="absolute top-2 right-2 text-[9px] uppercase tracking-wider text-gray-600 font-medium">
                  {reward.category.replace('_', ' ')}
                </span>
              </div>
            );
          })}
        </div>
      </Card>
    </HydrationGuard>
  );
}
