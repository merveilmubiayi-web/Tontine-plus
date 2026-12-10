export type SimulationCurrency = "CDF" | "USD";
export type SimulationRole = "president" | "treasurer" | "member";
export type SimulationFrequency = "daily" | "weekly" | "biweekly" | "monthly";
export type ContributionStatus = "pending" | "confirmed" | "rejected" | "late";
export type TurnStatus = "current" | "upcoming" | "paid";

export type SimulationMember = {
  id: string;
  role: SimulationRole;
  active: boolean;
};

export type SimulationContribution = {
  id: string;
  memberId: string;
  turnId: string;
  amountMinor: number;
  currency: SimulationCurrency;
  status: ContributionStatus;
  validatedBy: string | null;
  rejectionReason: string | null;
};

export type SimulationTurn = {
  id: string;
  memberId: string;
  number: number;
  dueDate: string;
  status: TurnStatus;
  payoutReference: string | null;
  payoutAmountMinor: number | null;
};

export type SimulationLedgerEntry = {
  id: string;
  type: "contribution" | "payout";
  amountMinor: number;
  currency: SimulationCurrency;
  reference: string | null;
  contributionId: string | null;
};

export type TontineSimulation = {
  groupId: string;
  contributionAmountMinor: number;
  currency: SimulationCurrency;
  exchangeRateCdfPerUsd: number;
  members: SimulationMember[];
  cycleNumber: number;
  rotationStatus: "not_started" | "active" | "completed";
  currentTurnId: string | null;
  turns: SimulationTurn[];
  contributions: SimulationContribution[];
  ledger: SimulationLedgerEntry[];
};

export class SimulationRuleError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SimulationRuleError";
  }
}

export function createTontineSimulation(input: {
  groupId: string;
  contributionAmountMinor: number;
  currency: SimulationCurrency;
  exchangeRateCdfPerUsd?: number;
  members: SimulationMember[];
}): TontineSimulation {
  if (!input.groupId.trim()) throw new SimulationRuleError("Identifiant de tontine requis.");
  if (!Number.isSafeInteger(input.contributionAmountMinor) || input.contributionAmountMinor <= 0) {
    throw new SimulationRuleError("Le montant de cotisation doit être un entier positif en unité mineure.");
  }
  const ids = input.members.map((member) => member.id);
  if (new Set(ids).size !== ids.length || ids.some((id) => !id.trim())) {
    throw new SimulationRuleError("Les membres doivent avoir des identifiants uniques.");
  }
  const rate = input.exchangeRateCdfPerUsd ?? 2850;
  if (!Number.isFinite(rate) || rate <= 0 || rate > 1_000_000) {
    throw new SimulationRuleError("Taux USD/CDF invalide.");
  }
  return {
    groupId: input.groupId,
    contributionAmountMinor: input.contributionAmountMinor,
    currency: input.currency,
    exchangeRateCdfPerUsd: rate,
    members: input.members.map((member) => ({ ...member })),
    cycleNumber: 0,
    rotationStatus: "not_started",
    currentTurnId: null,
    turns: [],
    contributions: [],
    ledger: [],
  };
}

function addDueDate(baseDate: string, frequency: SimulationFrequency, offset: number): string {
  const date = new Date(`${baseDate}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) throw new SimulationRuleError("Date de départ invalide.");
  if (frequency === "daily") date.setUTCDate(date.getUTCDate() + offset);
  if (frequency === "weekly") date.setUTCDate(date.getUTCDate() + offset * 7);
  if (frequency === "biweekly") date.setUTCDate(date.getUTCDate() + offset * 14);
  if (frequency === "monthly") {
    const originalDay = date.getUTCDate();
    date.setUTCDate(1);
    date.setUTCMonth(date.getUTCMonth() + offset);
    const lastDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
    date.setUTCDate(Math.min(originalDay, lastDay));
  }
  return date.toISOString().slice(0, 10);
}

function requireActiveMember(state: TontineSimulation, memberId: string): SimulationMember {
  const member = state.members.find((item) => item.id === memberId && item.active);
  if (!member) throw new SimulationRuleError("Membre actif requis.");
  return member;
}

function requireOfficer(state: TontineSimulation, actorId: string): SimulationMember {
  const actor = requireActiveMember(state, actorId);
  if (actor.role !== "president" && actor.role !== "treasurer") {
    throw new SimulationRuleError("Action réservée au président ou au trésorier.");
  }
  return actor;
}

export function startSimulatedRotation(
  state: TontineSimulation,
  actorId: string,
  memberOrder: string[],
  startDate: string,
  frequency: SimulationFrequency,
): TontineSimulation {
  const actor = requireActiveMember(state, actorId);
  if (actor.role !== "president") throw new SimulationRuleError("Seul le président peut démarrer la rotation.");
  if (state.rotationStatus === "active") throw new SimulationRuleError("Une rotation est déjà en cours.");
  const activeIds = state.members.filter((member) => member.active).map((member) => member.id);
  if (activeIds.length < 2) throw new SimulationRuleError("Il faut au moins deux membres actifs.");
  if (
    memberOrder.length !== activeIds.length ||
    new Set(memberOrder).size !== activeIds.length ||
    activeIds.some((id) => !memberOrder.includes(id))
  ) {
    throw new SimulationRuleError("L'ordre doit contenir chaque membre actif une seule fois.");
  }
  const cycleNumber = state.cycleNumber + 1;
  const turns = memberOrder.map((memberId, index): SimulationTurn => ({
    id: `cycle-${cycleNumber}-turn-${index + 1}`,
    memberId,
    number: index + 1,
    dueDate: addDueDate(startDate, frequency, index),
    status: index === 0 ? "current" : "upcoming",
    payoutReference: null,
    payoutAmountMinor: null,
  }));
  return {
    ...state,
    cycleNumber,
    rotationStatus: "active",
    currentTurnId: turns[0].id,
    turns,
    contributions: [],
  };
}

export function declareSimulatedContribution(
  state: TontineSimulation,
  memberId: string,
  amountMinor: number,
  currency: SimulationCurrency,
): TontineSimulation {
  requireActiveMember(state, memberId);
  if (state.rotationStatus !== "active" || !state.currentTurnId) {
    throw new SimulationRuleError("Aucun tour actif pour recevoir une cotisation.");
  }
  if (amountMinor !== state.contributionAmountMinor || currency !== state.currency) {
    throw new SimulationRuleError("Le montant et la devise doivent correspondre aux conditions de la tontine.");
  }
  const duplicate = state.contributions.some((item) =>
    item.turnId === state.currentTurnId && item.memberId === memberId && item.status !== "rejected"
  );
  if (duplicate) throw new SimulationRuleError("Une déclaration existe déjà pour ce membre et ce tour.");
  const nextId = `contribution-${state.cycleNumber}-${state.contributions.length + 1}`;
  return {
    ...state,
    contributions: [...state.contributions, {
      id: nextId,
      memberId,
      turnId: state.currentTurnId,
      amountMinor,
      currency,
      status: "pending",
      validatedBy: null,
      rejectionReason: null,
    }],
  };
}

export function validateSimulatedContribution(
  state: TontineSimulation,
  actorId: string,
  contributionId: string,
  decision: "confirmed" | "rejected",
  rejectionReason = "",
): TontineSimulation {
  requireOfficer(state, actorId);
  const contribution = state.contributions.find((item) => item.id === contributionId);
  if (!contribution) throw new SimulationRuleError("Cotisation introuvable.");
  if (contribution.status !== "pending") throw new SimulationRuleError("Seule une déclaration en attente peut être traitée.");
  if (contribution.memberId === actorId) throw new SimulationRuleError("Un responsable ne peut pas valider sa propre cotisation.");
  if (decision === "rejected" && rejectionReason.trim().length < 5) {
    throw new SimulationRuleError("Un motif de rejet d'au moins 5 caractères est obligatoire.");
  }
  const updated = {
    ...contribution,
    status: decision,
    validatedBy: actorId,
    rejectionReason: decision === "rejected" ? rejectionReason.trim() : null,
  };
  const contributions = state.contributions.map((item) => item.id === contributionId ? updated : item);
  const alreadyRecorded = state.ledger.some((entry) => entry.contributionId === contributionId);
  const ledger = decision === "confirmed" && !alreadyRecorded
    ? [...state.ledger, {
      id: `ledger-contribution-${contributionId}`,
      type: "contribution" as const,
      amountMinor: contribution.amountMinor,
      currency: contribution.currency,
      reference: null,
      contributionId,
    }]
    : state.ledger;
  return { ...state, contributions, ledger };
}

export function getSimulatedObligationStatus(
  state: TontineSimulation,
  memberId: string,
  asOfDate: string,
): "confirmed" | "pending" | "rejected" | "late" | "due" {
  const turn = state.turns.find((item) => item.id === state.currentTurnId);
  if (!turn) throw new SimulationRuleError("Aucun tour actif.");
  const contribution = state.contributions.find((item) => item.turnId === turn.id && item.memberId === memberId);
  if (contribution?.status === "confirmed") return "confirmed";
  if (contribution?.status === "pending") return "pending";
  if (contribution?.status === "rejected") return "rejected";
  return asOfDate > turn.dueDate ? "late" : "due";
}

export function recordSimulatedPayout(
  state: TontineSimulation,
  actorId: string,
  turnId: string,
  reference: string,
): TontineSimulation {
  requireOfficer(state, actorId);
  if (!reference.trim()) throw new SimulationRuleError("Une référence de décaissement est obligatoire.");
  const turn = state.turns.find((item) => item.id === turnId);
  if (!turn || turn.id !== state.currentTurnId || turn.status !== "current") {
    throw new SimulationRuleError("Ce n'est pas le tour actif.");
  }
  const activeMembers = state.members.filter((member) => member.active);
  const confirmedMemberIds = new Set(
    state.contributions
      .filter((item) => item.turnId === turnId && item.status === "confirmed")
      .map((item) => item.memberId),
  );
  if (activeMembers.some((member) => !confirmedMemberIds.has(member.id))) {
    throw new SimulationRuleError("Le décaissement est bloqué tant que toutes les cotisations ne sont pas confirmées.");
  }
  if (state.ledger.some((entry) => entry.id === `ledger-payout-${turnId}`)) {
    throw new SimulationRuleError("Ce décaissement a déjà été enregistré.");
  }
  const payoutAmountMinor = activeMembers.length * state.contributionAmountMinor;
  const turns = state.turns.map((item) => {
    if (item.id === turnId) return { ...item, status: "paid" as const, payoutReference: reference.trim(), payoutAmountMinor };
    if (item.number === turn.number + 1) return { ...item, status: "current" as const };
    return item;
  });
  const nextTurn = turns.find((item) => item.number === turn.number + 1);
  const completed = !nextTurn;
  return {
    ...state,
    turns,
    currentTurnId: nextTurn?.id ?? null,
    rotationStatus: completed ? "completed" : "active",
    ledger: [...state.ledger, {
      id: `ledger-payout-${turnId}`,
      type: "payout",
      amountMinor: payoutAmountMinor,
      currency: state.currency,
      reference: reference.trim(),
      contributionId: null,
    }],
  };
}

export function toCdfEquivalent(amountMinor: number, currency: SimulationCurrency, rate = 2850): number {
  if (!Number.isSafeInteger(amountMinor) || amountMinor < 0 || !Number.isFinite(rate) || rate <= 0) {
    throw new SimulationRuleError("Montant ou taux invalide.");
  }
  return currency === "USD" ? Math.round(amountMinor * rate) : amountMinor;
}
