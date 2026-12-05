export type GroupType =
  | "Tontine rotative"
  | "Cotisation organisation"
  | "Cagnotte événement";

export type GroupMemberStatus =
  | "Confirmée"
  | "En attente de validation"
  | "Déclarée"
  | "Rejetée"
  | "En retard";

export interface GroupMember {
  name: string;
  turn: number;
  status: GroupMemberStatus;
  role: string;
}

export interface TontineGroup {
  id: number;
  code: string;
  name: string;
  type: GroupType;
  president: string;
  treasurer: string;
  amountCdf: number;
  frequency: string;
  nextDueDate: string;
  currentCycle: number;
  totalCycles: number;
  nextBeneficiary: string;
  daysLeft: number;
  members: GroupMember[];
}

/** Données fictives de démonstration ; elles seront remplacées par le service Supabase. */
export const demoGroups: TontineGroup[] = [
  {
    id: 1,
    code: "KIN-2026",
    name: "Tontine Likelemba Famille",
    type: "Tontine rotative",
    president: "Jean-Marc Mukendi",
    treasurer: "Chantal Mbuyi",
    amountCdf: 285000,
    frequency: "Mensuelle",
    nextDueDate: "09 Déc. 2026",
    currentCycle: 4,
    totalCycles: 6,
    nextBeneficiary: "Sarah Kabongo",
    daysLeft: 4,
    members: [
      { name: "Jean-Marc Mukendi", turn: 1, status: "Confirmée", role: "Président • Tour 1" },
      { name: "Maman Esther", turn: 2, status: "Confirmée", role: "Tour 2" },
      { name: "Dr. Christian Ilunga", turn: 3, status: "Confirmée", role: "Tour 3" },
      { name: "Sarah Kabongo", turn: 4, status: "Confirmée", role: "Bénéficiaire actuel" },
      { name: "Patrick Mukendi (Vous)", turn: 5, status: "En attente de validation", role: "Tour 5" },
      { name: "Grâce Ngalula", turn: 6, status: "En retard", role: "Tour 6" },
    ],
  },
  {
    id: 2,
    code: "ASBL-243",
    name: "Cotisation Association Kinshasa",
    type: "Cotisation organisation",
    president: "Rodrigue Kasongo",
    treasurer: "Patrick Mukendi",
    amountCdf: 71250,
    frequency: "Mensuelle",
    nextDueDate: "16 Déc. 2026",
    currentCycle: 8,
    totalCycles: 12,
    nextBeneficiary: "Fonds Social ASBL",
    daysLeft: 11,
    members: [
      { name: "Patrick Mukendi (Vous)", turn: 1, status: "Confirmée", role: "Trésorier" },
      { name: "Chantal Mbuyi", turn: 2, status: "Confirmée", role: "Secrétaire" },
      { name: "Rodrigue Kasongo", turn: 3, status: "Confirmée", role: "Président" },
      { name: "Bénédicte Lumbu", turn: 4, status: "Déclarée", role: "Membre" },
      { name: "Yves Tshisekedi", turn: 5, status: "En retard", role: "Membre" },
    ],
  },
  {
    id: 3,
    code: "GOMBE-50",
    name: "Cagnotte Amis Gombe",
    type: "Cagnotte événement",
    president: "Junior Kalala",
    treasurer: "Nadine Bofasa",
    amountCdf: 142500,
    frequency: "Bimensuelle",
    nextDueDate: "14 Déc. 2026",
    currentCycle: 1,
    totalCycles: 1,
    nextBeneficiary: "Mariage de Kévin",
    daysLeft: 9,
    members: [
      { name: "Patrick Mukendi (Vous)", turn: 1, status: "Confirmée", role: "Membre" },
      { name: "Junior Kalala", turn: 2, status: "Confirmée", role: "Président" },
      { name: "Nadine Bofasa", turn: 3, status: "Confirmée", role: "Trésorière" },
      { name: "Cédric Mutombo", turn: 4, status: "Rejetée", role: "Membre" },
    ],
  },
];
