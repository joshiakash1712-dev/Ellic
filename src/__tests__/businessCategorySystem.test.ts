import { describe, it, expect } from 'vitest';
import {
  CUSTOM_BUSINESS_TYPE_ID,
  WORKING_MODELS,
  MAIN_BUSINESS_CATEGORIES,
  INDUSTRY_GROUPS,
  BUSINESS_TYPES,
  LEGACY_CATEGORY_MAP,
  getIndustryGroupsForMainCategory,
  getBusinessTypesForIndustryGroup,
  mapLegacyCategoryToSelection,
  resolveBusinessCategorySummary,
  searchBusinessCategories,
  deriveLegacyBusinessNeed,
} from '../data/businessCategories';

describe('Ellic Business Category System Upgrade', () => {
  it('defines exactly 10 ordered Main Business Categories and 25 Industry Groups', () => {
    expect(MAIN_BUSINESS_CATEGORIES).toHaveLength(10);
    expect(MAIN_BUSINESS_CATEGORIES.map((c) => c.name)).toEqual([
      'Retail & Trading',
      'Manufacturing & Crafts',
      'Food, Hospitality & Tourism',
      'Construction, Property & Home Services',
      'Repair & Technical Services',
      'Professional & Business Services',
      'Technology, Media & Creative Services',
      'Transport, Logistics & Rentals',
      'Health, Beauty & Education',
      'Agriculture & Animal Services',
    ]);

    expect(INDUSTRY_GROUPS).toHaveLength(25);

    const mainCategoryIds = new Set(MAIN_BUSINESS_CATEGORIES.map((c) => c.id));
    expect(mainCategoryIds.size).toBe(10);

    const industryGroupIds = new Set(INDUSTRY_GROUPS.map((g) => g.id));
    expect(industryGroupIds.size).toBe(25);

    for (const group of INDUSTRY_GROUPS) {
      expect(mainCategoryIds.has(group.mainCategoryId)).toBe(true);
      const types = getBusinessTypesForIndustryGroup(group.id);
      expect(types.length).toBeGreaterThanOrEqual(4);
    }

    for (const mc of MAIN_BUSINESS_CATEGORIES) {
      const groups = getIndustryGroupsForMainCategory(mc.id);
      expect(groups.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('has unique business type IDs and consistent parent references across all 25 groups', () => {
    const typeIds = new Set<string>();
    const groupById = new Map(INDUSTRY_GROUPS.map((g) => [g.id, g]));

    for (const bt of BUSINESS_TYPES) {
      expect(typeIds.has(bt.id)).toBe(false);
      typeIds.add(bt.id);

      const parentGroup = groupById.get(bt.industryGroupId);
      expect(parentGroup).toBeDefined();
      expect(bt.mainCategoryId).toBe(parentGroup?.mainCategoryId);
      expect(bt.name.trim().length).toBeGreaterThan(0);
    }

    expect(BUSINESS_TYPES.length).toBeGreaterThanOrEqual(140);
  });

  it('includes Working Models with Freelancer / Independent Professional as an operating model rather than a separate industry', () => {
    expect(WORKING_MODELS.map((m) => m.id)).toEqual([
      'registered_business',
      'sole_proprietor',
      'freelancer_independent',
      'partnership',
      'other',
    ]);

    // Ensure no main category or industry group is a generic "Freelancers" industry
    expect(MAIN_BUSINESS_CATEGORIES.some((c) => /freelance/i.test(c.name))).toBe(false);
    expect(INDUSTRY_GROUPS.some((g) => /freelance/i.test(g.name))).toBe(false);
  });

  it('supports global search for all required freelancer/independent examples and core industry types', () => {
    const freelancerQueries: Array<{ query: string; expectedMainCategoryId: string }> = [
      { query: 'freelance graphic designer', expectedMainCategoryId: 'technology_media_creative' },
      { query: 'independent electrician', expectedMainCategoryId: 'repair_technical' },
      { query: 'freelance accountant', expectedMainCategoryId: 'professional_business' },
      { query: 'independent photographer', expectedMainCategoryId: 'technology_media_creative' },
      { query: 'independent tutor', expectedMainCategoryId: 'health_beauty_education' },
      { query: 'independent carpenter', expectedMainCategoryId: 'repair_technical' },
      { query: 'freelance consultant', expectedMainCategoryId: 'professional_business' },
    ];

    for (const item of freelancerQueries) {
      const results = searchBusinessCategories(item.query);
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].mainCategory.id).toBe(item.expectedMainCategoryId);
      expect(results[0].businessType).toBeDefined();
    }

    // Core sample queries from across all 10 categories
    for (const q of [
      'Grocery',
      'FMCG',
      'Garment',
      'Bakery',
      'Architect',
      'Mobile Repair',
      'GST',
      'Software',
      'Courier',
      'Salon',
      'Veterinary',
    ]) {
      const res = searchBusinessCategories(q);
      expect(res.length).toBeGreaterThan(0);
    }
  });

  it('resolves Other / Not Listed custom business types cleanly without losing hierarchy context', () => {
    const summary = resolveBusinessCategorySummary({
      mainCategoryId: 'retail_trading',
      industryGroupId: 'retail_shops',
      businessTypeId: CUSTOM_BUSINESS_TYPE_ID,
      customBusinessTypeName: 'Artisanal Pottery Boutique',
      workingModel: 'freelancer_independent',
    });

    expect(summary.isCustom).toBe(true);
    expect(summary.mainCategory?.name).toBe('Retail & Trading');
    expect(summary.industryGroup?.name).toBe('Retail Businesses and Shops');
    expect(summary.workingModel?.id).toBe('freelancer_independent');
    expect(summary.displayName).toBe('Artisanal Pottery Boutique');
    expect(summary.breadcrumb).toBe('Retail & Trading › Retail Businesses and Shops › Artisanal Pottery Boutique');
    expect(summary.selection).toMatchObject({
      mainCategoryId: 'retail_trading',
      industryGroupId: 'retail_shops',
      businessTypeId: CUSTOM_BUSINESS_TYPE_ID,
      customBusinessTypeName: 'Artisanal Pottery Boutique',
      workingModel: 'freelancer_independent',
    });
  });

  it('provides backward-compatible mapping for all legacy categories without breaking existing records', () => {
    for (const legacyKey of Object.keys(LEGACY_CATEGORY_MAP)) {
      const mapped = mapLegacyCategoryToSelection(legacyKey);
      expect(mapped).not.toBeNull();
      const summary = resolveBusinessCategorySummary({ businessType: legacyKey });
      expect(summary.mainCategory).not.toBeNull();
      expect(summary.industryGroup).not.toBeNull();
      expect(summary.displayName.length).toBeGreaterThan(0);
    }

    const legacyStoreSummary = resolveBusinessCategorySummary({
      businessType: 'Grocery & Supermarket',
    });
    expect(legacyStoreSummary.mainCategory?.id).toBe('retail_trading');
    expect(legacyStoreSummary.industryGroup?.id).toBe('retail_shops');
    expect(legacyStoreSummary.businessType?.name).toContain('Grocery');

    const legacyWholesaleSummary = resolveBusinessCategorySummary({
      businessType: 'Wholesaler & Distributor',
    });
    expect(legacyWholesaleSummary.mainCategory?.id).toBe('retail_trading');
    expect(legacyWholesaleSummary.industryGroup?.id).toBe('wholesale_distribution');
    expect(deriveLegacyBusinessNeed(legacyWholesaleSummary.selection)).toBe('wholesaler');
    expect(deriveLegacyBusinessNeed(legacyStoreSummary.selection)).toBe('retail');

    // Unknown custom legacy label still renders gracefully
    const unknownLegacy = resolveBusinessCategorySummary({
      businessType: 'Heritage Brassware Emporium',
    });
    expect(unknownLegacy.displayName).toBe('Heritage Brassware Emporium');
  });
});
