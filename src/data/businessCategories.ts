import type { BusinessCategorySelection, WorkingModelId } from '../types';

export const CUSTOM_BUSINESS_TYPE_ID = 'other_custom' as const;

export type CategoryIconKey =
  | 'shopping-bag'
  | 'factory'
  | 'utensils'
  | 'building'
  | 'wrench'
  | 'briefcase'
  | 'laptop'
  | 'truck'
  | 'heart-pulse'
  | 'sprout';

export interface MainBusinessCategory {
  id: string;
  order: number;
  name: string;
  shortDescription: string;
  icon: CategoryIconKey;
  /** Default operational mode hint used only if caller needs a legacy businessNeed mapping */
  defaultBusinessNeed: 'retail' | 'wholesaler' | 'wholesaler_retailer' | 'exploring';
}

export interface IndustryGroup {
  id: string;
  mainCategoryId: string;
  name: string;
  description: string;
  legacyAliases?: string[];
}

export interface BusinessTypeOption {
  id: string;
  industryGroupId: string;
  mainCategoryId: string;
  name: string;
  keywords: string[];
  legacyAliases?: string[];
}

export interface WorkingModelOption {
  id: WorkingModelId;
  label: string;
  shortLabel: string;
  description: string;
}

export const WORKING_MODELS: WorkingModelOption[] = [
  {
    id: 'registered_business',
    label: 'Registered Business',
    shortLabel: 'Registered',
    description: 'Pvt Ltd, LLP, OPC, or GST-registered commercial enterprise',
  },
  {
    id: 'sole_proprietor',
    label: 'Sole Proprietor',
    shortLabel: 'Sole Proprietor',
    description: 'Single-owner shop, practice, or trade establishment',
  },
  {
    id: 'freelancer_independent',
    label: 'Freelancer / Independent Professional',
    shortLabel: 'Freelancer',
    description: 'Self-employed specialist operating in your chosen industry',
  },
  {
    id: 'partnership',
    label: 'Partnership',
    shortLabel: 'Partnership',
    description: 'Co-owned firm or family-run partnership venture',
  },
  {
    id: 'other',
    label: 'Other',
    shortLabel: 'Other',
    description: 'Trust, cooperative, NGO, or custom legal structure',
  },
];

export const MAIN_BUSINESS_CATEGORIES: MainBusinessCategory[] = [
  {
    id: 'retail_trading',
    order: 1,
    name: 'Retail & Trading',
    shortDescription: 'Shops, supermarkets, wholesalers, distributors & online sellers',
    icon: 'shopping-bag',
    defaultBusinessNeed: 'retail',
  },
  {
    id: 'manufacturing_crafts',
    order: 2,
    name: 'Manufacturing & Crafts',
    shortDescription: 'Production units, workshops, tailoring & specialised handicrafts',
    icon: 'factory',
    defaultBusinessNeed: 'wholesaler_retailer',
  },
  {
    id: 'food_hospitality_tourism',
    order: 3,
    name: 'Food, Hospitality & Tourism',
    shortDescription: 'Restaurants, bakeries, hotels, lodging & travel agencies',
    icon: 'utensils',
    defaultBusinessNeed: 'retail',
  },
  {
    id: 'construction_property_home',
    order: 4,
    name: 'Construction, Property & Home Services',
    shortDescription: 'Contractors, architects, home maintenance & real estate',
    icon: 'building',
    defaultBusinessNeed: 'retail',
  },
  {
    id: 'repair_technical',
    order: 5,
    name: 'Repair & Technical Services',
    shortDescription: 'Device repair, auto garages, electricians, mechanics & plumbers',
    icon: 'wrench',
    defaultBusinessNeed: 'retail',
  },
  {
    id: 'professional_business',
    order: 6,
    name: 'Professional & Business Services',
    shortDescription: 'CAs, lawyers, consultants, finance, security & manpower',
    icon: 'briefcase',
    defaultBusinessNeed: 'retail',
  },
  {
    id: 'technology_media_creative',
    order: 7,
    name: 'Technology, Media & Creative Services',
    shortDescription: 'IT, software, design, printing, advertising & events',
    icon: 'laptop',
    defaultBusinessNeed: 'retail',
  },
  {
    id: 'transport_logistics_rentals',
    order: 8,
    name: 'Transport, Logistics & Rentals',
    shortDescription: 'Freight fleets, couriers, movers & equipment rentals',
    icon: 'truck',
    defaultBusinessNeed: 'wholesaler',
  },
  {
    id: 'health_beauty_education',
    order: 9,
    name: 'Health, Beauty & Education',
    shortDescription: 'Clinics, labs, salons, gyms, coaching & training institutes',
    icon: 'heart-pulse',
    defaultBusinessNeed: 'retail',
  },
  {
    id: 'agriculture_animal',
    order: 10,
    name: 'Agriculture & Animal Services',
    shortDescription: 'Farms, dairy, agro supplies, veterinary & pet services',
    icon: 'sprout',
    defaultBusinessNeed: 'wholesaler_retailer',
  },
];

/**
 * All 25 industry groups organised cleanly underneath the 10 main categories.
 */
export const INDUSTRY_GROUPS: IndustryGroup[] = [
  // 1. Retail & Trading (3 groups)
  {
    id: 'retail_shops',
    mainCategoryId: 'retail_trading',
    name: 'Retail Businesses and Shops',
    description: 'Walk-in retail counters, specialty stores, supermarkets, and marts',
    legacyAliases: ['Retail', 'Retail Store', 'General Retail & Mart'],
  },
  {
    id: 'wholesale_distribution',
    mainCategoryId: 'retail_trading',
    name: 'Wholesale and Distribution Businesses',
    description: 'Bulk B2B trade, stockists, distributors, and supply houses',
    legacyAliases: ['Wholesaler', 'Wholesaler & Distributor', 'Wholesale & B2B Supply'],
  },
  {
    id: 'ecommerce_online_trading',
    mainCategoryId: 'retail_trading',
    name: 'E-Commerce and Online Trading Businesses',
    description: 'Online storefronts, marketplace sellers, and direct-to-consumer brands',
  },

  // 2. Manufacturing & Crafts (2 groups)
  {
    id: 'manufacturing_production',
    mainCategoryId: 'manufacturing_crafts',
    name: 'Manufacturing and Production Businesses',
    description: 'Factories, assembly units, fabrication workshops, and batch producers',
  },
  {
    id: 'handicrafts_tailoring',
    mainCategoryId: 'manufacturing_crafts',
    name: 'Handicrafts, Tailoring and Specialised Manufacturing Services',
    description: 'Artisans, bespoke tailoring, embroidery, and custom craft studios',
  },

  // 3. Food, Hospitality & Tourism (3 groups)
  {
    id: 'food_beverage',
    mainCategoryId: 'food_hospitality_tourism',
    name: 'Food and Beverage Businesses',
    description: 'Dining outlets, bakeries, cloud kitchens, sweet shops, and food suppliers',
  },
  {
    id: 'hospitality_lodging',
    mainCategoryId: 'food_hospitality_tourism',
    name: 'Hospitality, Hotels and Lodging Businesses',
    description: 'Hotels, resorts, guest houses, lodges, hostels, and banquet venues',
  },
  {
    id: 'travel_tourism',
    mainCategoryId: 'food_hospitality_tourism',
    name: 'Travel and Tourism Businesses',
    description: 'Tour operators, travel desks, ticketing, and holiday planners',
  },

  // 4. Construction, Property & Home Services (3 groups)
  {
    id: 'construction_building',
    mainCategoryId: 'construction_property_home',
    name: 'Construction and Building Businesses',
    description: 'Civil contractors, architects, interior designers, and trade contractors',
  },
  {
    id: 'home_property_services',
    mainCategoryId: 'construction_property_home',
    name: 'Home and Property Services',
    description: 'Cleaning, pest control, landscaping, and facility maintenance',
  },
  {
    id: 'real_estate_property',
    mainCategoryId: 'construction_property_home',
    name: 'Real Estate and Property Businesses',
    description: 'Property agencies, leasing brokers, and managed office spaces',
  },

  // 5. Repair & Technical Services (1 group)
  {
    id: 'repair_maintenance',
    mainCategoryId: 'repair_technical',
    name: 'Repair and Maintenance Businesses',
    description: 'Electronics repair, auto workshops, appliance service, and skilled technicians',
  },

  // 6. Professional & Business Services (3 groups)
  {
    id: 'professional_consultants',
    mainCategoryId: 'professional_business',
    name: 'Professional Services and Consultants',
    description: 'Accountants, CAs, lawyers, GST/tax advisors, and HR recruitment',
  },
  {
    id: 'financial_insurance_admin',
    mainCategoryId: 'professional_business',
    name: 'Financial, Insurance and Administrative Services',
    description: 'Financial advisors, insurance agents, loan DSAs, and documentation hubs',
  },
  {
    id: 'security_manpower',
    mainCategoryId: 'professional_business',
    name: 'Security and Manpower Services',
    description: 'Security agencies, contract staffing, and housekeeping manpower providers',
  },

  // 7. Technology, Media & Creative Services (3 groups)
  {
    id: 'it_software_tech',
    mainCategoryId: 'technology_media_creative',
    name: 'IT, Software and Technology Businesses',
    description: 'Software, web & mobile app developers, SaaS teams, and IT agencies',
  },
  {
    id: 'printing_advertising_media',
    mainCategoryId: 'technology_media_creative',
    name: 'Printing, Advertising and Media Businesses',
    description: 'Graphic design, photography, video editing, printing presses, and ads',
  },
  {
    id: 'events_entertainment',
    mainCategoryId: 'technology_media_creative',
    name: 'Events and Entertainment Businesses',
    description: 'Event planners, stage audio/lighting, decorators, and entertainment venues',
  },

  // 8. Transport, Logistics & Rentals (2 groups)
  {
    id: 'transport_logistics',
    mainCategoryId: 'transport_logistics_rentals',
    name: 'Transport and Logistics Businesses',
    description: 'Freight operators, couriers, packers & movers, logistics & taxi fleets',
  },
  {
    id: 'rental_leasing',
    mainCategoryId: 'transport_logistics_rentals',
    name: 'Rental and Leasing Businesses',
    description: 'Machinery, tools, event gear, vehicle, and medical equipment rentals',
  },

  // 9. Health, Beauty & Education (3 groups)
  {
    id: 'healthcare_medical',
    mainCategoryId: 'health_beauty_education',
    name: 'Healthcare and Medical Businesses',
    description: 'Clinics, hospitals, diagnostic labs, dental centres, and pharmacies',
  },
  {
    id: 'beauty_wellness',
    mainCategoryId: 'health_beauty_education',
    name: 'Beauty, Wellness and Personal Care',
    description: 'Salons, spas, gyms, yoga studios, and beauty care artists',
  },
  {
    id: 'education_training',
    mainCategoryId: 'health_beauty_education',
    name: 'Education and Training Businesses',
    description: 'Coaching institutes, tuition centres, private tutors, and skill academies',
  },

  // 10. Agriculture & Animal Services (2 groups)
  {
    id: 'agriculture_allied',
    mainCategoryId: 'agriculture_animal',
    name: 'Agriculture and Allied Businesses',
    description: 'Farms, dairy, poultry, seeds, fertilizers, and farm equipment dealers',
  },
  {
    id: 'pet_animal_services',
    mainCategoryId: 'agriculture_animal',
    name: 'Pet and Animal-Related Businesses',
    description: 'Veterinary clinics, pet shops, pet grooming, and animal feed suppliers',
  },
];

export const BUSINESS_TYPES: BusinessTypeOption[] = [
  // =========================================================================
  // 1. RETAIL & TRADING
  // =========================================================================
  // 1.1 Retail Businesses and Shops
  {
    id: 'grocery_store',
    industryGroupId: 'retail_shops',
    mainCategoryId: 'retail_trading',
    name: 'Grocery Store',
    keywords: ['kirana', 'ration', 'provision', 'foodgrains', 'daily needs', 'fmcg'],
    legacyAliases: ['Grocery & Supermarket', 'Grocery Store', 'Kirana Store'],
  },
  {
    id: 'supermarket',
    industryGroupId: 'retail_shops',
    mainCategoryId: 'retail_trading',
    name: 'Supermarket',
    keywords: ['hypermarket', 'minimart', 'departmental store', 'self service'],
    legacyAliases: ['Supermarkets & Grocery', 'Supermarket / Hypermarket'],
  },
  {
    id: 'clothing_shop',
    industryGroupId: 'retail_shops',
    mainCategoryId: 'retail_trading',
    name: 'Clothing Shop',
    keywords: ['apparel', 'garments', 'fashion', 'saree', 'menswear', 'womenswear', 'kids wear'],
    legacyAliases: ['Clothing & Apparel', 'Retail & Fashion'],
  },
  {
    id: 'footwear_shop',
    industryGroupId: 'retail_shops',
    mainCategoryId: 'retail_trading',
    name: 'Footwear Shop',
    keywords: ['shoes', 'sandals', 'chappal', 'sneakers', 'leather footwear'],
  },
  {
    id: 'mobile_shop',
    industryGroupId: 'retail_shops',
    mainCategoryId: 'retail_trading',
    name: 'Mobile Shop',
    keywords: ['smartphone', 'telecom', 'mobile accessories', 'imei', 'chargers'],
    legacyAliases: ['Electronics & Mobile'],
  },
  {
    id: 'electronics_shop',
    industryGroupId: 'retail_shops',
    mainCategoryId: 'retail_trading',
    name: 'Electronics Shop',
    keywords: ['home appliances', 'tv', 'laptop', 'electrical', 'gadgets', 'fridge'],
    legacyAliases: ['Electronics & Mobile'],
  },
  {
    id: 'furniture_shop',
    industryGroupId: 'retail_shops',
    mainCategoryId: 'retail_trading',
    name: 'Furniture Shop',
    keywords: ['sofa', 'mattress', 'wood furniture', 'office chair', 'home decor'],
  },
  {
    id: 'hardware_shop',
    industryGroupId: 'retail_shops',
    mainCategoryId: 'retail_trading',
    name: 'Hardware Shop',
    keywords: ['tools', 'paints', 'pipes', 'sanitaryware', 'plywood', 'electricals', 'fasteners'],
    legacyAliases: ['Hardware & Electrical', 'Hardware & Electricals'],
  },
  {
    id: 'pharmacy_shop',
    industryGroupId: 'retail_shops',
    mainCategoryId: 'retail_trading',
    name: 'Pharmacy / Medical Store',
    keywords: ['chemist', 'medicine', 'drugstore', 'healthcare', 'otc', 'prescription'],
    legacyAliases: ['Pharmacies & Wellness'],
  },
  {
    id: 'stationery_shop',
    industryGroupId: 'retail_shops',
    mainCategoryId: 'retail_trading',
    name: 'Stationery Shop',
    keywords: ['books', 'notebooks', 'office supplies', 'school supplies', 'pen'],
  },
  {
    id: 'jewellery_shop',
    industryGroupId: 'retail_shops',
    mainCategoryId: 'retail_trading',
    name: 'Jewellery Shop',
    keywords: ['gold', 'silver', 'diamond', 'imitation jewellery', 'ornaments', 'hallmark'],
  },
  {
    id: 'auto_spare_parts_shop',
    industryGroupId: 'retail_shops',
    mainCategoryId: 'retail_trading',
    name: 'Automobile Spare-Parts Shop',
    keywords: ['auto parts', 'bike parts', 'car spares', 'tyres', 'lubricants', 'battery'],
  },
  {
    id: 'general_retail_mart',
    industryGroupId: 'retail_shops',
    mainCategoryId: 'retail_trading',
    name: 'General Retail & Convenience Mart',
    keywords: ['general store', 'variety store', 'gift shop', 'convenience'],
    legacyAliases: ['General Retail & Mart'],
  },
  {
    id: 'cosmetics_beauty_store',
    industryGroupId: 'retail_shops',
    mainCategoryId: 'retail_trading',
    name: 'Cosmetics & Beauty Store',
    keywords: ['skincare', 'makeup', 'perfume', 'fragrance', 'personal care'],
  },
  {
    id: 'optical_eyewear_shop',
    industryGroupId: 'retail_shops',
    mainCategoryId: 'retail_trading',
    name: 'Optical & Eyewear Shop',
    keywords: ['spectacles', 'sunglasses', 'lenses', 'optician', 'frames'],
  },

  // 1.2 Wholesale and Distribution Businesses
  {
    id: 'fmcg_distributor',
    industryGroupId: 'wholesale_distribution',
    mainCategoryId: 'retail_trading',
    name: 'FMCG Distributor',
    keywords: ['consumer goods', 'agency', 'super stockist', 'cfa', 'wholesaler'],
    legacyAliases: ['Wholesaler & Distributor', 'Wholesale & B2B Supply'],
  },
  {
    id: 'grocery_wholesaler',
    industryGroupId: 'wholesale_distribution',
    mainCategoryId: 'retail_trading',
    name: 'Grocery Wholesaler',
    keywords: ['mandi', 'kirana wholesale', 'grains bulk', 'pulses', 'oil', 'sugar'],
  },
  {
    id: 'pharmaceutical_distributor',
    industryGroupId: 'wholesale_distribution',
    mainCategoryId: 'retail_trading',
    name: 'Pharmaceutical Distributor',
    keywords: ['medical wholesale', 'pharma stockist', 'medicines bulk', 'surgical'],
  },
  {
    id: 'textile_wholesaler',
    industryGroupId: 'wholesale_distribution',
    mainCategoryId: 'retail_trading',
    name: 'Textile Wholesaler',
    keywords: ['cloth market', 'fabric wholesale', 'saree wholesale', 'garments bulk'],
  },
  {
    id: 'electronics_distributor',
    industryGroupId: 'wholesale_distribution',
    mainCategoryId: 'retail_trading',
    name: 'Electronics Distributor',
    keywords: ['mobile distributor', 'appliances wholesale', 'it hardware distributor'],
  },
  {
    id: 'building_material_supplier',
    industryGroupId: 'wholesale_distribution',
    mainCategoryId: 'retail_trading',
    name: 'Building Material Supplier',
    keywords: ['cement', 'steel', 'sand', 'bricks', 'tiles wholesale', 'hardware supplier'],
  },
  {
    id: 'packaging_stationery_wholesaler',
    industryGroupId: 'wholesale_distribution',
    mainCategoryId: 'retail_trading',
    name: 'Paper, Packaging & Stationery Wholesaler',
    keywords: ['cartons', 'paper', 'disposables', 'office supply wholesale'],
  },

  // 1.3 E-Commerce and Online Trading Businesses
  {
    id: 'd2c_online_store',
    industryGroupId: 'ecommerce_online_trading',
    mainCategoryId: 'retail_trading',
    name: 'D2C Online Brand / Webstore',
    keywords: ['shopify', 'woocommerce', 'online store', 'ecommerce', 'direct to consumer'],
  },
  {
    id: 'marketplace_seller',
    industryGroupId: 'ecommerce_online_trading',
    mainCategoryId: 'retail_trading',
    name: 'Online Marketplace Seller',
    keywords: ['amazon', 'flipkart', 'meesho', 'jiomart', 'myntra', 'seller'],
  },
  {
    id: 'social_commerce_seller',
    industryGroupId: 'ecommerce_online_trading',
    mainCategoryId: 'retail_trading',
    name: 'Social Commerce / WhatsApp Store',
    keywords: ['instagram store', 'whatsapp catalog', 'reseller', 'online boutique'],
  },
  {
    id: 'import_export_trader',
    industryGroupId: 'ecommerce_online_trading',
    mainCategoryId: 'retail_trading',
    name: 'Import, Export & Online B2B Trader',
    keywords: ['exim', 'indiamart', 'trade portal', 'export', 'import'],
  },

  // =========================================================================
  // 2. MANUFACTURING & CRAFTS
  // =========================================================================
  // 2.1 Manufacturing and Production Businesses
  {
    id: 'garment_manufacturer',
    industryGroupId: 'manufacturing_production',
    mainCategoryId: 'manufacturing_crafts',
    name: 'Garment Manufacturer',
    keywords: ['apparel factory', 'textile production', 'readymade', 'knitwear'],
  },
  {
    id: 'furniture_manufacturer',
    industryGroupId: 'manufacturing_production',
    mainCategoryId: 'manufacturing_crafts',
    name: 'Furniture Manufacturer',
    keywords: ['woodworking factory', 'modular furniture', 'steel furniture', 'carpentry unit'],
  },
  {
    id: 'food_manufacturer',
    industryGroupId: 'manufacturing_production',
    mainCategoryId: 'manufacturing_crafts',
    name: 'Food Manufacturer',
    keywords: ['snacks', 'namkeen', 'spices', 'flour mill', 'bakery plant', 'packaged food'],
  },
  {
    id: 'packaging_manufacturer',
    industryGroupId: 'manufacturing_production',
    mainCategoryId: 'manufacturing_crafts',
    name: 'Packaging Manufacturer',
    keywords: ['corrugated box', 'carton', 'pouches', 'labels', 'printing packaging'],
  },
  {
    id: 'plastic_manufacturer',
    industryGroupId: 'manufacturing_production',
    mainCategoryId: 'manufacturing_crafts',
    name: 'Plastic Manufacturer',
    keywords: ['injection moulding', 'polymer', 'containers', 'pvc', 'pet bottles'],
  },
  {
    id: 'metal_fabrication',
    industryGroupId: 'manufacturing_production',
    mainCategoryId: 'manufacturing_crafts',
    name: 'Metal Fabrication',
    keywords: ['welding', 'sheet metal', 'steel fabrication', 'cnc', 'iron works'],
  },
  {
    id: 'machinery_manufacturer',
    industryGroupId: 'manufacturing_production',
    mainCategoryId: 'manufacturing_crafts',
    name: 'Machinery Manufacturer',
    keywords: ['industrial equipment', 'machine tools', 'engineering plant', 'spare parts manufacturing'],
  },
  {
    id: 'chemical_detergent_manufacturer',
    industryGroupId: 'manufacturing_production',
    mainCategoryId: 'manufacturing_crafts',
    name: 'Chemical, Soap & Detergent Manufacturer',
    keywords: ['cleaning products', 'cosmetics manufacturing', 'industrial chemicals'],
  },

  // 2.2 Handicrafts, Tailoring and Specialised Manufacturing Services
  {
    id: 'tailoring_boutique',
    industryGroupId: 'handicrafts_tailoring',
    mainCategoryId: 'manufacturing_crafts',
    name: 'Tailoring & Boutique Studio',
    keywords: ['tailor', 'stitching', 'bespoke', 'blouse', 'suit', 'alteration', 'freelance tailor'],
  },
  {
    id: 'handicrafts_artisan',
    industryGroupId: 'handicrafts_tailoring',
    mainCategoryId: 'manufacturing_crafts',
    name: 'Handicrafts & Artisan Workshop',
    keywords: ['handmade', 'craft', 'decor', 'bamboo', 'woodcraft', 'brass', 'artisan'],
  },
  {
    id: 'embroidery_textile_craft',
    industryGroupId: 'handicrafts_tailoring',
    mainCategoryId: 'manufacturing_crafts',
    name: 'Embroidery, Zari & Textile Finishing',
    keywords: ['handloom', 'weaving', 'dyeing', 'block print', 'embroidery'],
  },
  {
    id: 'pottery_ceramic_craft',
    industryGroupId: 'handicrafts_tailoring',
    mainCategoryId: 'manufacturing_crafts',
    name: 'Pottery, Ceramic & Clay Crafts',
    keywords: ['terracotta', 'ceramics', 'potter', 'clay studio'],
  },
  {
    id: 'custom_jewellery_goldsmith',
    industryGroupId: 'handicrafts_tailoring',
    mainCategoryId: 'manufacturing_crafts',
    name: 'Goldsmith & Custom Jewellery Making',
    keywords: ['karigar', 'jewellery workshop', 'gem setting', 'silversmith'],
  },

  // =========================================================================
  // 3. FOOD, HOSPITALITY & TOURISM
  // =========================================================================
  // 3.1 Food and Beverage Businesses
  {
    id: 'restaurant',
    industryGroupId: 'food_beverage',
    mainCategoryId: 'food_hospitality_tourism',
    name: 'Restaurant',
    keywords: ['dining', 'dhaba', 'bistro', 'family restaurant', 'fast food', 'qsr'],
  },
  {
    id: 'cafe',
    industryGroupId: 'food_beverage',
    mainCategoryId: 'food_hospitality_tourism',
    name: 'Cafe',
    keywords: ['coffee shop', 'tea stall', 'boba', 'juice bar', 'snacks'],
  },
  {
    id: 'bakery',
    industryGroupId: 'food_beverage',
    mainCategoryId: 'food_hospitality_tourism',
    name: 'Bakery',
    keywords: ['cake shop', 'pastry', 'bread', 'biscuits', 'confectionery'],
  },
  {
    id: 'catering_business',
    industryGroupId: 'food_beverage',
    mainCategoryId: 'food_hospitality_tourism',
    name: 'Catering Business',
    keywords: ['wedding catering', 'tiffin service', 'corporate meals', 'halwai'],
  },
  {
    id: 'cloud_kitchen',
    industryGroupId: 'food_beverage',
    mainCategoryId: 'food_hospitality_tourism',
    name: 'Cloud Kitchen',
    keywords: ['delivery kitchen', 'zomato', 'swiggy', 'virtual restaurant', 'takeaway'],
  },
  {
    id: 'sweet_shop',
    industryGroupId: 'food_beverage',
    mainCategoryId: 'food_hospitality_tourism',
    name: 'Sweet Shop',
    keywords: ['mithai', 'farsan', 'namkeen', 'halwai', 'desserts'],
  },
  {
    id: 'food_supplier',
    industryGroupId: 'food_beverage',
    mainCategoryId: 'food_hospitality_tourism',
    name: 'Food Supplier',
    keywords: ['horeca supplier', 'raw food supply', 'beverages supplier', 'ice cream'],
  },

  // 3.2 Hospitality, Hotels and Lodging Businesses
  {
    id: 'hotel',
    industryGroupId: 'hospitality_lodging',
    mainCategoryId: 'food_hospitality_tourism',
    name: 'Hotel',
    keywords: ['lodging', 'stay', 'rooms', 'hospitality', 'inn'],
  },
  {
    id: 'resort_villa',
    industryGroupId: 'hospitality_lodging',
    mainCategoryId: 'food_hospitality_tourism',
    name: 'Resort & Holiday Villa',
    keywords: ['homestay', 'farmstay', 'villa', 'vacation rental'],
  },
  {
    id: 'guesthouse_hostel_pg',
    industryGroupId: 'hospitality_lodging',
    mainCategoryId: 'food_hospitality_tourism',
    name: 'Guest House, Hostel & PG',
    keywords: ['paying guest', 'dormitory', 'lodge', 'student hostel'],
  },
  {
    id: 'banquet_convention_hall',
    industryGroupId: 'hospitality_lodging',
    mainCategoryId: 'food_hospitality_tourism',
    name: 'Banquet Hall & Marriage Lawn',
    keywords: ['function hall', 'convention centre', 'venue'],
  },

  // 3.3 Travel and Tourism Businesses
  {
    id: 'travel_agency',
    industryGroupId: 'travel_tourism',
    mainCategoryId: 'food_hospitality_tourism',
    name: 'Travel Agency & Tour Operator',
    keywords: ['holiday packages', 'tour guide', 'yatra', 'pilgrimage', 'trips'],
  },
  {
    id: 'ticketing_visa_consultancy',
    industryGroupId: 'travel_tourism',
    mainCategoryId: 'food_hospitality_tourism',
    name: 'Ticketing & Visa Consultancy',
    keywords: ['flight booking', 'train tickets', 'passport', 'visa', 'forex'],
  },
  {
    id: 'adventure_eco_tourism',
    industryGroupId: 'travel_tourism',
    mainCategoryId: 'food_hospitality_tourism',
    name: 'Adventure & Eco-Tourism Operator',
    keywords: ['trekking', 'camping', 'safari', 'water sports', 'expedition'],
  },
  {
    id: 'corporate_travel_desk',
    industryGroupId: 'travel_tourism',
    mainCategoryId: 'food_hospitality_tourism',
    name: 'Corporate & Inbound Travel Desk',
    keywords: ['business travel', 'mice', 'hotel booking', 'concierge'],
  },

  // =========================================================================
  // 4. CONSTRUCTION, PROPERTY & HOME SERVICES
  // =========================================================================
  // 4.1 Construction and Building Businesses
  {
    id: 'construction_contractor',
    industryGroupId: 'construction_building',
    mainCategoryId: 'construction_property_home',
    name: 'Construction Contractor',
    keywords: ['builder', 'building contractor', 'turnkey construction', 'renovation'],
  },
  {
    id: 'civil_contractor',
    industryGroupId: 'construction_building',
    mainCategoryId: 'construction_property_home',
    name: 'Civil Contractor',
    keywords: ['masonry', 'roads', 'concrete', 'structural work', 'earthwork'],
  },
  {
    id: 'architect',
    industryGroupId: 'construction_building',
    mainCategoryId: 'construction_property_home',
    name: 'Architect',
    keywords: ['architectural design', 'blueprints', '3d elevation', 'freelance architect'],
  },
  {
    id: 'interior_designer',
    industryGroupId: 'construction_building',
    mainCategoryId: 'construction_property_home',
    name: 'Interior Designer',
    keywords: ['home decor', 'modular interiors', 'false ceiling', 'freelance interior designer'],
  },
  {
    id: 'electrical_contractor',
    industryGroupId: 'construction_building',
    mainCategoryId: 'construction_property_home',
    name: 'Electrical Contractor',
    keywords: ['wiring', 'ht lt panel', 'building electricals', 'solar installation'],
  },
  {
    id: 'plumbing_contractor',
    industryGroupId: 'construction_building',
    mainCategoryId: 'construction_property_home',
    name: 'Plumbing Contractor',
    keywords: ['sanitary fitting', 'pipeline', 'borewell', 'waterproofing'],
  },
  {
    id: 'painting_contractor',
    industryGroupId: 'construction_building',
    mainCategoryId: 'construction_property_home',
    name: 'Painting Contractor',
    keywords: ['wall painting', 'texture paint', 'exterior coating', 'polishing'],
  },

  // 4.2 Home and Property Services
  {
    id: 'cleaning_sanitisation',
    industryGroupId: 'home_property_services',
    mainCategoryId: 'construction_property_home',
    name: 'Home Cleaning & Sanitisation Service',
    keywords: ['deep cleaning', 'sofa cleaning', 'water tank cleaning', 'housekeeping'],
  },
  {
    id: 'pest_control_service',
    industryGroupId: 'home_property_services',
    mainCategoryId: 'construction_property_home',
    name: 'Pest Control Service',
    keywords: ['termite', 'fumigation', 'mosquito', 'cockroach control'],
  },
  {
    id: 'landscaping_gardening',
    industryGroupId: 'home_property_services',
    mainCategoryId: 'construction_property_home',
    name: 'Gardening & Landscaping Service',
    keywords: ['lawn', 'terrace garden', 'nursery maintenance'],
  },
  {
    id: 'facility_management',
    industryGroupId: 'home_property_services',
    mainCategoryId: 'construction_property_home',
    name: 'Facility & Society Maintenance Service',
    keywords: ['rwa maintenance', 'building upkeep', 'elevator maintenance', 'property care'],
  },

  // 4.3 Real Estate and Property Businesses
  {
    id: 'real_estate_agency',
    industryGroupId: 'real_estate_property',
    mainCategoryId: 'construction_property_home',
    name: 'Real Estate Agency',
    keywords: ['property dealer', 'broker', 'flats', 'commercial property', 'plots'],
  },
  {
    id: 'property_management_leasing',
    industryGroupId: 'real_estate_property',
    mainCategoryId: 'construction_property_home',
    name: 'Property Management & Commercial Leasing',
    keywords: ['rent management', 'coworking space', 'warehouse leasing'],
  },
  {
    id: 'real_estate_developer',
    industryGroupId: 'real_estate_property',
    mainCategoryId: 'construction_property_home',
    name: 'Real Estate Developer & Builder',
    keywords: ['residential projects', 'township', 'apartments', 'commercial complex'],
  },
  {
    id: 'coworking_business_centre',
    industryGroupId: 'real_estate_property',
    mainCategoryId: 'construction_property_home',
    name: 'Co-Working Space & Business Centre',
    keywords: ['shared office', 'virtual office', 'meeting rooms', 'desk rental'],
  },

  // =========================================================================
  // 5. REPAIR & TECHNICAL SERVICES
  // =========================================================================
  // 5.1 Repair and Maintenance Businesses
  {
    id: 'mobile_repair_shop',
    industryGroupId: 'repair_maintenance',
    mainCategoryId: 'repair_technical',
    name: 'Mobile Repair Shop',
    keywords: ['phone screen', 'battery replacement', 'chip level', 'smartphone repair'],
  },
  {
    id: 'computer_repair_centre',
    industryGroupId: 'repair_maintenance',
    mainCategoryId: 'repair_technical',
    name: 'Computer Repair Centre',
    keywords: ['laptop repair', 'pc service', 'printer repair', 'data recovery', 'amc'],
  },
  {
    id: 'automobile_garage',
    industryGroupId: 'repair_maintenance',
    mainCategoryId: 'repair_technical',
    name: 'Automobile Garage',
    keywords: ['car service', 'bike workshop', 'denting painting', 'wheel alignment', 'car wash'],
  },
  {
    id: 'ac_repair_service',
    industryGroupId: 'repair_maintenance',
    mainCategoryId: 'repair_technical',
    name: 'AC Repair Service',
    keywords: ['hvac', 'air conditioner', 'gas refill', 'refrigeration', 'chiller'],
  },
  {
    id: 'appliance_repair_service',
    industryGroupId: 'repair_maintenance',
    mainCategoryId: 'repair_technical',
    name: 'Appliance Repair Service',
    keywords: ['washing machine', 'fridge', 'microwave', 'ro purifier', 'geyser', 'tv repair'],
  },
  {
    id: 'electrician',
    industryGroupId: 'repair_maintenance',
    mainCategoryId: 'repair_technical',
    name: 'Electrician',
    keywords: ['independent electrician', 'freelance electrician', 'wiring repair', 'inverter', 'mcb'],
  },
  {
    id: 'mechanic',
    industryGroupId: 'repair_maintenance',
    mainCategoryId: 'repair_technical',
    name: 'Mechanic',
    keywords: ['two wheeler mechanic', 'diesel mechanic', 'engine repair', 'independent mechanic'],
  },
  {
    id: 'plumber',
    industryGroupId: 'repair_maintenance',
    mainCategoryId: 'repair_technical',
    name: 'Plumber',
    keywords: ['independent plumber', 'leakage repair', 'tap fitting', 'motor repair'],
  },
  {
    id: 'carpenter',
    industryGroupId: 'repair_maintenance',
    mainCategoryId: 'repair_technical',
    name: 'Carpenter',
    keywords: ['independent carpenter', 'wood repair', 'door lock', 'furniture assembly'],
  },
  {
    id: 'cctv_solar_technician',
    industryGroupId: 'repair_maintenance',
    mainCategoryId: 'repair_technical',
    name: 'CCTV, Security & Solar Technician',
    keywords: ['camera installation', 'biometric', 'solar inverter', 'networking'],
  },

  // =========================================================================
  // 6. PROFESSIONAL & BUSINESS SERVICES
  // =========================================================================
  // 6.1 Professional Services and Consultants
  {
    id: 'accountant',
    industryGroupId: 'professional_consultants',
    mainCategoryId: 'professional_business',
    name: 'Accountant',
    keywords: ['freelance accountant', 'bookkeeping', 'tally', 'accounts', 'payroll'],
  },
  {
    id: 'chartered_accountant',
    industryGroupId: 'professional_consultants',
    mainCategoryId: 'professional_business',
    name: 'Chartered Accountant (CA)',
    keywords: ['ca firm', 'audit', 'itr', 'balance sheet', 'roc filing'],
  },
  {
    id: 'lawyer',
    industryGroupId: 'professional_consultants',
    mainCategoryId: 'professional_business',
    name: 'Lawyer & Legal Consultancy',
    keywords: ['advocate', 'legal advisor', 'notary', 'trademark', 'contract drafting'],
  },
  {
    id: 'tax_consultant',
    industryGroupId: 'professional_consultants',
    mainCategoryId: 'professional_business',
    name: 'Tax Consultant',
    keywords: ['income tax', 'tds', 'tax filing', 'tax practitioner'],
  },
  {
    id: 'gst_consultant',
    industryGroupId: 'professional_consultants',
    mainCategoryId: 'professional_business',
    name: 'GST Consultant',
    keywords: ['gstr-1', 'gstr-3b', 'gst registration', 'e-way bill', 'compliance'],
  },
  {
    id: 'business_consultant',
    industryGroupId: 'professional_consultants',
    mainCategoryId: 'professional_business',
    name: 'Business Consultant',
    keywords: ['freelance consultant', 'management consultant', 'strategy', 'startup advisor'],
  },
  {
    id: 'recruitment_agency',
    industryGroupId: 'professional_consultants',
    mainCategoryId: 'professional_business',
    name: 'Recruitment Agency',
    keywords: ['hr consultancy', 'placement', 'talent hiring', 'executive search'],
  },

  // 6.2 Financial, Insurance and Administrative Services
  {
    id: 'financial_consultant',
    industryGroupId: 'financial_insurance_admin',
    mainCategoryId: 'professional_business',
    name: 'Financial Consultant',
    keywords: ['wealth advisor', 'mutual funds', 'investment', 'financial planner'],
  },
  {
    id: 'insurance_agency',
    industryGroupId: 'financial_insurance_admin',
    mainCategoryId: 'professional_business',
    name: 'Insurance Agency & Advisor',
    keywords: ['life insurance', 'health insurance', 'motor insurance', 'lic', 'policy'],
  },
  {
    id: 'loan_dsa_service',
    industryGroupId: 'financial_insurance_admin',
    mainCategoryId: 'professional_business',
    name: 'Loan, DSA & Credit Services',
    keywords: ['home loan', 'business loan', 'microfinance', 'emi facilitator'],
  },
  {
    id: 'documentation_csc_centre',
    industryGroupId: 'financial_insurance_admin',
    mainCategoryId: 'professional_business',
    name: 'Documentation, E-Governance & Admin Centre',
    keywords: ['csc', 'xerox', 'pan card', 'passport seva', 'typing', 'virtual assistant'],
  },

  // 6.3 Security and Manpower Services
  {
    id: 'security_guard_agency',
    industryGroupId: 'security_manpower',
    mainCategoryId: 'professional_business',
    name: 'Security Guard & Patrol Agency',
    keywords: ['bouncer', 'watchman', 'night guard', 'surveillance'],
  },
  {
    id: 'manpower_contract_agency',
    industryGroupId: 'security_manpower',
    mainCategoryId: 'professional_business',
    name: 'Manpower & Contract Staffing Agency',
    keywords: ['labour contractor', 'housekeeping staff', 'factory helpers', 'drivers'],
  },
  {
    id: 'industrial_facility_housekeeping',
    industryGroupId: 'security_manpower',
    mainCategoryId: 'professional_business',
    name: 'Corporate Housekeeping & Janitorial Agency',
    keywords: ['office cleaning crew', 'hospital housekeeping', 'pantry staff'],
  },
  {
    id: 'verification_detective_agency',
    industryGroupId: 'security_manpower',
    mainCategoryId: 'professional_business',
    name: 'Background Verification & Investigation Agency',
    keywords: ['employee verification', 'due diligence', 'private investigator'],
  },

  // =========================================================================
  // 7. TECHNOLOGY, MEDIA & CREATIVE SERVICES
  // =========================================================================
  // 7.1 IT, Software and Technology Businesses
  {
    id: 'software_developer',
    industryGroupId: 'it_software_tech',
    mainCategoryId: 'technology_media_creative',
    name: 'Software Developer',
    keywords: ['freelance developer', 'custom software', 'erp', 'crm', 'full stack'],
  },
  {
    id: 'it_company',
    industryGroupId: 'it_software_tech',
    mainCategoryId: 'technology_media_creative',
    name: 'IT Company',
    keywords: ['it services', 'managed it', 'cloud', 'tech agency', 'system integrator'],
  },
  {
    id: 'web_developer',
    industryGroupId: 'it_software_tech',
    mainCategoryId: 'technology_media_creative',
    name: 'Web Developer',
    keywords: ['website design', 'frontend', 'ecommerce setup', 'freelance web developer'],
  },
  {
    id: 'app_developer',
    industryGroupId: 'it_software_tech',
    mainCategoryId: 'technology_media_creative',
    name: 'App Developer',
    keywords: ['android', 'ios', 'flutter', 'react native', 'mobile apps'],
  },
  {
    id: 'digital_marketing_agency',
    industryGroupId: 'it_software_tech',
    mainCategoryId: 'technology_media_creative',
    name: 'Digital Marketing & SEO Specialist',
    keywords: ['performance marketing', 'google ads', 'meta ads', 'social media', 'seo'],
  },

  // 7.2 Printing, Advertising and Media Businesses
  {
    id: 'graphic_designer',
    industryGroupId: 'printing_advertising_media',
    mainCategoryId: 'technology_media_creative',
    name: 'Graphic Designer',
    keywords: ['freelance graphic designer', 'logo design', 'ui ux', 'branding', 'packaging design'],
  },
  {
    id: 'photographer',
    industryGroupId: 'printing_advertising_media',
    mainCategoryId: 'technology_media_creative',
    name: 'Photographer',
    keywords: ['independent photographer', 'wedding photography', 'product shoot', 'photo studio'],
  },
  {
    id: 'video_editor',
    industryGroupId: 'printing_advertising_media',
    mainCategoryId: 'technology_media_creative',
    name: 'Video Editor & Production',
    keywords: ['freelance video editor', 'reels', 'cinematography', 'youtube editing', 'motion graphics'],
  },
  {
    id: 'printing_press',
    industryGroupId: 'printing_advertising_media',
    mainCategoryId: 'technology_media_creative',
    name: 'Printing Press',
    keywords: ['offset printing', 'flex banner', 'visiting card', 'wedding cards', 'dtp'],
  },
  {
    id: 'advertising_agency',
    industryGroupId: 'printing_advertising_media',
    mainCategoryId: 'technology_media_creative',
    name: 'Advertising Agency',
    keywords: ['hoarding', 'outdoor ads', 'creative agency', 'signage', 'pr'],
  },

  // 7.3 Events and Entertainment Businesses
  {
    id: 'event_management',
    industryGroupId: 'events_entertainment',
    mainCategoryId: 'technology_media_creative',
    name: 'Event Management & Wedding Planner',
    keywords: ['corporate events', 'birthday party', 'mandap', 'decor', 'wedding planner'],
  },
  {
    id: 'sound_lighting_dj',
    industryGroupId: 'events_entertainment',
    mainCategoryId: 'technology_media_creative',
    name: 'DJ, Sound, Lighting & Entertainment',
    keywords: ['live band', 'stage setup', 'led wall', 'gaming zone', 'artist'],
  },
  {
    id: 'stage_tent_decor',
    industryGroupId: 'events_entertainment',
    mainCategoryId: 'technology_media_creative',
    name: 'Stage, Tent & Floral Decor Service',
    keywords: ['shamiyana', 'pandals', 'floral decor', 'exhibition stall'],
  },
  {
    id: 'gaming_arcade_amusement',
    industryGroupId: 'events_entertainment',
    mainCategoryId: 'technology_media_creative',
    name: 'Gaming Zone, Turf & Amusement Centre',
    keywords: ['sports turf', 'bowling', 'vr gaming', 'indoor play area'],
  },

  // =========================================================================
  // 8. TRANSPORT, LOGISTICS & RENTALS
  // =========================================================================
  // 8.1 Transport and Logistics Businesses
  {
    id: 'transport_company',
    industryGroupId: 'transport_logistics',
    mainCategoryId: 'transport_logistics_rentals',
    name: 'Transport Company',
    keywords: ['goods transport', 'cargo', 'freight', 'bilty', 'fleet'],
  },
  {
    id: 'truck_operator',
    industryGroupId: 'transport_logistics',
    mainCategoryId: 'transport_logistics_rentals',
    name: 'Truck Operator',
    keywords: ['tempo', 'pickup van', 'lorry', 'commercial vehicle', 'trailer'],
  },
  {
    id: 'courier_service',
    industryGroupId: 'transport_logistics',
    mainCategoryId: 'transport_logistics_rentals',
    name: 'Courier Service',
    keywords: ['parcel', 'hyperlocal delivery', 'dtdc', 'last mile', 'express'],
  },
  {
    id: 'logistics_company',
    industryGroupId: 'transport_logistics',
    mainCategoryId: 'transport_logistics_rentals',
    name: 'Logistics Company',
    keywords: ['3pl', 'warehousing', 'supply chain', 'cold chain', 'dispatch'],
  },
  {
    id: 'packers_and_movers',
    industryGroupId: 'transport_logistics',
    mainCategoryId: 'transport_logistics_rentals',
    name: 'Packers and Movers',
    keywords: ['home shifting', 'relocation', 'office moving', 'car carrier'],
  },
  {
    id: 'taxi_operator',
    industryGroupId: 'transport_logistics',
    mainCategoryId: 'transport_logistics_rentals',
    name: 'Taxi Operator',
    keywords: ['cab service', 'tours travels car', 'fleet cab', 'chauffeur'],
  },

  // 8.2 Rental and Leasing Businesses
  {
    id: 'machinery_rental',
    industryGroupId: 'rental_leasing',
    mainCategoryId: 'transport_logistics_rentals',
    name: 'Machinery Rental',
    keywords: ['jcb', 'crane', 'concrete mixer', 'scaffolding', 'generator', 'earthmoving'],
  },
  {
    id: 'equipment_rental',
    industryGroupId: 'rental_leasing',
    mainCategoryId: 'transport_logistics_rentals',
    name: 'Equipment Rental',
    keywords: ['camera rental', 'event furniture', 'tent house', 'sound gear', 'medical equipment', 'power tools'],
  },
  {
    id: 'vehicle_rental',
    industryGroupId: 'rental_leasing',
    mainCategoryId: 'transport_logistics_rentals',
    name: 'Vehicle & Bike Rental',
    keywords: ['self drive car', 'two wheeler rent', 'scooter rental', 'ev fleet'],
  },
  {
    id: 'costume_jewellery_rental',
    industryGroupId: 'rental_leasing',
    mainCategoryId: 'transport_logistics_rentals',
    name: 'Bridal Wear & Costume Rental',
    keywords: ['sherwani rent', 'lehenga rental', 'bridal jewellery rental'],
  },

  // =========================================================================
  // 9. HEALTH, BEAUTY & EDUCATION
  // =========================================================================
  // 9.1 Healthcare and Medical Businesses
  {
    id: 'clinic',
    industryGroupId: 'healthcare_medical',
    mainCategoryId: 'health_beauty_education',
    name: 'Clinic',
    keywords: ['doctor', 'physician', 'opd', 'polyclinic', 'ayurveda', 'homeopathy'],
  },
  {
    id: 'hospital',
    industryGroupId: 'healthcare_medical',
    mainCategoryId: 'health_beauty_education',
    name: 'Hospital',
    keywords: ['nursing home', 'maternity', 'specialty hospital', 'daycare surgical'],
  },
  {
    id: 'diagnostic_laboratory',
    industryGroupId: 'healthcare_medical',
    mainCategoryId: 'health_beauty_education',
    name: 'Diagnostic Laboratory',
    keywords: ['pathology lab', 'blood test', 'x-ray', 'ultrasound', 'scan centre'],
  },
  {
    id: 'dental_clinic',
    industryGroupId: 'healthcare_medical',
    mainCategoryId: 'health_beauty_education',
    name: 'Dental Clinic',
    keywords: ['dentist', 'orthodontist', 'root canal', 'oral care'],
  },
  {
    id: 'medical_pharmacy',
    industryGroupId: 'healthcare_medical',
    mainCategoryId: 'health_beauty_education',
    name: 'Pharmacy & Dispensary',
    keywords: ['chemist', 'medical store', 'ayush pharmacy', 'surgical supply'],
  },
  {
    id: 'physiotherapy_centre',
    industryGroupId: 'healthcare_medical',
    mainCategoryId: 'health_beauty_education',
    name: 'Physiotherapy & Rehab Centre',
    keywords: ['chiropractor', 'rehabilitation', 'sports therapy'],
  },

  // 9.2 Beauty, Wellness and Personal Care
  {
    id: 'salon',
    industryGroupId: 'beauty_wellness',
    mainCategoryId: 'health_beauty_education',
    name: 'Salon',
    keywords: ['hair salon', 'barber', 'beauty parlour', 'unisex salon', 'makeup artist'],
  },
  {
    id: 'spa',
    industryGroupId: 'beauty_wellness',
    mainCategoryId: 'health_beauty_education',
    name: 'Spa',
    keywords: ['wellness spa', 'massage', 'ayurvedic spa', 'skin clinic'],
  },
  {
    id: 'gym',
    industryGroupId: 'beauty_wellness',
    mainCategoryId: 'health_beauty_education',
    name: 'Gym & Fitness Centre',
    keywords: ['fitness club', 'crossfit', 'personal trainer', 'yoga studio', 'pilates'],
  },
  {
    id: 'makeup_bridal_studio',
    industryGroupId: 'beauty_wellness',
    mainCategoryId: 'health_beauty_education',
    name: 'Makeup Artist & Bridal Studio',
    keywords: ['freelance makeup artist', 'bridal makeup', 'nail art', 'mehendi'],
  },
  {
    id: 'yoga_meditation_studio',
    industryGroupId: 'beauty_wellness',
    mainCategoryId: 'health_beauty_education',
    name: 'Yoga, Pilates & Wellness Studio',
    keywords: ['zumba', 'meditation', 'aerobics', 'dietician', 'nutritionist'],
  },

  // 9.3 Education and Training Businesses
  {
    id: 'coaching_institute',
    industryGroupId: 'education_training',
    mainCategoryId: 'health_beauty_education',
    name: 'Coaching Institute',
    keywords: ['jee', 'neet', 'upsc', 'competitive exam', 'classes'],
  },
  {
    id: 'tuition_centre',
    industryGroupId: 'education_training',
    mainCategoryId: 'health_beauty_education',
    name: 'Tuition Centre / Independent Tutor',
    keywords: ['private tutor', 'independent tutor', 'freelance teacher', 'home tuition', 'school coaching'],
  },
  {
    id: 'training_institute',
    industryGroupId: 'education_training',
    mainCategoryId: 'health_beauty_education',
    name: 'Training Institute',
    keywords: ['computer institute', 'spoken english', 'vocational', 'driving school', 'music academy', 'preschool'],
  },
  {
    id: 'preschool_daycare',
    industryGroupId: 'education_training',
    mainCategoryId: 'health_beauty_education',
    name: 'Pre-School, Playgroup & Daycare',
    keywords: ['nursery', 'kindergarten', 'creche', 'montessori'],
  },
  {
    id: 'music_dance_art_academy',
    industryGroupId: 'education_training',
    mainCategoryId: 'health_beauty_education',
    name: 'Music, Dance & Fine Arts Academy',
    keywords: ['guitar classes', 'classical dance', 'drawing classes', 'hobby school'],
  },

  // =========================================================================
  // 10. AGRICULTURE & ANIMAL SERVICES
  // =========================================================================
  // 10.1 Agriculture and Allied Businesses
  {
    id: 'agricultural_farm',
    industryGroupId: 'agriculture_allied',
    mainCategoryId: 'agriculture_animal',
    name: 'Farm & Agro Producer',
    keywords: ['farming', 'organic farm', 'horticulture', 'polyhouse', 'produce'],
  },
  {
    id: 'dairy_business',
    industryGroupId: 'agriculture_allied',
    mainCategoryId: 'agriculture_animal',
    name: 'Dairy Business',
    keywords: ['milk parlour', 'milk collection', 'paneer', 'ghee', 'cattle dairy'],
  },
  {
    id: 'poultry_farm',
    industryGroupId: 'agriculture_allied',
    mainCategoryId: 'agriculture_animal',
    name: 'Poultry Farm',
    keywords: ['eggs', 'broiler', 'hatchery', 'layer farm'],
  },
  {
    id: 'seed_supplier',
    industryGroupId: 'agriculture_allied',
    mainCategoryId: 'agriculture_animal',
    name: 'Seed Supplier',
    keywords: ['krishi kendra', 'seeds', 'saplings', 'plant nursery'],
  },
  {
    id: 'fertilizer_supplier',
    industryGroupId: 'agriculture_allied',
    mainCategoryId: 'agriculture_animal',
    name: 'Fertilizer & Pesticide Supplier',
    keywords: ['agrochemicals', 'krishi seva kendra', 'manure', 'crop protection'],
  },
  {
    id: 'agricultural_equipment_supplier',
    industryGroupId: 'agriculture_allied',
    mainCategoryId: 'agriculture_animal',
    name: 'Agricultural Equipment Supplier',
    keywords: ['tractor parts', 'drip irrigation', 'sprayer', 'rotavator', 'farm tools'],
  },

  // 10.2 Pet and Animal-Related Businesses
  {
    id: 'veterinary_clinic',
    industryGroupId: 'pet_animal_services',
    mainCategoryId: 'agriculture_animal',
    name: 'Veterinary Clinic',
    keywords: ['vet doctor', 'animal hospital', 'pet vaccination', 'livestock vet'],
  },
  {
    id: 'pet_shop',
    industryGroupId: 'pet_animal_services',
    mainCategoryId: 'agriculture_animal',
    name: 'Pet Shop',
    keywords: ['pet food', 'dog food', 'aquarium', 'pet accessories', 'animal feed'],
  },
  {
    id: 'pet_grooming',
    industryGroupId: 'pet_animal_services',
    mainCategoryId: 'agriculture_animal',
    name: 'Pet Grooming & Boarding',
    keywords: ['dog grooming', 'pet spa', 'pet daycare', 'pet trainer'],
  },
  {
    id: 'livestock_cattle_feed',
    industryGroupId: 'pet_animal_services',
    mainCategoryId: 'agriculture_animal',
    name: 'Cattle Feed, Breeding & Animal Nutrition',
    keywords: ['animal nutrition', 'fodder', 'livestock supplements', 'fishery feed'],
  },
];

// Fast O(1) lookup indexes
export const MAIN_CATEGORY_BY_ID = new Map<string, MainBusinessCategory>(
  MAIN_BUSINESS_CATEGORIES.map((c) => [c.id, c])
);

export const INDUSTRY_GROUP_BY_ID = new Map<string, IndustryGroup>(
  INDUSTRY_GROUPS.map((g) => [g.id, g])
);

export const BUSINESS_TYPE_BY_ID = new Map<string, BusinessTypeOption>(
  BUSINESS_TYPES.map((t) => [t.id, t])
);

export const WORKING_MODEL_BY_ID = new Map<WorkingModelId, WorkingModelOption>(
  WORKING_MODELS.map((w) => [w.id, w])
);

export function getIndustryGroupsForMainCategory(mainCategoryId: string): IndustryGroup[] {
  return INDUSTRY_GROUPS.filter((g) => g.mainCategoryId === mainCategoryId);
}

export function getBusinessTypesForIndustryGroup(industryGroupId: string): BusinessTypeOption[] {
  return BUSINESS_TYPES.filter((t) => t.industryGroupId === industryGroupId);
}

/**
 * Legacy string -> structured BusinessCategorySelection mapper.
 * Guarantees 100% backward compatibility for existing stores, onboarding records,
 * and admin applications that stored flat strings like "Grocery & Supermarket".
 */
export const LEGACY_CATEGORY_MAP: Record<
  string,
  Pick<BusinessCategorySelection, 'mainCategoryId' | 'industryGroupId' | 'businessTypeId'>
> = {
  'grocery & supermarket': {
    mainCategoryId: 'retail_trading',
    industryGroupId: 'retail_shops',
    businessTypeId: 'grocery_store',
  },
  'supermarkets & grocery': {
    mainCategoryId: 'retail_trading',
    industryGroupId: 'retail_shops',
    businessTypeId: 'supermarket',
  },
  'electronics & mobile': {
    mainCategoryId: 'retail_trading',
    industryGroupId: 'retail_shops',
    businessTypeId: 'electronics_shop',
  },
  'clothing & apparel': {
    mainCategoryId: 'retail_trading',
    industryGroupId: 'retail_shops',
    businessTypeId: 'clothing_shop',
  },
  'retail & fashion': {
    mainCategoryId: 'retail_trading',
    industryGroupId: 'retail_shops',
    businessTypeId: 'clothing_shop',
  },
  'hardware & electrical': {
    mainCategoryId: 'retail_trading',
    industryGroupId: 'retail_shops',
    businessTypeId: 'hardware_shop',
  },
  'hardware & electricals': {
    mainCategoryId: 'retail_trading',
    industryGroupId: 'retail_shops',
    businessTypeId: 'hardware_shop',
  },
  'general retail & mart': {
    mainCategoryId: 'retail_trading',
    industryGroupId: 'retail_shops',
    businessTypeId: 'general_retail_mart',
  },
  'wholesaler & distributor': {
    mainCategoryId: 'retail_trading',
    industryGroupId: 'wholesale_distribution',
    businessTypeId: 'fmcg_distributor',
  },
  'wholesale & b2b supply': {
    mainCategoryId: 'retail_trading',
    industryGroupId: 'wholesale_distribution',
    businessTypeId: 'fmcg_distributor',
  },
  'pharmacies & wellness': {
    mainCategoryId: 'retail_trading',
    industryGroupId: 'retail_shops',
    businessTypeId: 'pharmacy_shop',
  },
  retail: {
    mainCategoryId: 'retail_trading',
    industryGroupId: 'retail_shops',
    businessTypeId: 'general_retail_mart',
  },
  wholesaler: {
    mainCategoryId: 'retail_trading',
    industryGroupId: 'wholesale_distribution',
    businessTypeId: 'fmcg_distributor',
  },
  wholesaler_retailer: {
    mainCategoryId: 'retail_trading',
    industryGroupId: 'wholesale_distribution',
    businessTypeId: 'fmcg_distributor',
  },
};

export function mapLegacyCategoryToSelection(
  legacyLabel?: string | null,
  legacyBusinessNeed?: string | null
): BusinessCategorySelection | null {
  const candidates = [legacyLabel, legacyBusinessNeed].filter(
    (v): v is string => typeof v === 'string' && v.trim().length > 0
  );

  for (const raw of candidates) {
    const normalized = raw.trim().toLowerCase();
    const direct = LEGACY_CATEGORY_MAP[normalized];
    if (direct) {
      return {
        ...direct,
        legacyCategoryLabel: raw.trim(),
      };
    }

    // Match by exact business type name or alias
    const byType = BUSINESS_TYPES.find(
      (t) =>
        t.name.toLowerCase() === normalized ||
        t.id.toLowerCase() === normalized ||
        t.legacyAliases?.some((a) => a.toLowerCase() === normalized)
    );
    if (byType) {
      return {
        mainCategoryId: byType.mainCategoryId,
        industryGroupId: byType.industryGroupId,
        businessTypeId: byType.id,
        legacyCategoryLabel: raw.trim(),
      };
    }

    // Match by industry group name or alias
    const byGroup = INDUSTRY_GROUPS.find(
      (g) =>
        g.name.toLowerCase() === normalized ||
        g.id.toLowerCase() === normalized ||
        g.legacyAliases?.some((a) => a.toLowerCase() === normalized)
    );
    if (byGroup) {
      const firstType = getBusinessTypesForIndustryGroup(byGroup.id)[0];
      return {
        mainCategoryId: byGroup.mainCategoryId,
        industryGroupId: byGroup.id,
        businessTypeId: firstType ? firstType.id : CUSTOM_BUSINESS_TYPE_ID,
        ...(firstType ? {} : { customBusinessTypeName: raw.trim() }),
        legacyCategoryLabel: raw.trim(),
      };
    }
  }

  return null;
}

export interface ResolvedBusinessCategorySummary {
  mainCategory: MainBusinessCategory | null;
  industryGroup: IndustryGroup | null;
  businessType: BusinessTypeOption | null;
  workingModel: WorkingModelOption | null;
  isCustom: boolean;
  displayName: string;
  breadcrumb: string;
  selection: BusinessCategorySelection | null;
}

export interface CategoryRecordLike {
  mainCategoryId?: string | null;
  industryGroupId?: string | null;
  businessTypeId?: string | null;
  customBusinessTypeName?: string | null;
  workingModel?: WorkingModelId | string | null;
  businessType?: string | null;
  shopType?: string | null;
  businessNeed?: string | null;
  businessCategory?: Partial<BusinessCategorySelection> | null;
}

export function resolveBusinessCategorySummary(
  input?: CategoryRecordLike | null
): ResolvedBusinessCategorySummary {
  if (!input) {
    return {
      mainCategory: null,
      industryGroup: null,
      businessType: null,
      workingModel: null,
      isCustom: false,
      displayName: '',
      breadcrumb: '',
      selection: null,
    };
  }

  const nested = input.businessCategory;
  let mainCategoryId = nested?.mainCategoryId || input.mainCategoryId || '';
  let industryGroupId = nested?.industryGroupId || input.industryGroupId || '';
  let businessTypeId = nested?.businessTypeId || input.businessTypeId || '';
  let customBusinessTypeName =
    nested?.customBusinessTypeName || input.customBusinessTypeName || '';
  const workingModelId = (nested?.workingModel || input.workingModel || '') as WorkingModelId | '';
  const legacyLabel =
    nested?.legacyCategoryLabel || input.businessType || input.shopType || '';

  // Fall back to deterministic legacy mapping when structured IDs are absent
  if (!mainCategoryId || !industryGroupId) {
    const mapped = mapLegacyCategoryToSelection(legacyLabel, input.businessNeed);
    if (mapped) {
      mainCategoryId = mainCategoryId || mapped.mainCategoryId;
      industryGroupId = industryGroupId || mapped.industryGroupId;
      businessTypeId = businessTypeId || mapped.businessTypeId;
      if (!customBusinessTypeName && mapped.customBusinessTypeName) {
        customBusinessTypeName = mapped.customBusinessTypeName;
      }
    }
  }

  // Self-heal missing mainCategoryId/industryGroupId when businessTypeId is known
  const bt = businessTypeId && businessTypeId !== CUSTOM_BUSINESS_TYPE_ID
    ? BUSINESS_TYPE_BY_ID.get(businessTypeId) || null
    : null;
  if (bt) {
    if (!industryGroupId) industryGroupId = bt.industryGroupId;
    if (!mainCategoryId) mainCategoryId = bt.mainCategoryId;
  }

  const ig = industryGroupId ? INDUSTRY_GROUP_BY_ID.get(industryGroupId) || null : null;
  if (ig && !mainCategoryId) {
    mainCategoryId = ig.mainCategoryId;
  }

  const mc = mainCategoryId ? MAIN_CATEGORY_BY_ID.get(mainCategoryId) || null : null;
  const wm = workingModelId ? WORKING_MODEL_BY_ID.get(workingModelId as WorkingModelId) || null : null;

  const isCustom =
    businessTypeId === CUSTOM_BUSINESS_TYPE_ID ||
    Boolean(customBusinessTypeName && !bt);

  const displayName = isCustom
    ? customBusinessTypeName.trim() || legacyLabel.trim() || 'Other Business Type'
    : bt?.name || legacyLabel.trim() || ig?.name || mc?.name || '';

  const breadcrumbParts = [mc?.name, ig?.name, displayName].filter(Boolean);
  const breadcrumb = breadcrumbParts.join(' › ');

  const selection: BusinessCategorySelection | null =
    mc && ig && (bt || isCustom)
      ? {
          mainCategoryId: mc.id,
          industryGroupId: ig.id,
          businessTypeId: bt ? bt.id : CUSTOM_BUSINESS_TYPE_ID,
          ...(isCustom && customBusinessTypeName.trim()
            ? { customBusinessTypeName: customBusinessTypeName.trim() }
            : {}),
          ...(wm ? { workingModel: wm.id } : {}),
          ...(legacyLabel.trim() ? { legacyCategoryLabel: legacyLabel.trim() } : {}),
        }
      : null;

  return {
    mainCategory: mc,
    industryGroup: ig,
    businessType: bt,
    workingModel: wm,
    isCustom,
    displayName,
    breadcrumb,
    selection,
  };
}

export interface CategorySearchResult {
  kind: 'business_type' | 'industry_group' | 'main_category';
  score: number;
  mainCategory: MainBusinessCategory;
  industryGroup?: IndustryGroup;
  businessType?: BusinessTypeOption;
}

export function searchBusinessCategories(rawQuery: string, limit = 24): CategorySearchResult[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];
  const tokens = q.split(/\s+/).filter(Boolean);
  const results: CategorySearchResult[] = [];

  for (const bt of BUSINESS_TYPES) {
    const mc = MAIN_CATEGORY_BY_ID.get(bt.mainCategoryId);
    const ig = INDUSTRY_GROUP_BY_ID.get(bt.industryGroupId);
    if (!mc || !ig) continue;

    const nameLower = bt.name.toLowerCase();
    const haystack = [
      nameLower,
      ig.name.toLowerCase(),
      mc.name.toLowerCase(),
      ...bt.keywords.map((k) => k.toLowerCase()),
      ...(bt.legacyAliases || []).map((a) => a.toLowerCase()),
    ].join(' ');

    if (!tokens.every((tok) => haystack.includes(tok))) continue;

    let score = 1;
    if (nameLower === q) score = 100;
    else if (nameLower.startsWith(q)) score = 80;
    else if (nameLower.includes(q)) score = 60;
    else if (bt.keywords.some((k) => k.toLowerCase().includes(q))) score = 45;
    else score = 25;

    results.push({
      kind: 'business_type',
      score,
      mainCategory: mc,
      industryGroup: ig,
      businessType: bt,
    });
  }

  for (const ig of INDUSTRY_GROUPS) {
    const mc = MAIN_CATEGORY_BY_ID.get(ig.mainCategoryId);
    if (!mc) continue;
    const nameLower = ig.name.toLowerCase();
    const haystack = `${nameLower} ${ig.description.toLowerCase()} ${mc.name.toLowerCase()}`;
    if (!tokens.every((tok) => haystack.includes(tok))) continue;

    results.push({
      kind: 'industry_group',
      score: nameLower.includes(q) ? 50 : 20,
      mainCategory: mc,
      industryGroup: ig,
    });
  }

  for (const mc of MAIN_BUSINESS_CATEGORIES) {
    const nameLower = mc.name.toLowerCase();
    const haystack = `${nameLower} ${mc.shortDescription.toLowerCase()}`;
    if (!tokens.every((tok) => haystack.includes(tok))) continue;

    results.push({
      kind: 'main_category',
      score: nameLower.includes(q) ? 40 : 15,
      mainCategory: mc,
    });
  }

  results.sort((a, b) => b.score - a.score);
  return results.slice(0, limit);
}

/**
 * Helper to derive a legacy `businessNeed` string when backward-compatible fields are synced.
 */
export function deriveLegacyBusinessNeed(
  selection?: Partial<BusinessCategorySelection> | null
): 'retail' | 'wholesaler' | 'wholesaler_retailer' {
  if (!selection?.mainCategoryId) return 'retail';
  if (selection.industryGroupId === 'wholesale_distribution') return 'wholesaler';
  const mc = MAIN_CATEGORY_BY_ID.get(selection.mainCategoryId);
  if (mc?.defaultBusinessNeed === 'wholesaler') return 'wholesaler';
  if (mc?.defaultBusinessNeed === 'wholesaler_retailer') return 'wholesaler_retailer';
  return 'retail';
}
