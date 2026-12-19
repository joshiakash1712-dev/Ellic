import React, { useMemo, useState, useEffect } from 'react';
import {
  ShoppingBag,
  Factory,
  UtensilsCrossed,
  Building2,
  Wrench,
  Briefcase,
  Laptop,
  Truck,
  HeartPulse,
  Sprout,
  Search,
  ChevronRight,
  ArrowLeft,
  Check,
  X,
  PlusCircle,
  UserCheck,
} from 'lucide-react';
import type { BusinessCategorySelection, WorkingModelId } from '../../types';
import {
  CUSTOM_BUSINESS_TYPE_ID,
  MAIN_BUSINESS_CATEGORIES,
  MAIN_CATEGORY_BY_ID,
  INDUSTRY_GROUP_BY_ID,
  BUSINESS_TYPE_BY_ID,
  WORKING_MODELS,
  WORKING_MODEL_BY_ID,
  getIndustryGroupsForMainCategory,
  getBusinessTypesForIndustryGroup,
  searchBusinessCategories,
  type CategoryIconKey,
} from '../../data/businessCategories';

export interface BusinessCategorySelectorProps {
  value: BusinessCategorySelection | null;
  onChange: (next: BusinessCategorySelection | null) => void;
  showWorkingModel?: boolean;
  compact?: boolean;
  viewportFit?: boolean;
  headerLabel?: React.ReactNode;
  allowClear?: boolean;
  idPrefix?: string;
}

const CATEGORY_ICONS: Record<CategoryIconKey, React.FC<{ className?: string }>> = {
  'shopping-bag': ShoppingBag,
  factory: Factory,
  utensils: UtensilsCrossed,
  building: Building2,
  wrench: Wrench,
  briefcase: Briefcase,
  laptop: Laptop,
  truck: Truck,
  'heart-pulse': HeartPulse,
  sprout: Sprout,
};

type StepLevel = 1 | 2 | 3;

export const BusinessCategorySelector: React.FC<BusinessCategorySelectorProps> = ({
  value,
  onChange,
  showWorkingModel = true,
  compact = false,
  viewportFit = false,
  headerLabel,
  allowClear = false,
  idPrefix = 'bcat',
}) => {
  const [globalQuery, setGlobalQuery] = useState('');
  const [groupFilterQuery, setGroupFilterQuery] = useState('');

  // Draft navigation state so users can browse 1 -> 2 -> 3 smoothly before committing Step 3
  const [step, setStep] = useState<StepLevel>(() => {
    if (value?.businessTypeId && value?.industryGroupId && value?.mainCategoryId) return 3;
    if (value?.mainCategoryId && value?.industryGroupId) return 3;
    if (value?.mainCategoryId) return 2;
    return 1;
  });

  const [draftMainId, setDraftMainId] = useState<string>(value?.mainCategoryId || '');
  const [draftGroupId, setDraftGroupId] = useState<string>(value?.industryGroupId || '');
  const [pendingWorkingModel, setPendingWorkingModel] = useState<WorkingModelId | undefined>(
    value?.workingModel
  );

  // Sync draft pointers when external value changes (e.g., modal re-opened or store switched)
  useEffect(() => {
    if (value?.mainCategoryId) {
      setDraftMainId(value.mainCategoryId);
    } else if (!value) {
      setDraftMainId('');
    }
    if (value?.industryGroupId) {
      setDraftGroupId(value.industryGroupId);
    } else if (!value) {
      setDraftGroupId('');
    }
    setPendingWorkingModel(value?.workingModel);
    if (value?.mainCategoryId && value?.industryGroupId && value?.businessTypeId) {
      setStep(3);
    }
  }, [value?.mainCategoryId, value?.industryGroupId, value?.businessTypeId, value?.workingModel]);

  const activeMainCategory = draftMainId ? MAIN_CATEGORY_BY_ID.get(draftMainId) || null : null;
  const activeIndustryGroup = draftGroupId ? INDUSTRY_GROUP_BY_ID.get(draftGroupId) || null : null;

  const industryGroupsInMain = useMemo(
    () => (draftMainId ? getIndustryGroupsForMainCategory(draftMainId) : []),
    [draftMainId]
  );

  const businessTypesInGroup = useMemo(() => {
    if (!draftGroupId) return [];
    const list = getBusinessTypesForIndustryGroup(draftGroupId);
    const q = groupFilterQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.keywords.some((k) => k.toLowerCase().includes(q))
    );
  }, [draftGroupId, groupFilterQuery]);

  const searchResults = useMemo(() => {
    if (!globalQuery.trim()) return [];
    return searchBusinessCategories(globalQuery, 20);
  }, [globalQuery]);

  const selectedBusinessTypeOption =
    value?.businessTypeId && value.businessTypeId !== CUSTOM_BUSINESS_TYPE_ID
      ? BUSINESS_TYPE_BY_ID.get(value.businessTypeId) || null
      : null;

  const selectedMainFromValue = value?.mainCategoryId
    ? MAIN_CATEGORY_BY_ID.get(value.mainCategoryId) || null
    : null;
  const selectedGroupFromValue = value?.industryGroupId
    ? INDUSTRY_GROUP_BY_ID.get(value.industryGroupId) || null
    : null;
  const selectedWorkingModelObj = (value?.workingModel || pendingWorkingModel)
    ? WORKING_MODEL_BY_ID.get((value?.workingModel || pendingWorkingModel) as WorkingModelId) || null
    : null;

  const isCustomSelected = value?.businessTypeId === CUSTOM_BUSINESS_TYPE_ID;

  const handleSelectMainCategory = (mainId: string) => {
    setDraftMainId(mainId);
    setDraftGroupId('');
    setGroupFilterQuery('');
    setStep(2);
  };

  const handleSelectIndustryGroup = (groupId: string) => {
    const grp = INDUSTRY_GROUP_BY_ID.get(groupId);
    if (grp) {
      setDraftMainId(grp.mainCategoryId);
    }
    setDraftGroupId(groupId);
    setGroupFilterQuery('');
    setStep(3);
  };

  const handleSelectBusinessType = (
    mainCategoryId: string,
    industryGroupId: string,
    businessTypeId: string,
    customName?: string
  ) => {
    setDraftMainId(mainCategoryId);
    setDraftGroupId(industryGroupId);
    setGlobalQuery('');
    onChange({
      mainCategoryId,
      industryGroupId,
      businessTypeId,
      ...(businessTypeId === CUSTOM_BUSINESS_TYPE_ID
        ? { customBusinessTypeName: customName ?? value?.customBusinessTypeName ?? '' }
        : {}),
      ...(pendingWorkingModel ? { workingModel: pendingWorkingModel } : {}),
      updatedAt: new Date().toISOString(),
    });
    setStep(3);
  };

  const handleWorkingModelToggle = (wmId: WorkingModelId) => {
    const nextWm = (value?.workingModel || pendingWorkingModel) === wmId ? undefined : wmId;
    setPendingWorkingModel(nextWm);
    if (value && value.mainCategoryId && value.industryGroupId && value.businessTypeId) {
      onChange({
        ...value,
        workingModel: nextWm,
        updatedAt: new Date().toISOString(),
      });
    }
  };

  const handleClear = () => {
    setDraftMainId('');
    setDraftGroupId('');
    setPendingWorkingModel(undefined);
    setGlobalQuery('');
    setGroupFilterQuery('');
    setStep(1);
    onChange(null);
  };

  const currentTypeLabel = isCustomSelected
    ? value?.customBusinessTypeName?.trim() || 'Other / Custom Business'
    : selectedBusinessTypeOption?.name || value?.legacyCategoryLabel || '';

  return (
    <div id={`${idPrefix}-container`} className={`${viewportFit ? 'space-y-2' : 'space-y-3'} text-left`}>
      {/* Global Instant Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          id={`${idPrefix}-global-search`}
          type="text"
          value={globalQuery}
          onChange={(e) => setGlobalQuery(e.target.value)}
          placeholder="Search e.g. Grocery, Electrician, Graphic Designer, Salon, Clinic..."
          aria-label="Search business categories, industry groups, or business types"
          className={`w-full ${
            viewportFit ? 'min-h-[38px] h-[38px] pl-10 pr-9 py-1.5 text-xs sm:text-[13px]' : 'min-h-[44px] pl-10 pr-9 py-2 text-xs sm:text-sm'
          } rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-800/90 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all`}
        />
        {globalQuery && (
          <button
            type="button"
            onClick={() => setGlobalQuery('')}
            aria-label="Clear category search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Selected Summary Strip */}
      {value && selectedMainFromValue && selectedGroupFromValue && (
        <div
          id={`${idPrefix}-selection-summary`}
          className={`${
            viewportFit ? 'px-3 py-1.5' : 'p-2.5 sm:p-3'
          } rounded-xl border border-blue-500/35 bg-blue-50/70 dark:bg-blue-950/30 flex items-center justify-between gap-2`}
        >
          <div className={`min-w-0 ${viewportFit ? 'flex flex-wrap items-center gap-x-2 gap-y-0.5' : 'space-y-0.5'}`}>
            <div className="flex items-center gap-1.5 text-[11px] text-blue-700 dark:text-sky-300 font-semibold flex-wrap">
              <Check className="w-3.5 h-3.5 shrink-0 text-blue-600 dark:text-sky-400" />
              <span className="truncate">{selectedMainFromValue.name}</span>
              <ChevronRight className="w-3 h-3 shrink-0 opacity-70" />
              <span className="truncate">{selectedGroupFromValue.name}</span>
            </div>
            <div className={`text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate ${viewportFit ? '' : 'pl-5'}`}>
              {currentTypeLabel}
              {selectedWorkingModelObj && (
                <span className="ml-2 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  · {selectedWorkingModelObj.shortLabel}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              Change
            </button>
            {allowClear && (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear selected category"
                className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Search Results View OR Progressive 3-Step Browser */}
      {globalQuery.trim().length > 0 ? (
        <div
          id={`${idPrefix}-search-results`}
          className={`rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900/70 divide-y divide-slate-100 dark:divide-slate-800 ${
            viewportFit ? 'max-h-56' : 'max-h-72'
          } overflow-y-auto overscroll-contain`}
        >
          {searchResults.length > 0 ? (
            searchResults.map((res, idx) => {
              if (res.kind === 'business_type' && res.businessType && res.industryGroup) {
                const isSelected = value?.businessTypeId === res.businessType.id;
                return (
                  <button
                    key={`sr-bt-${res.businessType.id}-${idx}`}
                    type="button"
                    onClick={() =>
                      handleSelectBusinessType(
                        res.mainCategory.id,
                        res.industryGroup!.id,
                        res.businessType!.id
                      )
                    }
                    className={`w-full min-h-[48px] px-3.5 py-2.5 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50/80 dark:bg-blue-950/40'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/80'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                        {res.businessType.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate flex items-center gap-1">
                        <span>{res.mainCategory.name}</span>
                        <ChevronRight className="w-3 h-3 shrink-0" />
                        <span>{res.industryGroup.name}</span>
                      </div>
                    </div>
                    {isSelected ? (
                      <Check className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                  </button>
                );
              }

              if (res.kind === 'industry_group' && res.industryGroup) {
                return (
                  <button
                    key={`sr-ig-${res.industryGroup.id}-${idx}`}
                    type="button"
                    onClick={() => {
                      setGlobalQuery('');
                      handleSelectIndustryGroup(res.industryGroup!.id);
                    }}
                    className="w-full min-h-[48px] px-3.5 py-2.5 text-left flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {res.industryGroup.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        Industry Group in {res.mainCategory.name}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                );
              }

              return (
                <button
                  key={`sr-mc-${res.mainCategory.id}-${idx}`}
                  type="button"
                  onClick={() => {
                    setGlobalQuery('');
                    handleSelectMainCategory(res.mainCategory.id);
                  }}
                  className="w-full min-h-[48px] px-3.5 py-2.5 text-left flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {res.mainCategory.name}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      Main Category · {res.mainCategory.shortDescription}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              );
            })
          ) : (
            <div className="p-4 text-center space-y-2">
              <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                No listed category matched "{globalQuery.trim()}".
              </p>
              <button
                type="button"
                onClick={() => {
                  const fallbackMain = draftMainId || 'professional_business';
                  const firstGroup = getIndustryGroupsForMainCategory(fallbackMain)[0]?.id || 'professional_consultants';
                  handleSelectBusinessType(
                    fallbackMain,
                    firstGroup,
                    CUSTOM_BUSINESS_TYPE_ID,
                    globalQuery.trim()
                  );
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Use "{globalQuery.trim()}" as Other / Custom Business</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className={viewportFit ? 'space-y-2' : 'space-y-2.5'}>
          {/* Breadcrumb Step Navigator (with optional inline header label in viewportFit mode) */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            {headerLabel && <div>{headerLabel}</div>}
            <div className="flex items-center gap-1.5 text-[11px] font-semibold flex-wrap">
              <button
                type="button"
                onClick={() => setStep(1)}
                className={`px-2 py-0.5 sm:py-1 rounded-lg transition-colors cursor-pointer ${
                  step === 1
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                1. Category
              </button>
              {draftMainId && (
                <>
                  <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className={`px-2 py-0.5 sm:py-1 rounded-lg transition-colors truncate max-w-[170px] cursor-pointer ${
                      step === 2
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    2. {activeMainCategory?.name || 'Industry Group'}
                  </button>
                </>
              )}
              {draftGroupId && (
                <>
                  <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className={`px-2 py-0.5 sm:py-1 rounded-lg transition-colors truncate max-w-[180px] cursor-pointer ${
                      step === 3
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    3. Business Type
                  </button>
                </>
              )}
            </div>
          </div>

          {/* STEP 1: 10 MAIN BUSINESS CATEGORIES */}
          {step === 1 && (
            <div
              id={`${idPrefix}-step-1`}
              className={
                viewportFit
                  ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-1.5 sm:gap-2'
                  : `grid grid-cols-1 ${compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2'} gap-2 max-h-72 overflow-y-auto pr-0.5 custom-scrollbar`
              }
            >
              {MAIN_BUSINESS_CATEGORIES.map((cat) => {
                const IconComp = CATEGORY_ICONS[cat.icon] || ShoppingBag;
                const isSelected = draftMainId === cat.id || value?.mainCategoryId === cat.id;
                const groupCount = getIndustryGroupsForMainCategory(cat.id).length;

                if (viewportFit) {
                  return (
                    <button
                      key={cat.id}
                      id={`${idPrefix}-main-${cat.id}`}
                      type="button"
                      onClick={() => handleSelectMainCategory(cat.id)}
                      className={`p-2 sm:p-2.5 rounded-xl border text-left transition-all flex flex-col gap-1 cursor-pointer ${
                        isSelected
                          ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/40 ring-1 ring-blue-500'
                          : 'border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-800/80 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5 w-full">
                        <div
                          className={`p-1.5 rounded-lg shrink-0 ${
                            isSelected
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-700/70 text-blue-600 dark:text-sky-400'
                          }`}
                        >
                          <IconComp className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-400 shrink-0 tabular-nums">
                          {groupCount} {groupCount === 1 ? 'group' : 'groups'}
                        </span>
                      </div>
                      <span className="text-[11.5px] font-bold text-slate-900 dark:text-white leading-tight">
                        {cat.name}
                      </span>
                      <p className="text-[10.5px] text-slate-500 dark:text-slate-400 leading-snug">
                        {cat.shortDescription}
                      </p>
                    </button>
                  );
                }

                return (
                  <button
                    key={cat.id}
                    id={`${idPrefix}-main-${cat.id}`}
                    type="button"
                    onClick={() => handleSelectMainCategory(cat.id)}
                    className={`min-h-[58px] p-3 rounded-xl border text-left transition-all flex items-start gap-2.5 cursor-pointer ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/40 ring-1 ring-blue-500'
                        : 'border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-800/80 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div
                      className={`p-2 rounded-lg shrink-0 ${
                        isSelected
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-700/70 text-blue-600 dark:text-sky-400'
                      }`}
                    >
                      <IconComp className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                          {cat.name}
                        </span>
                        <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-400 shrink-0 tabular-nums">
                          {groupCount} {groupCount === 1 ? 'group' : 'groups'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2 leading-snug">
                        {cat.shortDescription}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* STEP 2: INDUSTRY GROUPS UNDER CHOSEN MAIN CATEGORY */}
          {step === 2 && activeMainCategory && (
            <div id={`${idPrefix}-step-2`} className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-sky-400 hover:underline py-0.5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>All 10 Main Categories</span>
                </button>
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 truncate">
                  {activeMainCategory.name}
                </span>
              </div>

              <div
                className={
                  viewportFit
                    ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2'
                    : 'space-y-2 max-h-64 overflow-y-auto pr-0.5 custom-scrollbar'
                }
              >
                {industryGroupsInMain.map((grp) => {
                  const typeCount = getBusinessTypesForIndustryGroup(grp.id).length;
                  const isSelected = draftGroupId === grp.id || value?.industryGroupId === grp.id;

                  return (
                    <button
                      key={grp.id}
                      id={`${idPrefix}-group-${grp.id}`}
                      type="button"
                      onClick={() => handleSelectIndustryGroup(grp.id)}
                      className={`w-full ${
                        viewportFit ? 'min-h-[48px] p-2.5' : 'min-h-[52px] p-3'
                      } rounded-xl border text-left transition-all flex items-center justify-between gap-2.5 cursor-pointer ${
                        isSelected
                          ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/40 ring-1 ring-blue-500'
                          : 'border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-800/80 hover:border-slate-300 dark:hover:border-slate-600'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs sm:text-[13px] font-bold text-slate-900 dark:text-white leading-snug">
                          {grp.name}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                          {grp.description} · {typeCount} options
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 3: BUSINESS TYPES + OTHER / CUSTOM ENTRY */}
          {step === 3 && activeMainCategory && activeIndustryGroup && (
            <div id={`${idPrefix}-step-3`} className={viewportFit ? 'space-y-2' : 'space-y-2.5'}>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-sky-400 hover:underline py-0.5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{activeMainCategory.name}</span>
                </button>
                <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 truncate">
                  {activeIndustryGroup.name}
                </span>
              </div>

              {/* In-group filter */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={groupFilterQuery}
                  onChange={(e) => setGroupFilterQuery(e.target.value)}
                  placeholder={`Filter inside ${activeIndustryGroup.name}...`}
                  aria-label="Filter business types within selected group"
                  className={`w-full ${
                    viewportFit ? 'h-9' : 'h-10'
                  } pl-8 pr-3 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-800/90 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500`}
                />
              </div>

              <div
                className={
                  viewportFit
                    ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-1.5'
                    : 'grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-56 overflow-y-auto pr-0.5 custom-scrollbar'
                }
              >
                {businessTypesInGroup.map((bt) => {
                  const isSelected = value?.businessTypeId === bt.id;
                  return (
                    <button
                      key={bt.id}
                      id={`${idPrefix}-type-${bt.id}`}
                      type="button"
                      onClick={() =>
                        handleSelectBusinessType(activeMainCategory.id, activeIndustryGroup.id, bt.id)
                      }
                      className={`${
                        viewportFit ? 'min-h-[38px] px-2.5 py-1.5' : 'min-h-[44px] px-3 py-2'
                      } rounded-xl border text-left text-xs font-semibold flex items-center justify-between gap-2 transition-all cursor-pointer ${
                        isSelected
                          ? 'border-blue-500 bg-blue-50/80 dark:bg-blue-950/40 text-blue-700 dark:text-sky-300 ring-1 ring-blue-500'
                          : 'border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 hover:border-slate-300 dark:hover:border-slate-600'
                      }`}
                    >
                      <span className="truncate">{bt.name}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400 shrink-0" />}
                    </button>
                  );
                })}

                {/* Other / Not Listed Custom Business Type */}
                <button
                  id={`${idPrefix}-type-other-custom`}
                  type="button"
                  onClick={() =>
                    handleSelectBusinessType(
                      activeMainCategory.id,
                      activeIndustryGroup.id,
                      CUSTOM_BUSINESS_TYPE_ID,
                      value?.customBusinessTypeName || groupFilterQuery.trim()
                    )
                  }
                  className={`${
                    viewportFit ? 'min-h-[38px] px-2.5 py-1.5' : 'min-h-[44px] px-3 py-2'
                  } rounded-xl border text-left text-xs font-semibold flex items-center justify-between gap-2 transition-all cursor-pointer ${
                    isCustomSelected && value?.industryGroupId === activeIndustryGroup.id
                      ? 'border-blue-500 bg-blue-50/80 dark:bg-blue-950/40 text-blue-700 dark:text-sky-300 ring-1 ring-blue-500'
                      : 'border-dashed border-slate-300 dark:border-slate-600 bg-slate-50/80 dark:bg-slate-800/50 text-slate-700 dark:text-slate-200 hover:border-blue-400'
                  }`}
                >
                  <span className="flex items-center gap-1.5 truncate">
                    <PlusCircle className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400 shrink-0" />
                    <span>Other / Not Listed</span>
                  </span>
                  {isCustomSelected && value?.industryGroupId === activeIndustryGroup.id && (
                    <Check className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400 shrink-0" />
                  )}
                </button>
              </div>

              {/* Custom business type input when Other / Not Listed is active */}
              {isCustomSelected && value?.industryGroupId === activeIndustryGroup.id && (
                <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                  <label
                    htmlFor={`${idPrefix}-custom-type-input`}
                    className="block text-[11px] font-bold text-slate-700 dark:text-slate-200"
                  >
                    Enter your exact business type <span className="text-blue-600 dark:text-sky-400">*</span>
                  </label>
                  <input
                    id={`${idPrefix}-custom-type-input`}
                    type="text"
                    value={value?.customBusinessTypeName || ''}
                    onChange={(e) =>
                      onChange({
                        ...value,
                        mainCategoryId: activeMainCategory.id,
                        industryGroupId: activeIndustryGroup.id,
                        businessTypeId: CUSTOM_BUSINESS_TYPE_ID,
                        customBusinessTypeName: e.target.value,
                        ...(pendingWorkingModel ? { workingModel: pendingWorkingModel } : {}),
                        updatedAt: new Date().toISOString(),
                      })
                    }
                    placeholder="e.g. Organic Spice Mill, Solar EPC Installer, Pet Bakery..."
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Optional Working Model Selector (supports Freelancer / Independent Professionals properly) */}
      {showWorkingModel && (
        <div className={`${viewportFit ? 'pt-2 space-y-1.5' : 'pt-2 space-y-2'} border-t border-slate-200 dark:border-slate-800`}>
          <div className={viewportFit ? 'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1' : 'flex items-start justify-between gap-2'}>
            <div className={viewportFit ? 'flex flex-col lg:flex-row lg:items-center lg:gap-2 w-full justify-between' : ''}>
              <div className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 shrink-0">
                <UserCheck className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400" />
                <span>Working Model (Optional)</span>
              </div>
              <p className={`text-[11px] text-slate-500 dark:text-slate-400 ${viewportFit ? 'mt-0.5 lg:mt-0' : 'mt-0.5'}`}>
                Freelancers &amp; independent pros: select your real industry above, then choose your working model here.
              </p>
            </div>
          </div>

          <div
            className={
              viewportFit
                ? 'grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1.5'
                : 'grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 gap-1.5'
            }
          >
            {WORKING_MODELS.map((wm) => {
              const activeWm = (value?.workingModel || pendingWorkingModel) === wm.id;
              return (
                <button
                  key={wm.id}
                  id={`${idPrefix}-wm-${wm.id}`}
                  type="button"
                  onClick={() => handleWorkingModelToggle(wm.id)}
                  title={wm.description}
                  className={`${
                    viewportFit ? 'min-h-[38px] px-2.5 py-1.5' : 'min-h-[44px] px-2.5 py-2'
                  } rounded-xl border text-left transition-all flex items-center justify-between gap-1.5 cursor-pointer ${
                    activeWm
                      ? 'border-blue-500 bg-blue-50/80 dark:bg-blue-950/40 text-blue-700 dark:text-sky-300 ring-1 ring-blue-500 font-bold'
                      : 'border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 font-semibold'
                  }`}
                >
                  <span className="text-[11px] leading-tight">{wm.label}</span>
                  {activeWm && <Check className="w-3 h-3 text-blue-600 dark:text-sky-400 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
