import { useState, type ReactNode } from 'react';

import { allRewards, rewardScopeKey, type RewardScope, type WireCourse } from './wireframe-data';

export function categoriesFor(courses: WireCourse[], courseId: string) {
  return [...new Set(courses.filter(course => !courseId || course.id === courseId).flatMap(course => course.categories ?? []))]
    .sort((left, right) => left.localeCompare(right, 'fr'));
}

export function scopeLabel(courses: WireCourse[], scope: RewardScope) {
  const course = courses.find(item => item.id === scope.courseId);
  const wave = course?.waves.find(item => item.id === scope.waveId);
  return [course?.name ?? 'Tout l’événement', wave?.name, scope.category].filter(Boolean).join(' · ');
}

function covers(parent: RewardScope, target: RewardScope) {
  return (!parent.courseId || parent.courseId === target.courseId) &&
    (!parent.waveId || parent.waveId === target.waveId) &&
    (!parent.category || parent.category === target.category);
}

function Branch({ label, initialOpen = false, children }: { label: string; initialOpen?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(initialOpen);
  return <details open={open} onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>{label}</summary>
    {open && <ul>{children}</ul>}
  </details>;
}

export function RewardScopeTree({ courses, selected, change }: {
  courses: WireCourse[]; selected: RewardScope[]; change: (scopes: RewardScope[]) => void;
}) {
  const globalCategories = categoriesFor(courses, '');
  const keys = new Set(selected.map(rewardScopeKey));
  const hasSelectedCourse = selected.some(scope => scope.courseId);

  function checkbox(label: string, target: RewardScope, context = '') {
    const key = rewardScopeKey(target);
    return <label className="wire-reward-target" key={key}>
      <input type="checkbox" checked={keys.has(key)} aria-label={context ? `${label} · ${context}` : undefined} onChange={event => {
        if (event.target.checked) change([...selected.filter(scope => !covers(scope, target) && !covers(target, scope)), target]);
        else change(selected.filter(scope => rewardScopeKey(scope) !== key));
      }} />
      {label}
    </label>;
  }

  return <ul className="wire-reward-tree" aria-label="Périmètres de la récompense">
    <li>{checkbox('Tout l’événement', allRewards)}</li>
    {globalCategories.length > 0 && <li><Branch label="Catégories dans toutes les courses"
      initialOpen={selected.some(scope => !scope.courseId && !!scope.category)}>
      {globalCategories.map(category => <li key={category}>
        {checkbox(category, { ...allRewards, category }, 'Toutes les courses')}
      </li>)}
    </Branch></li>}
    {courses.map((course, index) => {
      const courseScope = { ...allRewards, courseId: course.id };
      return <li key={course.id}><Branch label={course.name}
        initialOpen={selected.some(scope => scope.courseId === course.id) || (!hasSelectedCourse && index === 0)}>
        <li>{checkbox('Toute la course', courseScope, course.name)}</li>
        {(course.categories ?? []).map(category => <li key={category}>
          {checkbox(category, { ...courseScope, category }, course.name)}
        </li>)}
        {course.waves.map(wave => {
          const waveScope = { ...courseScope, waveId: wave.id };
          const context = `${course.name} · ${wave.name}`;
          return <li key={wave.id}><Branch label={wave.name}
            initialOpen={selected.some(scope => scope.courseId === course.id && scope.waveId === wave.id)}>
            <li>{checkbox('Tout le SAS', waveScope, context)}</li>
            {(course.categories ?? []).map(category => <li key={category}>
              {checkbox(category, { ...waveScope, category }, context)}
            </li>)}
          </Branch></li>;
        })}
      </Branch></li>;
    })}
  </ul>;
}
