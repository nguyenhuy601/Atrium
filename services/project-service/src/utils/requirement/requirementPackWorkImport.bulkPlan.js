/**
 * Pure planner for pack → board bulk import (no DB).
 * Walks rows in input order (same parent resolution as the former per-row create loop),
 * pre-assigns ObjectIds and groups entries by depth so each depth is one insertMany.
 */

const { isFrExecutionLeaf } = require('./requirementFrLevel');
const {
  buildLeafAssigneeMap,
  planningTypeForLevel,
  cardIssueTypeForLevel,
  isCardLevel,
  resolveBlueprintImportLevel,
  resolveBlueprintParentLinks,
} = require('./requirementPackWorkImport.utils');

function defaultNewId() {
  const mongoose = require('../../db');
  return new mongoose.Types.ObjectId();
}

function isObjectIdLike(raw) {
  return /^[a-f0-9]{24}$/i.test(String(raw || '').trim());
}

function sortFrRows(frList = []) {
  return [...frList].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
}

function frDescription(row) {
  const parts = [];
  const desc = String(row?.description || '').trim();
  const ac = String(row?.acceptanceCriteria || '').trim();
  if (desc) parts.push(desc);
  if (ac) parts.push(`Acceptance: ${ac}`);
  return parts.join('\n\n').slice(0, 4000);
}

function toFiniteOrNull(raw) {
  return raw != null && Number.isFinite(Number(raw)) ? Number(raw) : null;
}

function createPlanState({ nextCardPosition = 0, planningSortByType, newId = defaultNewId } = {}) {
  return {
    newId,
    nextCardPosition: Number(nextCardPosition) || 0,
    planningSortByType: { epic: 0, feature: 0, ...(planningSortByType || {}) },
    entries: [],
    idMap: new Map(),
    assigneeIds: new Set(),
    skipped: 0,
    warnings: [],
  };
}

function nextPlanningSortOrder(state, type, explicit) {
  if (explicit !== undefined && explicit !== null && Number.isFinite(Number(explicit))) {
    const n = Number(explicit);
    state.planningSortByType[type] = Math.max(state.planningSortByType[type] || 0, n);
    return n;
  }
  const next = (Number(state.planningSortByType[type]) || 0) + 1000;
  state.planningSortByType[type] = next;
  return next;
}

function depthOf(parentRef) {
  return parentRef ? (Number(parentRef.depth) || 0) + 1 : 0;
}

function pushPlanning(state, { key, parentRef, planningType, parentPlanningMeta, fields }) {
  const id = state.newId();
  const entry = {
    key,
    kind: 'planning',
    id,
    depth: depthOf(parentRef),
    parentKey: parentRef?.key || null,
    planningType,
    parentId: planningType === 'feature' && parentPlanningMeta ? parentPlanningMeta.id : null,
    sortOrder: nextPlanningSortOrder(state, planningType, fields.sortOrder),
    ...fields,
  };
  state.entries.push(entry);
  return entry;
}

function pushCard(state, { key, parentRef, issueType, links, fields }) {
  state.nextCardPosition += 1000;
  const entry = {
    key,
    kind: 'task',
    id: state.newId(),
    depth: depthOf(parentRef),
    parentKey: parentRef?.key || null,
    issueType,
    parentTaskId: links.parentTaskId || null,
    epicId: links.epicId || null,
    featureId: links.featureId || null,
    position: state.nextCardPosition,
    ...fields,
  };
  if (entry.assigneeId) state.assigneeIds.add(String(entry.assigneeId));
  state.entries.push(entry);
  return entry;
}

function finishPlan(state) {
  const waves = [];
  for (const entry of state.entries) {
    if (!waves[entry.depth]) waves[entry.depth] = [];
    waves[entry.depth].push(entry);
  }
  return {
    waves: waves.filter(Boolean),
    entries: state.entries,
    idMap: state.idMap,
    assigneeIds: state.assigneeIds,
    skipped: state.skipped,
    warnings: state.warnings,
    nextCardPosition: state.nextCardPosition,
    planningSortByType: state.planningSortByType,
  };
}

/**
 * Blueprint HOW rows → planned PlanningItem / Task entries.
 * @param {Array<object>} rows — mapBlueprintTasksToImportPlan(...).rows
 * @param {{
 *   validatePlanningNest?: (itemType: string, parentPlanningMeta: object|null) => void,
 *   validateCardNest?: (args: { issueType: string, parentTaskMeta: object|null, featureId: * }) => void,
 *   nextCardPosition?: number,
 *   planningSortByType?: object,
 *   newId?: () => *,
 * }} options
 */
function planBlueprintImport(rows = [], options = {}) {
  const { validatePlanningNest = () => {}, validateCardNest = () => {} } = options;
  const state = createPlanState(options);

  for (const row of Array.isArray(rows) ? rows : []) {
    const blueprintTaskId = String(row?.blueprintTaskId || '').trim();
    if (!blueprintTaskId) {
      state.skipped += 1;
      continue;
    }
    const parentRef = row.parentBlueprintTaskId
      ? state.idMap.get(String(row.parentBlueprintTaskId))
      : null;
    const level = resolveBlueprintImportLevel(row);
    const title = String(row.name || blueprintTaskId).trim().slice(0, 240);
    const description = String(row.description || '').trim().slice(0, 4000);
    const assigneeId = isObjectIdLike(row.assigneeUserId) ? String(row.assigneeUserId).trim() : null;
    const links = resolveBlueprintParentLinks(parentRef);

    try {
      const planningType = planningTypeForLevel(level);
      if (!planningType && !isCardLevel(level)) {
        state.skipped += 1;
        state.warnings.push({ blueprintTaskId, message: `unsupported_level:${level}` });
        continue;
      }

      if (assigneeId) state.assigneeIds.add(assigneeId);

      if (planningType) {
        const parentPlanningMeta = planningType === 'feature' ? links.parentPlanningMeta : null;
        validatePlanningNest(planningType, parentPlanningMeta);
        const entry = pushPlanning(state, {
          key: blueprintTaskId,
          parentRef,
          planningType,
          parentPlanningMeta,
          fields: {
            title,
            description,
            sortOrder: row.sortOrder,
            assigneeId,
            startDate: row.startDate || null,
            dueDate: row.dueDate || null,
            blueprintTaskId,
          },
        });
        state.idMap.set(blueprintTaskId, {
          key: blueprintTaskId,
          kind: 'planning',
          id: entry.id,
          depth: entry.depth,
          level,
          planningType,
          epicId: planningType === 'epic' ? entry.id : links.epicId || parentRef?.epicId || null,
          featureId: planningType === 'feature' ? entry.id : null,
        });
        continue;
      }

      const issueType = cardIssueTypeForLevel(level);
      validateCardNest({
        issueType,
        parentTaskMeta: links.parentTaskMeta,
        featureId: links.featureId,
      });
      const entry = pushCard(state, {
        key: blueprintTaskId,
        parentRef,
        issueType,
        links,
        fields: {
          title,
          description,
          estimateHours: toFiniteOrNull(row.effortHours),
          assigneeId,
          startDate: row.startDate || null,
          dueDate: row.dueDate || null,
          sourceFrKey: row.sourceFrKey || '',
          sourceUcKey: row.sourceUcKey || '',
          blueprintTaskId,
        },
      });
      state.idMap.set(blueprintTaskId, {
        key: blueprintTaskId,
        kind: 'task',
        id: entry.id,
        depth: entry.depth,
        level,
        issueType,
        epicId: links.epicId || null,
        featureId: links.featureId || null,
        blueprintTaskId,
      });
    } catch (err) {
      state.skipped += 1;
      state.warnings.push({ blueprintTaskId, level, message: err.message || 'import_failed' });
    }
  }

  return finishPlan(state);
}

/**
 * Legacy FR tree → planned entries (phase_how not confirmed).
 * @param {Array<object>} frList — pack.functionalRequirements
 * @param {{ leafAssignments?: Array<object> } & Parameters<typeof planBlueprintImport>[1]} options
 */
function planFrImport(frList = [], options = {}) {
  const {
    validatePlanningNest = () => {},
    validateCardNest = () => {},
    leafAssignments = [],
  } = options;
  const state = createPlanState(options);
  const assigneeMap = buildLeafAssigneeMap(leafAssignments, []);
  const list = Array.isArray(frList) ? frList : [];

  for (const row of sortFrRows(list)) {
    const externalId = String(row.externalId || '').trim();
    const level = String(row.level || '').trim();
    const parentExt = String(row.parentExternalId || '').trim();
    const parentRef = parentExt ? state.idMap.get(parentExt) : null;
    const title = String(row.name || externalId || 'Work item').trim().slice(0, 240);
    const description = frDescription(row);

    try {
      const planningType = planningTypeForLevel(level);
      if (planningType) {
        let parentPlanningMeta = null;
        if (planningType === 'feature' && parentRef?.kind === 'planning') {
          parentPlanningMeta = {
            id: parentRef.id,
            planningType: parentRef.planningType || parentRef.level,
          };
        }
        validatePlanningNest(planningType, parentPlanningMeta);
        const entry = pushPlanning(state, {
          key: externalId,
          parentRef,
          planningType,
          parentPlanningMeta,
          fields: { title, description, sortOrder: row.sortOrder },
        });
        state.idMap.set(externalId, {
          key: externalId,
          kind: 'planning',
          id: entry.id,
          depth: entry.depth,
          level,
          planningType,
          epicId: planningType === 'epic' ? entry.id : parentRef?.epicId || null,
          featureId: planningType === 'feature' ? entry.id : null,
        });
        continue;
      }

      if (!isCardLevel(level)) {
        state.skipped += 1;
        continue;
      }

      const issueType = cardIssueTypeForLevel(level);
      const links = { parentTaskId: null, epicId: null, featureId: null };
      let parentTaskMeta = null;
      if (parentRef?.kind === 'task') {
        links.parentTaskId = parentRef.id;
        links.epicId = parentRef.epicId || null;
        links.featureId = parentRef.featureId || null;
        parentTaskMeta = { issueType: parentRef.issueType || 'task' };
      } else if (parentRef?.kind === 'planning') {
        const pType = parentRef.planningType || planningTypeForLevel(parentRef.level);
        if (pType === 'feature') {
          links.featureId = parentRef.id;
          links.epicId = parentRef.epicId || null;
        } else if (pType === 'epic') {
          links.epicId = parentRef.id;
        }
      }

      validateCardNest({ issueType, parentTaskMeta, featureId: links.featureId });

      const mapped =
        isFrExecutionLeaf(row, list) && assigneeMap.has(externalId)
          ? assigneeMap.get(externalId)
          : null;
      const assigneeId = isObjectIdLike(mapped) ? String(mapped).trim() : null;

      const entry = pushCard(state, {
        key: externalId,
        parentRef,
        issueType,
        links,
        fields: {
          title,
          description,
          estimateHours: toFiniteOrNull(row.estimateHours),
          assigneeId,
        },
      });
      state.idMap.set(externalId, {
        key: externalId,
        kind: 'task',
        id: entry.id,
        depth: entry.depth,
        level,
        issueType,
        epicId: links.epicId,
        featureId: links.featureId,
      });
    } catch (err) {
      state.skipped += 1;
      state.warnings.push(`FR ${externalId} (${level}): ${err.message}`);
    }
  }

  return finishPlan(state);
}

/**
 * Entries whose ancestor failed to insert — must not be written (dangling parent ids).
 * @param {Array<object>} wave
 * @param {Set<string>} failedKeys — mutated: descendants added
 */
function partitionWaveByFailedAncestors(wave = [], failedKeys = new Set()) {
  const ready = [];
  const dropped = [];
  for (const entry of wave) {
    if (entry.parentKey && failedKeys.has(entry.parentKey)) {
      failedKeys.add(entry.key);
      dropped.push(entry);
    } else {
      ready.push(entry);
    }
  }
  return { ready, dropped };
}

module.exports = {
  planBlueprintImport,
  planFrImport,
  partitionWaveByFailedAncestors,
  sortFrRows,
  frDescription,
};
