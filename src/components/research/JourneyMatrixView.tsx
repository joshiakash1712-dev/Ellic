import React, { useState } from 'react';
import {
  JourneyStage,
  JourneyStageId,
  JourneyPainPoint,
  JourneyTouchpoint,
  RetailerOnboardingProfile,
  PainPointSeverity
} from '../../types/journey';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight,
  TrendingDown,
  TrendingUp,
  Minus,
  Quote,
  Sparkles,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Layers,
  Users,
  Building2,
  ShieldCheck,
  Smartphone,
  MessageSquare,
  Package,
  Compass,
  FileSpreadsheet,
  Check,
  Star
} from 'lucide-react';

interface JourneyMatrixViewProps {
  stages: JourneyStage[];
  retailers: RetailerOnboardingProfile[];
  selectedStageId: JourneyStageId | 'all';
  onSelectStage: (stageId: JourneyStageId) => void;
  onSelectRetailer: (retailer: RetailerOnboardingProfile) => void;
  severityFilter: PainPointSeverity | 'all';
  searchQuery: string;
}

export const JourneyMatrixView: React.FC<JourneyMatrixViewProps> = ({
  stages,
  retailers,
  selectedStageId,
  onSelectStage,
  onSelectRetailer,
  severityFilter,
  searchQuery
}) => {
  const [expandedPainPointId, setExpandedPainPointId] = useState<string | null>(null);
  const [expandedSection, setExpandedSection] = useState<{ [key: string]: boolean }>({
    touchpoints: true,
    painpoints: true,
    kpis: true
  });

  const toggleSection = (section: string) => {
    setExpandedSection(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const getSeverityBadgeClass = (sev: PainPointSeverity) => {
    switch (sev) {
      case 'critical':
        return 'bg-red-500/15 text-red-400 border-red-500/30';
      case 'high':
        return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
      case 'medium':
        return 'bg-yellow-500/15 text-yellow-300 border-yellow-500/30';
      case 'low':
        return 'bg-secondary0/15 text-foreground border-border0/30';
      default:
        return 'bg-secondary text-muted-foreground border-border';
    }
  };

  const getSentimentColor = (score: number) => {
    if (score <= -2) return 'text-red-400 bg-red-500/10 border-red-500/20';
    if (score < 2) return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
    if (score < 4) return 'text-foreground bg-secondary0/10 border-border0/20';
    return 'text-foreground bg-secondary0/10 border-border0/20';
  };

  const getSentimentTrendIcon = (trend: JourneyStage['sentimentTrend']) => {
    switch (trend) {
      case 'peak':
      case 'rising':
        return <TrendingUp className="w-3.5 h-3.5 text-foreground" />;
      case 'dip':
        return <TrendingDown className="w-3.5 h-3.5 text-red-400" />;
      default:
        return <Minus className="w-3.5 h-3.5 text-muted-foreground" />;
    }
  };

  const filteredStages = stages.filter(st => {
    if (selectedStageId !== 'all' && st.id !== selectedStageId) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Visual Roadmap Stepper Header */}
      <div className="bg-card border border-border rounded-2xl p-4 shadow-sm overflow-x-auto">
        <div className="min-w-[760px] flex items-center justify-between gap-2">
          {stages.map((st, idx) => {
            const isSelected = selectedStageId === st.id;
            const retailerCount = retailers.filter(r => r.currentStage === st.id).length;
            const blockedCount = retailers.filter(r => r.currentStage === st.id && (r.status === 'blocked' || r.status === 'at_risk')).length;

            return (
              <React.Fragment key={st.id}>
                <button
                  id={`stage-stepper-btn-${st.id}`}
                  onClick={() => onSelectStage(st.id)}
                  className={`flex-1 text-left p-3 rounded-xl border transition-all relative ${
 isSelected
 ? 'bg-secondary border-border shadow-sm ring-1 ring-ring'
 : 'bg-background border-border hover:bg-secondary hover:border-foreground/30'
 }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-bold tracking-wider uppercase text-muted-foreground">
                      Stage 0{st.stepNumber}
                    </span>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${getSentimentColor(st.sentimentScore)} flex items-center gap-1`}>
                      {getSentimentTrendIcon(st.sentimentTrend)}
                      <span>Score: {st.sentimentScore > 0 ? `+${st.sentimentScore}` : st.sentimentScore}</span>
                    </span>
                  </div>

                  <div className="text-sm font-bold text-foreground mb-1 flex items-center justify-between">
                    <span className="truncate">{st.label}</span>
                  </div>

                  <div className="text-[11px] text-muted-foreground mb-2 truncate">
                    {st.timeframe} • Avg {st.avgDaysInStage}d
                  </div>

                  {/* Active Retailers In Stage Pill */}
                  <div className="flex items-center justify-between pt-2 border-t border-border text-[11px]">
                    <span className="text-muted-foreground flex items-center gap-1">
                      <Users className="w-3 h-3 text-foreground" />
                      <span className="font-semibold text-foreground">{retailerCount}</span> in onboarding
                    </span>

                    {blockedCount > 0 && (
                      <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
                        {blockedCount} flagged
                      </span>
                    )}
                  </div>
                </button>

                {idx < stages.length - 1 && (
                  <div className="text-muted-foreground flex items-center px-1 shrink-0">
                    <ArrowRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Horizontal Multi-Column Journey Matrix */}
      <div className="overflow-x-auto pb-6">
        <div
          className={`grid gap-4 min-w-[1020px]`}
          style={{
            gridTemplateColumns: `repeat(${filteredStages.length}, minmax(320px, 1fr))`
          }}
        >
          {filteredStages.map(stage => {
            const stageRetailers = retailers.filter(r => r.currentStage === stage.id);

            // Filter pain points based on query and severity
            const filteredPainPoints = stage.painPoints.filter(pp => {
              if (severityFilter !== 'all' && pp.severity !== severityFilter) return false;
              if (searchQuery.trim()) {
                const q = searchQuery.toLowerCase();
                return (
                  pp.title.toLowerCase().includes(q) ||
                  pp.retailerQuote.toLowerCase().includes(q) ||
                  pp.category.toLowerCase().includes(q) ||
                  pp.mitigationSolution.toLowerCase().includes(q)
                );
              }
              return true;
            });

            // Filter touchpoints based on search query
            const filteredTouchpoints = stage.touchpoints.filter(tp => {
              if (searchQuery.trim()) {
                const q = searchQuery.toLowerCase();
                return (
                  tp.title.toLowerCase().includes(q) ||
                  tp.channel.toLowerCase().includes(q) ||
                  tp.description.toLowerCase().includes(q)
                );
              }
              return true;
            });

            return (
              <div
                key={stage.id}
                id={`journey-column-${stage.id}`}
                className="bg-card border border-border rounded-2xl flex flex-col justify-between shadow-sm overflow-hidden"
              >
                {/* Column Header */}
                <div className="p-4 border-b border-border bg-background space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-primary/20 text-primary-foreground font-black text-xs flex items-center justify-center border border-border">
                        {stage.stepNumber}
                      </span>
                      <h3 className="font-bold text-foreground text-base">{stage.label}</h3>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-muted-foreground bg-secondary px-2 py-0.5 rounded-md border border-border">
                      {stage.timeframe}
                    </span>
                  </div>

                  {/* Emotional Sentiment Banner */}
                  <div className={`p-2 rounded-xl text-xs flex items-center justify-between border ${getSentimentColor(stage.sentimentScore)}`}>
                    <div className="flex items-center gap-1.5 font-medium">
                      {getSentimentTrendIcon(stage.sentimentTrend)}
                      <span>{stage.sentimentLabel}</span>
                    </div>
                    <span className="font-mono font-bold">
                      Drop-off: {stage.dropoffRate}%
                    </span>
                  </div>

                  {/* Retailer Mindset Quote */}
                  <div className="p-2.5 rounded-xl bg-card border border-border text-[11px] text-muted-foreground italic flex gap-2">
                    <Quote className="w-3.5 h-3.5 text-foreground shrink-0 mt-0.5 opacity-70" />
                    <p className="leading-snug">{stage.mindset}</p>
                  </div>
                </div>

                {/* Column Body */}
                <div className="p-4 space-y-5 flex-1">
                  
                  {/* Currently Enrolled Retailers in Stage */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-foreground" />
                        <span>Tracked Retailers ({stageRetailers.length})</span>
                      </span>
                    </div>

                    {stageRetailers.length === 0 ? (
                      <div className="p-2.5 rounded-xl bg-background border border-border text-[11px] text-muted-foreground text-center">
                        No active merchants currently in this stage
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        {stageRetailers.map(ret => (
                          <button
                            key={ret.id}
                            id={`ret-card-matrix-${ret.id}`}
                            onClick={() => onSelectRetailer(ret)}
                            className="w-full text-left p-2.5 rounded-xl bg-background hover:bg-secondary border border-border hover:border-foreground/30 transition-all group"
                          >
                            <div className="flex items-center justify-between gap-1 mb-1">
                              <span className="text-xs font-bold text-foreground group-hover:text-foreground truncate">
                                {ret.storeName}
                              </span>
                              <span
                                className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase border shrink-0 ${
 ret.status === 'blocked'
 ? 'bg-red-500/20 text-red-300 border-red-500/30'
 : ret.status === 'at_risk'
 ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
 : ret.status === 'completed'
 ? 'bg-primary/20 text-primary-foreground border-border'
 : 'bg-primary/20 text-primary-foreground border-border'
 }`}
                              >
                                {ret.status.replace('_', ' ')}
                              </span>
                            </div>

                            <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                              <span>{ret.city} • {ret.segment}</span>
                              <span className="font-semibold text-foreground">{ret.stageProgress}% done</span>
                            </div>

                            {/* Progress bar */}
                            <div className="w-full bg-secondary h-1.5 rounded-full mt-1.5 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${
 ret.status === 'blocked' ? 'bg-red-500' : 'bg-primary'
 }`}
                                style={{ width: `${ret.stageProgress}%` }}
                              />
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Research Pain Points */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                        <span>Research Pain Points ({filteredPainPoints.length})</span>
                      </span>
                    </div>

                    <div className="space-y-2">
                      {filteredPainPoints.map(pp => {
                        const isExpanded = expandedPainPointId === pp.id;

                        return (
                          <div
                            key={pp.id}
                            id={`painpoint-${pp.id}`}
                            className={`p-3 rounded-xl border transition-all ${
 pp.severity === 'critical'
 ? 'bg-red-950/20 border-red-900/40 hover:border-red-800/60'
 : pp.severity === 'high'
 ? 'bg-amber-950/20 border-amber-900/40 hover:border-amber-800/60'
 : 'bg-background border-border hover:border-foreground/30'
 }`}
                          >
                            <div className="flex items-start justify-between gap-2 mb-1.5">
                              <span
                                className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded border ${getSeverityBadgeClass(
 pp.severity
 )}`}
                              >
                                {pp.severity}
                              </span>

                              <span className="text-[10px] font-mono font-bold text-muted-foreground">
                                {pp.prevalencePercentage}% prevalence
                              </span>
                            </div>

                            <h4 className="text-xs font-bold text-foreground mb-1.5 leading-snug">
                              {pp.title}
                            </h4>

                            {/* Direct Research Quote */}
                            <div className="p-2 rounded-lg bg-card border border-border text-[11px] text-muted-foreground italic mb-2">
                              {pp.retailerQuote}
                            </div>

                            {/* Mitigation preview or expand */}
                            <div className="flex items-center justify-between text-[10px] pt-1">
                              <span className="text-foreground font-semibold truncate flex items-center gap-1">
                                <Sparkles className="w-3 h-3 shrink-0" />
                                <span className="truncate">{pp.productFeatureKey || 'Product Solution'}</span>
                              </span>

                              <button
                                id={`btn-expand-pp-${pp.id}`}
                                onClick={() => setExpandedPainPointId(isExpanded ? null : pp.id)}
                                className="text-muted-foreground hover:text-foreground p-1 rounded transition-colors"
                                title="Expand research findings"
                              >
                                {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                              </button>
                            </div>

                            {/* Expanded Deep-Dive Research Details */}
                            {isExpanded && (
                              <div className="mt-2.5 pt-2.5 border-t border-border text-[11px] space-y-2 text-muted-foreground">
                                <div>
                                  <span className="font-bold text-muted-foreground uppercase text-[9px] block">
                                    Root Cause:
                                  </span>
                                  <p className="text-muted-foreground mt-0.5">{pp.rootCause}</p>
                                </div>

                                <div className="p-2 rounded-lg bg-secondary border border-border text-foreground">
                                  <span className="font-bold text-foreground uppercase text-[9px] block mb-0.5">
                                    Ellix Product Solution:
                                  </span>
                                  {pp.mitigationSolution}
                                </div>

                                <div className="text-[10px] text-muted-foreground italic">
                                  Source: {pp.sourceContext}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Customer Touchpoints */}
                  <div className="space-y-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                      <Compass className="w-3.5 h-3.5 text-foreground" />
                      <span>Key Touchpoints ({filteredTouchpoints.length})</span>
                    </span>

                    <div className="space-y-2">
                      {filteredTouchpoints.map(tp => (
                        <div
                          key={tp.id}
                          className="p-2.5 rounded-xl bg-background border border-border text-xs space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-bold text-foreground truncate text-[11px]">
                              {tp.title}
                            </span>
                            {tp.isCriticalMilestone && (
                              <span className="text-[9px] font-bold bg-secondary text-foreground px-1.5 py-0.5 rounded border border-border shrink-0">
                                Milestone
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                            <span className="px-1.5 py-0.5 rounded bg-secondary font-medium text-muted-foreground">
                              {tp.channel}
                            </span>
                            <span className="truncate">• {tp.actor}</span>
                          </div>

                          <p className="text-[10px] text-muted-foreground leading-snug">
                            {tp.description}
                          </p>

                          <div className="text-[10px] text-muted-foreground font-mono pt-1 border-t border-border flex items-center justify-between">
                            <span className="text-muted-foreground truncate">Output: {tp.deliverable}</span>
                            <span className="text-foreground font-bold shrink-0 ml-1 inline-flex items-center gap-0.5 tabular-nums">
                              <Star className="w-3 h-3 fill-foreground text-foreground" />
                              <span>{tp.effectivenessScore}</span>
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Milestone Checklist */}
                  <div className="p-3 rounded-xl bg-background border border-border space-y-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-foreground" />
                      <span>Stage Checklist</span>
                    </span>

                    <div className="space-y-1.5">
                      {stage.milestoneChecklist.map(ms => (
                        <div key={ms.id} className="flex items-start gap-2 text-[11px]">
                          <div className="w-3.5 h-3.5 rounded border border-border bg-card flex items-center justify-center shrink-0 mt-0.5 text-foreground">
                            <Check className="w-2.5 h-2.5" />
                          </div>
                          <div>
                            <span className="font-semibold text-muted-foreground">{ms.label}</span>
                            {ms.isRequired && (
                              <span className="text-[9px] text-amber-400 ml-1.5 font-mono">(Required)</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Column Footer KPIs */}
                <div className="p-3 border-t border-border bg-background">
                  <div className="grid grid-cols-2 gap-2">
                    {stage.kpiMetrics.slice(0, 2).map((kpi, kIdx) => (
                      <div key={kIdx} className="p-2 rounded-lg bg-card border border-border">
                        <div className="text-[9px] uppercase font-bold text-muted-foreground truncate">{kpi.label}</div>
                        <div className="text-xs font-extrabold text-foreground">{kpi.value}</div>
                        <div className="text-[8px] text-muted-foreground truncate">{kpi.benchmark}</div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
