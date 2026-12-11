/**
 * Thống kê task/card theo org. GET /statistics giữ contract cũ;
 * view=dashboard thêm overdue / việc của tôi / sức khỏe board (gồm thẻ Kanban).
 */
const mongoose = require('../db');
const Task = require('../models/Task');
const TaskBoard = require('../models/TaskBoard');
const Project = require('../models/Project');
const { LEGACY_TERMINAL_PROJECT_STATUSES } = require('../constants/projectLifecycle');
const {
  DONE_STATUSES,
  formatStatusCounts,
  dashboardDateWindow,
  countFacet,
  buildDashboardVisibilityMatch,
  OVERDUE_ITEMS_LIMIT,
  formatOverdueItems,
  resolveOverdueProjectId,
} = require('./taskStatistics.helpers');
const {
  indexTaskBoardsForDashboard,
  indexProjectsForBoardIdentity,
  uniqueProjectIdsFromBoards,
  mapBoardStatsRow,
} = require('./taskStatistics.boardIdentity');

function toOid(value) {
  const s = String(value || '').trim();
  if (!mongoose.isValidObjectId(s)) return null;
  return new mongoose.Types.ObjectId(s);
}

function classicBoardIdFilter() {
  return String(process.env.TASK_BOARD_CARDS_IN_TASKS_API || '').toLowerCase().trim() === 'true'
    ? {}
    : { boardId: null };
}

async function getClassicStatusCounts(orgOid) {
  const stats = await Task.aggregate([
    {
      $match: {
        organizationId: orgOid,
        isActive: true,
        ...classicBoardIdFilter(),
      },
    },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);
  return formatStatusCounts(stats);
}

function lookupClosedProject(orgOid) {
  return [
    // Older cards can carry the project link on their board only.
    {
      $lookup: {
        from: TaskBoard.collection.name,
        localField: 'boardId',
        foreignField: '_id',
        pipeline: [{ $project: { _id: 0, projectId: 1 } }],
        as: 'dashboardBoard',
      },
    },
    {
      $set: {
        projectId: {
          $ifNull: [{ $arrayElemAt: ['$dashboardBoard.projectId', 0] }, '$projectId'],
        },
      },
    },
    {
      $lookup: {
        from: Project.collection.name,
        localField: 'projectId',
        foreignField: '_id',
        pipeline: [
          {
            $match: {
              organizationId: orgOid,
              status: { $in: ['closed', ...LEGACY_TERMINAL_PROJECT_STATUSES] },
            },
          },
          { $project: { _id: 1 } },
        ],
        as: 'closedProject',
      },
    },
  ];
}

async function getDashboardStatistics({ orgOid, userId, scope, range }) {
  const userOid = toOid(userId);
  const { now, startToday, endWeek } = dashboardDateWindow();
  const visibility = buildDashboardVisibilityMatch(scope, userId, toOid);
  const match = {
    organizationId: orgOid,
    ...visibility,
    isActive: true,
  };

  const openStatusMatch = { status: { $nin: DONE_STATUSES } };
  const myAssignee = userOid ? { assigneeId: userOid } : { assigneeId: { $exists: false } };
  const overdueDate = range
    ? { $gte: range.start, $lt: new Date(Math.min(now, range.end)) }
    : { $ne: null, $lt: now };
  const upcomingDate = range
    ? { $gte: new Date(Math.max(now, range.start)), $lt: range.end }
    : { $gte: startToday, $lt: endWeek };
  const inPeriod = range && { $gte: range.start, $lt: range.end };
  const periodStages = range ? [
    {
      $match: {
        $or: [
          { status: 'done', completedAt: inPeriod },
          { ...openStatusMatch, dueDate: inPeriod },
          { ...openStatusMatch, dueDate: null, createdAt: inPeriod },
        ],
      },
    },
    ...lookupClosedProject(orgOid),
    { $match: { $or: [{ status: 'done' }, { 'closedProject.0': { $exists: false } }] } },
  ] : [];

  const [facet] = await Task.aggregate([
    { $match: match },
    ...periodStages,
    {
      $facet: {
        byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
        overdue: [
          { $match: { ...openStatusMatch, dueDate: overdueDate } },
          { $count: 'n' },
        ],
        dueThisWeek: [
          {
            $match: {
              ...openStatusMatch,
              dueDate: upcomingDate,
            },
          },
          { $count: 'n' },
        ],
        myOpen: [{ $match: { ...openStatusMatch, ...myAssignee } }, { $count: 'n' }],
        myOverdue: [
          {
            $match: {
              ...openStatusMatch,
              ...myAssignee,
              dueDate: overdueDate,
            },
          },
          { $count: 'n' },
        ],
        myDueThisWeek: [
          {
            $match: {
              ...openStatusMatch,
              ...myAssignee,
              dueDate: upcomingDate,
            },
          },
          { $count: 'n' },
        ],
        boards: [
          { $match: { boardId: { $ne: null } } },
          {
            $group: {
              _id: '$boardId',
              total: { $sum: 1 },
              done: {
                $sum: { $cond: [{ $eq: ['$status', 'done'] }, 1, 0] },
              },
              open: {
                $sum: {
                  $cond: [{ $not: { $in: ['$status', DONE_STATUSES] } }, 1, 0],
                },
              },
              overdue: {
                $sum: {
                  $cond: [
                    {
                      $and: [
                        { $ne: ['$dueDate', null] },
                        { $lt: ['$dueDate', now] },
                        ...(range ? [{ $gte: ['$dueDate', range.start] }] : []),
                        { $not: { $in: ['$status', DONE_STATUSES] } },
                      ],
                    },
                    1,
                    0,
                  ],
                },
              },
            },
          },
          { $sort: { overdue: -1, open: -1, total: -1 } },
          { $limit: 5 },
        ],
        overdueItems: [
          { $match: { ...openStatusMatch, dueDate: overdueDate } },
          ...(range ? [] : lookupClosedProject(orgOid)),
          { $match: { 'closedProject.0': { $exists: false } } },
          { $sort: { dueDate: 1 } },
          { $limit: OVERDUE_ITEMS_LIMIT },
          {
            $project: {
              title: 1,
              dueDate: 1,
              boardId: 1,
              projectId: 1,
              assigneeId: 1,
              organizationId: 1,
            },
          },
        ],
      },
    },
  ]);

  const counts = formatStatusCounts(facet?.byStatus);
  const openCount = Math.max(0, counts.total - counts.done - counts.cancelled);

  const boardRows = Array.isArray(facet?.boards) ? facet.boards : [];
  const overdueRaw = Array.isArray(facet?.overdueItems) ? facet.overdueItems : [];
  const boardIds = [
    ...boardRows.map((row) => row._id),
    ...overdueRaw.map((row) => row.boardId),
  ].filter(Boolean);

  let titleById = new Map();
  let projectIdByBoardId = new Map();
  let projectById = new Map();
  if (boardIds.length) {
    const boards = await TaskBoard.find({ _id: { $in: boardIds } })
      .select('title projectId')
      .lean();
    ({ titleById, projectIdByBoardId } = indexTaskBoardsForDashboard(boards));
  }
  const projectIds = new Set(uniqueProjectIdsFromBoards(projectIdByBoardId));
  for (const row of overdueRaw) {
    const projectId = resolveOverdueProjectId(row, projectIdByBoardId);
    if (projectId) projectIds.add(projectId);
  }
  if (projectIds.size) {
    const projects = await Project.find({ _id: { $in: [...projectIds] }, organizationId: orgOid })
      .select('title projectCode')
      .lean();
    projectById = indexProjectsForBoardIdentity(projects);
  }

  const orgIdStr = String(orgOid);
  return {
    ...counts,
    openCount,
    overdue: countFacet(facet?.overdue),
    dueThisWeek: countFacet(facet?.dueThisWeek),
    myOpen: countFacet(facet?.myOpen),
    myOverdue: countFacet(facet?.myOverdue),
    myDueThisWeek: countFacet(facet?.myDueThisWeek),
    boards: boardRows.map((row) =>
      mapBoardStatsRow(row, titleById, projectIdByBoardId, projectById)
    ),
    overdueItems: formatOverdueItems(
      overdueRaw,
      titleById,
      orgIdStr,
      projectIdByBoardId,
      projectById
    ),
    membershipRole: scope?.membershipRole ? String(scope.membershipRole) : null,
  };
}

async function getTaskStatistics({ orgOid, userId, scope, view, range }) {
  const normalizedView = String(view || '').trim().toLowerCase();
  if (normalizedView === 'dashboard') {
    return getDashboardStatistics({ orgOid, userId, scope, range });
  }
  return getClassicStatusCounts(orgOid);
}

module.exports = {
  getClassicStatusCounts,
  getDashboardStatistics,
  getTaskStatistics,
};
