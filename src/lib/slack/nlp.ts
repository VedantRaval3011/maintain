import Category from '@/models/Category';

export async function detectCategory(text: string): Promise<string | null> {
  const lowerText = text.toLowerCase();
  const categories = await Category.find({ active: true });

  for (const cat of categories) {
    if (cat.keywords && cat.keywords.some((k: string) => lowerText.includes(k.toLowerCase()))) {
      return cat._id.toString();
    }
  }
  return null;
}

export function detectPriority(text: string): 'LOW' | 'MEDIUM' | 'HIGH' {
  const lowerText = text.toLowerCase();
  if (lowerText.includes('urgent') || lowerText.includes('critical') || lowerText.includes('asap') || lowerText.includes('🔴')) {
    return 'HIGH';
  }
  if (lowerText.includes('low') || lowerText.includes('minor')) {
    return 'LOW';
  }
  return 'MEDIUM';
}
