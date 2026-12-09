/**
 * Chat phòng ban theo mã quyền tổ chức.
 * Mã chưa được gán trên bất kỳ vai trò nào → giữ quyền membership (caller không đổi).
 * Mã đã có trên ma trận → thành viên phòng phải có grant tương ứng.
 */

const DEPT_CHAT_VIEW_CODE = 'communication.chat.view';
const DEPT_CHAT_SEND_CODE = 'communication.chat.send';

function grantCodeSet(grantScopes) {
  const scopes =
    grantScopes && typeof grantScopes === 'object' && !Array.isArray(grantScopes)
      ? grantScopes
      : {};
  return new Set(
    Object.keys(scopes)
      .map((code) => String(code || '').trim().toLowerCase())
      .filter(Boolean)
  );
}

function readDeptChatGrantFlags(grantScopes) {
  const codes = grantCodeSet(grantScopes);
  const hasSend = codes.has(DEPT_CHAT_SEND_CODE);
  const hasView = hasSend || codes.has(DEPT_CHAT_VIEW_CODE);
  return { hasView, hasSend };
}

function denyDeptChat(perms) {
  return {
    ...perms,
    canSee: false,
    canRead: false,
    canWrite: false,
    canDelete: false,
    canVoice: false,
  };
}

/**
 * @param {{ canSee: boolean, canRead: boolean, canWrite: boolean, canDelete: boolean, canVoice: boolean }} perms
 * @param {{
 *   isDeptChatChannel: boolean,
 *   isStructureAdmin: boolean,
 *   inStructure: boolean,
 *   viewConfigured: boolean,
 *   sendConfigured: boolean,
 *   hasView: boolean,
 *   hasSend: boolean,
 * }} ctx
 */
function applyDeptChatMasterGrants(perms, ctx) {
  if (!ctx || ctx.isStructureAdmin || !ctx.isDeptChatChannel || !ctx.inStructure) return perms;
  if (!ctx.viewConfigured && !ctx.sendConfigured) return perms;

  let next = { ...perms };

  if (ctx.viewConfigured && !ctx.hasView) {
    return denyDeptChat(next);
  }

  if (ctx.viewConfigured && ctx.hasView) {
    next = { ...next, canSee: true, canRead: true };
    if (!ctx.sendConfigured) {
      next.canWrite = true;
      next.canVoice = true;
    }
  }

  if (ctx.sendConfigured) {
    if (ctx.hasSend) {
      next = { ...next, canSee: true, canRead: true, canWrite: true };
    } else {
      next = { ...next, canWrite: false, canDelete: false };
    }
  }

  return next;
}

module.exports = {
  DEPT_CHAT_VIEW_CODE,
  DEPT_CHAT_SEND_CODE,
  readDeptChatGrantFlags,
  applyDeptChatMasterGrants,
};
