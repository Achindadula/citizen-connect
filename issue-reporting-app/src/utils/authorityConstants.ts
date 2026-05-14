export const SRI_LANKA_DISTRICTS = [
  'Ampara', 'Anuradhapura', 'Badulla', 'Batticaloa', 'Colombo',
  'Galle', 'Gampaha', 'Hambantota', 'Jaffna', 'Kalutara',
  'Kandy', 'Kegalle', 'Kilinochchi', 'Kurunegala', 'Mannar',
  'Matale', 'Matara', 'Monaragala', 'Mullaitivu', 'Nuwara Eliya',
  'Polonnaruwa', 'Puttalam', 'Ratnapura', 'Trincomalee', 'Vavuniya',
];

export const AUTHORITY_TYPES = [
  'RDA (Road Development Authority)',
  'CEB (Ceylon Electricity Board)',
  'NWS&DB (National Water Supply & Drainage Board)',
  'Municipal Council',
  'Urban Council',
  'Pradeshiya Sabha',
  'Sri Lanka Police',
  'Other',
];

export const AUTHORITY_CATEGORIES = [
  'Road',
  'Water',
  'Streetlight',
  'Trash',
  'Pests & Insects',
  'Other',
  'All',
];

export const categoryColors: Record<string, string> = {
  Road: 'bg-orange-100 text-orange-700',
  Water: 'bg-blue-100 text-blue-700',
  Streetlight: 'bg-yellow-100 text-yellow-700',
  Trash: 'bg-green-100 text-green-700',
  'Pests & Insects': 'bg-red-100 text-red-700',
  Other: 'bg-gray-100 text-gray-700',
  All: 'bg-purple-100 text-purple-700',
};
