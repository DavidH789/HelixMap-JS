/* Port of the supplied EXP-PD-002 label review rules. Tags describe text only. */
(function () {
  'use strict';
  const rules = {
    Ashkenazi: ['ashkenazi'], Jewish_label: ['jew'], Ukrainian_label: ['ukrainian'],
    Ukraine_place_label: ['ukraine'], Polish_label: ['polish'],
    Belarusian_label: ['belarusian', 'belarussian', 'belarussia'],
    Finnish_label: ['finnish'], Swedish_label: ['swedish'], Norwegian_label: ['norwegian'],
    Greek_label: ['greek'], Italian_label: ['italian'], Sicilian_label: ['sicilian'],
    Moroccan_label: ['moroccan'], Libyan_label: ['libyan'], Tunisian_label: ['tunisian'],
    Iranian_label: ['iranian', 'iran'], Iraqi_label: ['iraqi'], Yemenite_label: ['yemenite'],
    Kazakh_label: ['kazakh'], Uzbek_label: ['uzbek'], Punjabi_label: ['punjabi'],
    Bengali_label: ['bengali'], Japanese_label: ['japanese'], Korean_label: ['korean'],
    Russian_label: ['russian'], Czech_label: ['czech'], Slovak_label: ['slovakian', 'slovak'],
    Slovenian_label: ['slovenian'], Sorb_label: ['sorb'], Moldovan_label: ['moldovan'],
    German_label: ['german'], Lithuanian_label: ['lithuanian'], Armenian_label: ['armenian'],
    Turkish_label: ['turkish'], Georgian_label: ['georgian']
  };
  function audit(labels) {
    const frequencies = new Map();
    labels.forEach(label => frequencies.set(label, (frequencies.get(label) || 0) + 1));
    const counts = Object.fromEntries(Object.keys(rules).map(key => [key, 0]));
    const registry = labels.map(label => {
      const components = new Set(label.trim().toLowerCase().split(/_+/));
      const tags = Object.keys(rules).filter(key => rules[key].some(token => components.has(token))).sort();
      const matched = [...new Set(tags.flatMap(key => rules[key].filter(token => components.has(token))))].sort();
      tags.forEach(key => counts[key]++);
      return { population_label: label, provisional_tags: tags, matched_components: matched,
        match_count: tags.length, duplicate_label_flag: frequencies.get(label) > 1,
        overlap_flag: tags.length > 1, ambiguous_flag: tags.length !== 1,
        review_status: tags.length === 1 ? 'provisional_unreviewed' : 'review_required',
        country_metadata: '', subregion_metadata: '', sample_count_metadata: '', source_metadata: '',
        population_type_metadata: '', reviewer: '', review_date: '', review_notes: '' };
    });
    return { summary: { label_count: registry.length, unique_label_count: frequencies.size,
      duplicate_label_count: registry.length - frequencies.size,
      single_candidate_tag_label_count: registry.filter(r => r.match_count === 1).length,
      overlapping_category_match_label_count: registry.filter(r => r.overlap_flag).length,
      unmatched_label_count: registry.filter(r => r.match_count === 0).length,
      ambiguous_or_unmatched_label_count: registry.filter(r => r.ambiguous_flag).length,
      category_counts_are_multi_label: true, category_counts: counts }, registry };
  }
  window.HarmonyG25Audit = { audit };
})();
