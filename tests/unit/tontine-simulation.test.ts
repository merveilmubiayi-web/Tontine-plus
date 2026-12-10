import assert from "node:assert/strict";
import test from "node:test";
import {
  createTontineSimulation,
  declareSimulatedContribution,
  getSimulatedObligationStatus,
  recordSimulatedPayout,
  startSimulatedRotation,
  toCdfEquivalent,
  validateSimulatedContribution,
  type TontineSimulation,
} from "../helpers/tontine-simulator";

const members = [
  { id: "president", role: "president" as const, active: true },
  { id: "treasurer", role: "treasurer" as const, active: true },
  { id: "member-3", role: "member" as const, active: true },
];

function startedSimulation(): TontineSimulation {
  const initial = createTontineSimulation({
    groupId: "group-1",
    contributionAmountMinor: 50_000,
    currency: "CDF",
    members,
  });
  return startSimulatedRotation(initial, "president", ["member-3", "treasurer", "president"], "2026-12-10", "monthly");
}

function confirmAllCurrentTurnContributions(state: TontineSimulation): TontineSimulation {
  let result = state;
  for (const member of members) {
    result = declareSimulatedContribution(result, member.id, 50_000, "CDF");
    const contribution = result.contributions.at(-1)!;
    const validator = member.id === "president" ? "treasurer" : "president";
    result = validateSimulatedContribution(result, validator, contribution.id, "confirmed");
  }
  return result;
}

test("la rotation respecte l'ordre choisi et calcule les échéances mensuelles", () => {
  const state = startedSimulation();
  assert.equal(state.cycleNumber, 1);
  assert.equal(state.turns[0].memberId, "member-3");
  assert.equal(state.turns[0].status, "current");
  assert.equal(state.turns[1].dueDate, "2027-01-10");
  assert.equal(state.turns[2].dueDate, "2027-02-10");
});

test("un membre ordinaire ne peut pas démarrer une rotation", () => {
  const state = createTontineSimulation({ groupId: "g", contributionAmountMinor: 100, currency: "CDF", members });
  assert.throws(
    () => startSimulatedRotation(state, "member-3", ["president", "treasurer", "member-3"], "2026-12-10", "weekly"),
    /président/i,
  );
});

test("la rotation refuse les listes incomplètes, dupliquées et les groupes de moins de deux membres", () => {
  const state = createTontineSimulation({ groupId: "g", contributionAmountMinor: 100, currency: "CDF", members });
  assert.throws(() => startSimulatedRotation(state, "president", ["president", "treasurer"], "2026-12-10", "weekly"), /chaque membre/i);
  assert.throws(() => startSimulatedRotation(state, "president", ["president", "president", "member-3"], "2026-12-10", "weekly"), /chaque membre/i);
  const single = createTontineSimulation({ groupId: "single", contributionAmountMinor: 100, currency: "CDF", members: [members[0]] });
  assert.throws(() => startSimulatedRotation(single, "president", ["president"], "2026-12-10", "weekly"), /deux membres/i);
});

test("une cotisation doit correspondre exactement au montant et à la devise prévus", () => {
  const state = startedSimulation();
  assert.throws(() => declareSimulatedContribution(state, "member-3", 49_999, "CDF"), /montant et la devise/i);
  assert.throws(() => declareSimulatedContribution(state, "member-3", 50_000, "USD"), /montant et la devise/i);
});

test("une déclaration est en attente et ne crée aucune écriture comptable", () => {
  const state = startedSimulation();
  const next = declareSimulatedContribution(state, "member-3", 50_000, "CDF");
  assert.equal(next.contributions[0].status, "pending");
  assert.equal(next.ledger.length, 0);
  assert.equal(getSimulatedObligationStatus(next, "member-3", "2026-12-10"), "pending");
});

test("une deuxième déclaration active pour le même membre et le même tour est bloquée", () => {
  const state = declareSimulatedContribution(startedSimulation(), "member-3", 50_000, "CDF");
  assert.throws(() => declareSimulatedContribution(state, "member-3", 50_000, "CDF"), /existe déjà/i);
});

test("un membre ordinaire ne peut pas valider une cotisation, un responsable le peut", () => {
  const memberDeclaration = declareSimulatedContribution(startedSimulation(), "member-3", 50_000, "CDF");
  const memberContribution = memberDeclaration.contributions[0];
  assert.throws(() => validateSimulatedContribution(memberDeclaration, "member-3", memberContribution.id, "confirmed"), /président ou au trésorier/i);

  const presidentDeclaration = declareSimulatedContribution(startedSimulation(), "president", 50_000, "CDF");
  const presidentContribution = presidentDeclaration.contributions[0];
  const validated = validateSimulatedContribution(presidentDeclaration, "president", presidentContribution.id, "confirmed");
  assert.equal(validated.contributions[0].status, "confirmed");
});

test("un rejet exige un motif et une cotisation rejetée peut être redéclarée", () => {
  let state = declareSimulatedContribution(startedSimulation(), "member-3", 50_000, "CDF");
  const firstId = state.contributions[0].id;
  assert.throws(() => validateSimulatedContribution(state, "president", firstId, "rejected", "non"), /5 caractères/i);
  state = validateSimulatedContribution(state, "president", firstId, "rejected", "Référence illisible");
  assert.equal(state.contributions[0].status, "rejected");
  state = declareSimulatedContribution(state, "member-3", 50_000, "CDF");
  assert.equal(state.contributions.length, 2);
  assert.equal(state.contributions[1].status, "pending");
});

test("une confirmation crée une seule écriture et une cotisation en attente ne compte pas", () => {
  let state = declareSimulatedContribution(startedSimulation(), "member-3", 50_000, "CDF");
  const id = state.contributions[0].id;
  assert.equal(state.ledger.length, 0);
  state = validateSimulatedContribution(state, "president", id, "confirmed");
  assert.equal(state.ledger.length, 1);
  assert.equal(state.ledger[0].type, "contribution");
  assert.equal(state.ledger[0].amountMinor, 50_000);
  assert.throws(() => validateSimulatedContribution(state, "president", id, "confirmed"), /attente/i);
  assert.equal(state.ledger.length, 1);
});

test("les cotisations deviennent en retard seulement après l'échéance", () => {
  const state = startedSimulation();
  assert.equal(getSimulatedObligationStatus(state, "member-3", "2026-12-10"), "due");
  assert.equal(getSimulatedObligationStatus(state, "member-3", "2026-12-11"), "late");
});

test("un décaissement est bloqué si une seule cotisation n'est pas confirmée", () => {
  let state = startedSimulation();
  state = declareSimulatedContribution(state, "member-3", 50_000, "CDF");
  state = validateSimulatedContribution(state, "president", state.contributions[0].id, "confirmed");
  assert.throws(() => recordSimulatedPayout(state, "treasurer", state.currentTurnId!, "SIM-PAYOUT-001"), /toutes les cotisations/i);
  assert.equal(state.ledger.filter((entry) => entry.type === "payout").length, 0);
});

test("le décaissement simulé inscrit le débit et active le bénéficiaire suivant", () => {
  let state = confirmAllCurrentTurnContributions(startedSimulation());
  const firstTurn = state.currentTurnId!;
  state = recordSimulatedPayout(state, "treasurer", firstTurn, "SIM-PAYOUT-001");
  assert.equal(state.turns[0].status, "paid");
  assert.equal(state.turns[0].payoutAmountMinor, 150_000);
  assert.equal(state.currentTurnId, state.turns[1].id);
  assert.equal(state.turns[1].status, "current");
  assert.equal(state.ledger.filter((entry) => entry.type === "payout").length, 1);
  assert.equal(state.ledger.at(-1)?.reference, "SIM-PAYOUT-001");
});

test("le dernier décaissement clôture le cycle et le même tour ne peut pas être payé deux fois", () => {
  let state = confirmAllCurrentTurnContributions(startedSimulation());
  state = recordSimulatedPayout(state, "president", state.currentTurnId!, "SIM-001");
  for (let turnIndex = 1; turnIndex < 3; turnIndex += 1) {
    state = confirmAllCurrentTurnContributions(state);
    const turnId = state.currentTurnId!;
    state = recordSimulatedPayout(state, "treasurer", turnId, `SIM-00${turnIndex + 1}`);
  }
  assert.equal(state.rotationStatus, "completed");
  assert.equal(state.currentTurnId, null);
  assert.equal(state.turns.every((turn) => turn.status === "paid"), true);
  assert.equal(state.ledger.filter((entry) => entry.type === "payout").length, 3);
  assert.throws(() => recordSimulatedPayout(state, "president", state.turns[2].id, "SIM-DUPLICATE"), /tour actif/i);
});

test("les conversions USD/CDF utilisent le taux figé fourni au test", () => {
  assert.equal(toCdfEquivalent(10_000, "USD", 2850), 28_500_000);
  assert.equal(toCdfEquivalent(28_500, "CDF", 2850), 28_500);
  assert.throws(() => toCdfEquivalent(-1, "CDF"), /invalide/i);
});

test("un décaissement exige un responsable actif et une référence", () => {
  const state = confirmAllCurrentTurnContributions(startedSimulation());
  assert.throws(() => recordSimulatedPayout(state, "member-3", state.currentTurnId!, "SIM-001"), /président ou au trésorier/i);
  assert.throws(() => recordSimulatedPayout(state, "treasurer", state.currentTurnId!, "  "), /référence/i);
});
