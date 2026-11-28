export function toggleTagSelection(
  list: string[],
  otherList: string[],
  tagId: string
): { nextList: string[]; nextOther: string[] } {
  const exists = list.includes(tagId);
  const nextList = exists ? list.filter((t) => t !== tagId) : [...list, tagId];
  const nextOther = otherList.filter((t) => t !== tagId);
  return { nextList, nextOther };
}

function itemMatchesTag(item: any, tag: string): boolean {
  const needle = tag.toLowerCase().trim();
  if (!needle) return false;

  const haystack: string[] = [];
  if (item.category) haystack.push(String(item.category));
  if (item.categoryTier) haystack.push(String(item.categoryTier));
  if (item.title) haystack.push(String(item.title));
  if (item.name) haystack.push(String(item.name));
  if (item.desc) haystack.push(String(item.desc));
  if (item.content) haystack.push(String(item.content));
  if (item.streamer) haystack.push(String(item.streamer));
  if (Array.isArray(item.tags)) {
    item.tags.forEach((t: any) => haystack.push(String(t)));
  }

  return haystack.some((val) => val.toLowerCase().includes(needle));
}

export function filterByMultiTagsAndQuery<T extends Record<string, any>>(
  items: T[],
  includedTags: string[],
  excludedTags: string[],
  searchQuery?: string
): T[] {
  const query = (searchQuery || '').toLowerCase().trim();

  return items.filter((item) => {
    // Keep injected/promoted ads unless explicitly excluded by query
    const isAd = item.type === 'AD';

    if (query) {
      const textFields = [
        item.title,
        item.name,
        item.desc,
        item.content,
        item.category,
        item.streamer,
        typeof item.user === 'string' ? item.user : item.user?.username,
        item.user?.displayName,
        item.creator,
      ]
        .filter(Boolean)
        .map((v) => String(v).toLowerCase());

      if (!textFields.some((f) => f.includes(query))) {
        return false;
      }
    }

    if (isAd) return true;

    if (excludedTags.length > 0 && excludedTags.some((tag) => itemMatchesTag(item, tag))) {
      return false;
    }

    if (includedTags.length > 0 && !includedTags.some((tag) => itemMatchesTag(item, tag))) {
      return false;
    }

    return true;
  });
}
