import { NotificationItem, User } from '../types';

/**
 * Filter strictly to ensure that:
 * 1. An investor ONLY sees notifications explicitly intended for their individual account.
 * 2. Two different investors never see each other's activities, slots, break contracts, or dividends.
 * 3. Investors never see agent fee / incentive / broker commission notifications.
 * 4. Investors never see general internal operations (CA, purchases, sales, OPEX, COA, master data approvals).
 * 5. Internal staff (SUPERUSER, ADMIN_OPERATION, ADMIN_FINANCE) see notifications appropriate to their role.
 */
export const isNotificationForUser = (n: NotificationItem, currentUser: User | null): boolean => {
  if (!currentUser) return false;

  // INTERNAL ROLES (SUPERUSER, ADMIN_OPERATION, ADMIN_FINANCE)
  if (currentUser.role !== 'INVESTOR') {
    if (n.targetUserId && n.targetUserId !== currentUser.id) return false;
    // Don't show private investor balance notifications to internal staff unless role is ALL or intended
    if (n.targetRole === 'INVESTOR') return false;
    if (n.targetRole === 'ALL') return true;
    return n.targetRole === currentUser.role;
  }

  // =========================================================================
  // STRICT RULES FOR INVESTOR ROLE (INDIVIDUAL ONLY)
  // =========================================================================

  const text = `${n.title || ''} ${n.message || ''}`.toLowerCase();

  // 1. Never show agent fee, broker commission, or referral incentive to investors
  if (
    text.includes('agent') || 
    text.includes('insentif') || 
    text.includes('komisi') || 
    text.includes('broker') || 
    text.includes('fee')
  ) {
    return false;
  }

  // 2. Strict User ID matching: If explicitly targeted to another user ID -> HIDE
  if (n.targetUserId && n.targetUserId !== currentUser.id) {
    return false;
  }

  // 3. Strict Investor ID matching: If targeted to another investor ID -> HIDE
  if (n.targetInvestorId && currentUser.investorId && n.targetInvestorId.toUpperCase() !== currentUser.investorId.toUpperCase()) {
    return false;
  }

  // 4. If notification text explicitly mentions another investor ID -> HIDE
  // Match patterns like INV-xxxx-xxxx-xxx or INV-xxx
  const invIdMatches = text.match(/inv-[a-z0-9-]+/gi);
  if (invIdMatches && invIdMatches.length > 0 && currentUser.investorId) {
    const currentInvUpper = currentUser.investorId.toUpperCase();
    const hasDifferentInvId = invIdMatches.some(id => id.toUpperCase() !== currentInvUpper);
    if (hasDifferentInvId) {
      return false;
    }
  }

  // 5. Hide internal company operational logs / staff actions
  if (
    text.includes('pembelian pinang') || 
    text.includes('petani') || 
    text.includes('buyer') || 
    text.includes('cash advance') || 
    text.includes('opex') || 
    text.includes('coa') || 
    text.includes('disetujui: tambah') ||
    text.includes('ditolak: tambah') ||
    text.includes('saldo kas berkurang')
  ) {
    return false;
  }

  // 6. POSITIVE MATCH FOR THIS INDIVIDUAL INVESTOR:
  // Must match at least ONE of:
  // a) targetUserId matches currentUser.id
  if (n.targetUserId && n.targetUserId === currentUser.id) return true;

  // b) targetInvestorId matches currentUser.investorId
  if (currentUser.investorId && n.targetInvestorId && n.targetInvestorId.toUpperCase() === currentUser.investorId.toUpperCase()) return true;

  // c) text contains current user's investorId
  if (currentUser.investorId && text.includes(currentUser.investorId.toLowerCase())) return true;

  // d) text contains current user's name
  if (currentUser.name && text.includes(currentUser.name.toLowerCase())) return true;

  // If no individual positive match, do NOT display to this investor!
  return false;
};
