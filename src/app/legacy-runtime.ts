// @ts-nocheck
import { bottomNavigationBySpace, spaceNavigationConfig } from "../components/navigation/navigation-config";
// Couche de compatibilité temporaire : les interactions du prototype sont conservées
// pendant leur migration progressive vers des composants React/TypeScript.
function setText(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
}
        let currentLang = typeof window !== 'undefined' ? (window.localStorage.getItem('tontine-language') === 'sw' ? 'sw' : window.localStorage.getItem('tontine-language') === 'ln' ? 'ln' : 'fr') : 'fr';
        let activeSpace = 'membre';
        let activeSubView = 'accueil';
        let selectedOperator = 'M-Pesa';
        let allowCumulPresidentTreasurer = true;

        let currentUser = {
            name: "Patrick Mukendi",
            city: "Kinshasa, RDC"
        };

        let groupsData = [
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
                    { name: "Sarah Kabongo", turn: 4, status: "Confirmée", role: "Bénéficiaire Actuel 🌟" },
                    { name: "Patrick Mukendi (Vous)", turn: 5, status: "En attente de validation", role: "Tour 5" },
                    { name: "Grâce Ngalula", turn: 6, status: "En retard", role: "Tour 6" }
                ]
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
                    { name: "Yves Tshisekedi", turn: 5, status: "En retard", role: "Membre" }
                ]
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
                    { name: "Cédric Mutombo", turn: 4, status: "Rejetée", role: "Membre" }
                ]
            }
        ];

        let contributionsData = [
            { id: 101, groupName: "Tontine Likelemba Famille", member: "Patrick Mukendi", operator: "M-Pesa", proof: "MPESA-01.jpg", amountCdf: 285000, date: "02 Déc. 2026", status: "Confirmée", reason: "" },
            { id: 102, groupName: "Cotisation Association Kinshasa", member: "Patrick Mukendi", operator: "Airtel Money", proof: "AIRTEL-09.jpg", amountCdf: 71250, date: "28 Nov. 2026", status: "Confirmée", reason: "" },
            { id: 103, groupName: "Cagnotte Amis Gombe", member: "Patrick Mukendi", operator: "Orange Money", proof: "ORANGE-22.jpg", amountCdf: 142500, date: "15 Nov. 2026", status: "Confirmée", reason: "" },
            { id: 104, groupName: "Cotisation Association Kinshasa", member: "Bénédicte Lumbu", operator: "M-Pesa", proof: "MPESA-BEN-77.png", amountCdf: 71250, date: "05 Déc. 2026", status: "Déclarée", reason: "" },
            { id: 105, groupName: "Cagnotte Amis Gombe", member: "Cédric Mutombo", operator: "Orange Money", proof: "FLOU-04.jpg", amountCdf: 142500, date: "03 Déc. 2026", status: "Rejetée", reason: "Capture illisible, montant non visible" }
        ];

        let announcementsData = [
            { group: "Tontine Likelemba Famille", title: "Tour #4 : Sarah Kabongo", body: "Merci de déclarer vos cotisations avant le 9 décembre.", date: "Aujourd'hui" },
            { group: "Cotisation Association Kinshasa", title: "Rapport trimestriel ASBL", body: "Le point des cotisations confirmées est disponible.", date: "Hier" }
        ];

        let claimsData = [
            { id: 1, subject: "Justificatif Tour #5 en attente", message: "J'ai envoyé ma capture M-Pesa ce matin.", status: "En cours" }
        ];

        let reportsData = [
            { id: 1, group: "Cagnotte Amis Gombe", reason: "Justificatif rejeté contesté par un membre", status: "Ouvert" },
            { id: 2, group: "Tontine Likelemba Famille", reason: "Retard récurrent signalé sur le Tour #6", status: "Ouvert" }
        ];

        let sensitiveOpsData = [
            { id: 1, label: "Modification de l'ordre des bénéficiaires (Tour #5 / #6)", approvedByPresident: true, approvedByTreasurer: false },
            { id: 2, label: "Décaissement de la cagnotte du Tour #4 (Sarah Kabongo)", approvedByPresident: false, approvedByTreasurer: false }
        ];

        let activityLogData = [
            "05/12 • Déclaration cotisation enregistrée (Association Kinshasa)",
            "04/12 • Annonce publiée dans Tontine Likelemba Famille",
            "02/12 • Cotisation confirmée par le trésorier (285 000 CDF)"
        ];

        let notificationsData = [
            "Rappel : Échéance Tontine Likelemba Famille dans 4 jours.",
            "Règle : Une cotisation en attente n'est pas encore confirmée."
        ];

        let currentCurrency = typeof window !== "undefined" && window.localStorage.getItem('tontine-currency') === 'USD' ? 'USD' : 'CDF';
        let groupAmountDisplayCurrency = 'CDF';
        const demoExchangeRate = 2800; // Taux indicatif de démonstration, à confirmer avant mise en production.
        function updateGroupAmountDisplay(currency) {
            const input = document.getElementById('new-group-amount');
            const label = document.getElementById('new-group-amount-label');
            if (!input) return;
            const raw = Number(input.value || 0);
            const amountCdf = groupAmountDisplayCurrency === 'USD' ? raw * demoExchangeRate : raw;
            input.value = currency === 'USD' ? (amountCdf / demoExchangeRate).toFixed(2) : String(Math.round(amountCdf));
            input.step = currency === 'USD' ? '0.01' : '1';
            input.min = currency === 'USD' ? '0.01' : '1';
            groupAmountDisplayCurrency = currency;
            if (label) label.textContent = `Montant (${currency})`;
        }

function formatMoney(amountCdf) {
            const amount = currentCurrency === 'USD' ? amountCdf / demoExchangeRate : amountCdf;
            return currentCurrency === 'USD'
                ? `${amount.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD`
                : `${Math.round(amount).toLocaleString('fr-FR')} CDF`;
        }

        function toggleSidebar(open) {
            const sidebar = document.getElementById('main-sidebar');
            const backdrop = document.getElementById('sidebar-backdrop');
            if (open) {
                sidebar.classList.remove('-translate-x-full');
                backdrop.classList.remove('hidden');
            } else {
                sidebar.classList.add('-translate-x-full');
                backdrop.classList.add('hidden');
            }
        }

        function switchSpace(space, subView) {
            activeSpace = space;
            activeSubView = subView;
            window.dispatchEvent(new CustomEvent("tontine:navigation-change", { detail: { space, view: subView } }));

            ['membre', 'bureau', 'admin'].forEach(s => {
                document.getElementById(`space-${s}`)?.classList.toggle('hidden', s !== space);
                const btn = document.getElementById(`space-btn-${s}`);
                if (!btn) return;
                if (s === space) {
                    btn.className = "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 text-white shadow-sm transition-all";
                } else {
                    btn.className = "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-emerald-100 hover:bg-emerald-900/80 transition-all";
                }
            });

            const config = spaceNavigationConfig[space] || spaceNavigationConfig.membre;
            const badge = document.getElementById('header-space-badge');
            const subnavTitle = document.getElementById('sidebar-subnav-title');
            const subnavContainer = document.getElementById('sidebar-subnav-container');

            if (badge) {
                badge.textContent = config.badge;
                badge.className = config.badgeClassName;
            }
            if (subnavTitle) subnavTitle.textContent = config.sidebarTitle;
            if (subnavContainer) subnavContainer.innerHTML = config.sidebarItems.map(item => {
                const active = subView === item.id;
                const action = space === 'admin'
                    ? "toggleSidebar(false);"
                    : `switchSubView('${space}', '${item.id}'); toggleSidebar(false);`;
                return `
                    <button onclick="${action}" class="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold ${active ? 'bg-emerald-900 text-amber-300' : 'text-emerald-100/80 hover:bg-emerald-900/50'}">
                        <i data-lucide="${item.icon}" class="w-4 h-4"></i>
                        <span>${item.label}</span>
                    </button>
                `;
            }).join('');

            if (space === 'admin') {
                const pageTitle = document.getElementById('header-page-title');
                if (pageTitle) pageTitle.textContent = config.pageTitle;
            } else {
                switchSubView(space, subView);
            }

            updateAllDisplays();
            renderBottomNavigation();
            if (window.lucide) window.lucide.createIcons();
        }

        function switchSubView(space, viewId) {
            activeSubView = viewId;
            window.dispatchEvent(new CustomEvent("tontine:navigation-change", { detail: { space, view: viewId } }));
            if (space === "bureau") window.dispatchEvent(new CustomEvent("tontine:bureau-tab", { detail: viewId }));
            if (space === 'membre') {
                ['accueil', 'tontines', 'cotiser', 'echeances', 'membres'].forEach(v => {
                    document.getElementById(`view-${v}`)?.classList.toggle('hidden', v !== viewId);
                });
                const titles = {
                    accueil: "Tableau de bord",
                    tontines: "Mes tontines",
                    cotiser: "Déclarer une cotisation",
                    echeances: "Calendrier des échéances",
                    membres: "Membres & Réclamations"
                };
                const pageTitle = document.getElementById('header-page-title');
                if (pageTitle) pageTitle.textContent = titles[viewId] || "Espace Membre";
            } else if (space === 'bureau') {
                ['bureau-overview', 'bureau-tresorier', 'bureau-sensible'].forEach(v => {
                    document.getElementById(`view-${v}`).classList.toggle('hidden', v !== viewId);
                });
                document.querySelectorAll('.bureau-tab').forEach(btn => {
                    const active = btn.dataset.btab === viewId;
                    btn.className = active
                        ? "bureau-tab px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-800 text-white"
                        : "bureau-tab px-3.5 py-2 rounded-xl text-xs font-semibold bg-white text-slate-600 border border-slate-200";
                });
                const titles = {
                    'bureau-overview': "Espace Président",
                    'bureau-tresorier': "Espace Trésorier",
                    'bureau-sensible': "Opérations sensibles"
                };
                const pageTitle = document.getElementById('header-page-title');
                if (pageTitle) pageTitle.textContent = titles[viewId] || "Président & Trésorier";
            }
            if (window.lucide) window.lucide.createIcons();
            renderBottomNavigation();
        }

        const translations = {
            ln: {
                "Tableau de bord":"Etaleli ya makambo", "Mes tontines":"Ba tontine na ngai", "Déclarer & Reçus":"Koyebisa lifuti", "Échéances & Tours":"Mikolo ya kofuta", "Membres & Réclamations":"Bato mpe makambo", "Espace 1 : Membre":"Esika ya mosangani", "Espace 2 : Président & Trésorier":"Esika ya bakambi", "Espace 3 : Admin Général":"Esika ya mokambi monene", "Vue Président":"Botali ya mokambi", "Volet Trésorier":"Mosala ya mobombi mbongo", "Opérations sensibles":"Misala ya ntina", "Accueil":"Ebandeli", "Tontines":"Ba tontine", "Cotiser":"Kofuta", "Membres":"Bato", "Notifications":"Bilembo ya sango", "Profil / Démo":"Profil", "Code invitation":"Kode ya libyangi", "Devise : CDF":"Mbongo : CDF", "Bon retour":"Boyei malamu", "Créer un compte":"Fungola compte", "Se connecter":"Kota", "Confirmer":"Kondimisa", "Rejeter":"Koboya", "En attente":"Ezali kozela", "Aucune cotisation":"Lifuti ezali te"
            },
        };
        function translatePage() {
            const dictionary = translations[currentLang] || {};
            const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
            let node;
            while ((node = walker.nextNode())) {
                const original = node.nodeValue?.trim();
                if (!original) continue;
                const translated = dictionary[original];
                if (translated) node.nodeValue = node.nodeValue.replace(original, translated);
            }
            const title = document.getElementById('header-page-title');
            if (title && dictionary[title.textContent]) title.textContent = dictionary[title.textContent];
            const config = spaceNavigationConfig[activeSpace] || spaceNavigationConfig.membre;
            setText('header-lang-label', currentLang.toUpperCase());
            if (window.dispatchEvent) window.dispatchEvent(new CustomEvent('tontine:language-change', { detail: currentLang }));
        }
        function changeLanguage(lang) {
            currentLang = ['fr', 'ln', 'sw'].includes(lang) ? lang : 'fr';
            try { localStorage.setItem('tontine-language', currentLang); } catch {}
            translatePage();
            showToast(currentLang === 'fr' ? 'Langue mise à jour : Français' : currentLang === 'ln' ? 'Monɔkɔ ebongwani na Lingala' : 'Lugha imebadilishwa kuwa Kiswahili');
        }

        function changeCurrency(currency) {
            currentCurrency = currency === 'USD' ? 'USD' : 'CDF';
            updateGroupAmountDisplay(currentCurrency);
            try { localStorage.setItem('tontine-currency', currentCurrency); } catch {}
            const label = document.getElementById('currency-label');
            if (label) label.textContent = currentCurrency;
            updateAllDisplays();
            window.dispatchEvent(new CustomEvent('tontine:currency-change', { detail: currentCurrency }));
            showToast(currentCurrency === 'USD' ? 'Affichage en dollars US (taux démo : 1 USD = 2 800 CDF).' : 'Affichage en francs congolais.');
        }

        function toggleCurrency() {
            changeCurrency(currentCurrency === 'CDF' ? 'USD' : 'CDF');
        }

        function statusBadge(status) {
            const map = {
                "Confirmée": "bg-emerald-100 text-emerald-800",
                "En attente de validation": "bg-amber-100 text-amber-800",
                "Déclarée": "bg-sky-100 text-sky-800",
                "Rejetée": "bg-rose-100 text-rose-800",
                "En retard": "bg-red-100 text-red-800"
            };
            return `<span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full ${map[status] || 'bg-slate-100 text-slate-700'}">${status}</span>`;
        }

        function updateAllDisplays() {
            setText('member-display-name', currentUser.name);
            setText('member-city-label', currentUser.city);
            setText('sidebar-user-name', currentUser.name);
            setText('sidebar-user-role', `Membre • ${currentUser.city}`);

            // Calcul strict Confirmé vs Déclarée/En attente
            const confirmedSum = contributionsData.filter(c => c.status === "Confirmée").reduce((acc, c) => acc + c.amountCdf, 0);
            const pendingSum = contributionsData.filter(c => c.status === "Déclarée" || c.status === "En attente de validation").reduce((acc, c) => acc + c.amountCdf, 0);

            setText('member-confirmed-total', formatMoney(confirmedSum));
            setText('member-pending-total', formatMoney(pendingSum));
            setText('treasurer-declared-sum', formatMoney(pendingSum));
            setText('treasurer-confirmed-sum', formatMoney(confirmedSum));

            renderGroupsList('groups-list-container', groupsData);
            renderGroupsList('all-groups-container', groupsData);
            renderAnnouncements();
            renderDeclareSelects();
            renderContributions();
            renderSchedules();
            renderDirectory();
            renderMemberClaims();
            renderBureauViews();
            renderAdminViews();
            renderNotifications();
            if (window.lucide) window.lucide.createIcons();
        }

        function renderGroupsList(containerId, list) {
            const el = document.getElementById(containerId);
            if (!el) return;
            el.innerHTML = list.map(g => {
                const confirmedCount = g.members.filter(m => m.status === "Confirmée").length;
                const pct = Math.round((confirmedCount / g.members.length) * 100);
                return `
                <div onclick="openGroupDetail(${g.id})" class="bg-white hover:border-emerald-400 border border-slate-200/80 rounded-2xl p-4 cursor-pointer transition-all space-y-2.5">
                    <div class="flex items-start justify-between gap-2">
                        <div>
                            <span class="text-[10px] font-bold uppercase text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">${g.type} • Code ${g.code}</span>
                            <h4 class="font-bold text-slate-900 text-sm sm:text-base mt-1">${g.name}</h4>
                            <p class="text-xs text-slate-500">${formatMoney(g.amountCdf)} / ${g.frequency.toLowerCase()} • Échéance : ${g.nextDueDate}</p>
                        </div>
                        <span class="text-xs font-extrabold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full">${pct}%</span>
                    </div>
                    <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div class="h-full emerald-gradient rounded-full" style="width:${pct}%"></div>
                    </div>
                    <div class="flex items-center justify-between text-xs text-slate-500 pt-1">
                        <span>Bénéficiaire : <strong class="text-slate-700">${g.nextBeneficiary}</strong></span>
                        <span class="text-emerald-700 font-bold">Voir membres & tours →</span>
                    </div>
                </div>`;
            }).join('');
        }

        function filterGroups(cat) {
            document.querySelectorAll('.filter-btn').forEach(btn => {
                const active = btn.dataset.filter === cat;
                btn.className = active
                    ? "filter-btn px-3.5 py-1.5 rounded-full text-xs font-bold bg-emerald-800 text-white"
                    : "filter-btn px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white text-slate-600 border border-slate-200";
            });
            const filtered = cat === 'all' ? groupsData : groupsData.filter(g => g.type === cat);
            renderGroupsList('all-groups-container', filtered);
            if (window.lucide) window.lucide.createIcons();
        }

        function openGroupDetail(id) {
            const g = groupsData.find(x => x.id === id);
            if (!g) return;
            setText('modal-group-type', g.type);
            setText('modal-group-code', `Code : ${g.code}`);
            setText('modal-group-title', g.name);
            setText('modal-group-subtitle', `Président : ${g.president} • Trésorier : ${g.treasurer}`);
            document.getElementById('modal-members-list').innerHTML = g.members.map(m => `
                <div class="flex items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <div class="flex items-center gap-2.5">
                        <span class="w-7 h-7 rounded-lg bg-emerald-950 text-amber-300 font-extrabold text-xs flex items-center justify-center">#${m.turn}</span>
                        <div>
                            <p class="text-xs font-bold text-slate-800">${m.name}</p>
                            <p class="text-[10px] text-slate-500">${m.role}</p>
                        </div>
                    </div>
                    ${statusBadge(m.status)}
                </div>
            `).join('');
            openModal('group-detail-modal');
        }

        function renderAnnouncements() {
            if (!document.getElementById('announcements-list')) return;
            document.getElementById('announcements-list').innerHTML = announcementsData.map(a => `
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <div class="flex items-center justify-between text-[10px] font-bold text-emerald-700">
                        <span>${a.group}</span>
                        <span class="text-slate-400">${a.date}</span>
                    </div>
                    <p class="text-xs font-bold text-slate-800">${a.title}</p>
                    <p class="text-[11px] text-slate-600">${a.body}</p>
                </div>
            `).join('');
        }

        function renderDeclareSelects() {
            if (!document.getElementById('declare-group-select') || !document.getElementById('announce-group-select')) return;
            const options = groupsData.map(g => `<option value="${g.id}">${g.name} (${formatMoney(g.amountCdf)})</option>`).join('');
            document.getElementById('declare-group-select').innerHTML = options;
            document.getElementById('announce-group-select').innerHTML = options;
        }

        function selectOperator(op, btn) {
            selectedOperator = op;
            document.querySelectorAll('.op-btn').forEach(b => {
                b.className = "op-btn border border-slate-200 bg-white rounded-xl p-2.5 text-xs font-bold text-slate-800";
            });
            btn.className = "op-btn border-2 border-emerald-600 bg-emerald-50/50 rounded-xl p-2.5 text-xs font-bold text-slate-800";
        }

        function handleDeclareContribution(e) {
            e.preventDefault();
            const gid = parseInt(document.getElementById('declare-group-select').value);
            const proof = document.getElementById('declare-proof-input').value.trim();
            const g = groupsData.find(x => x.id === gid);
            if (!g) return;

            contributionsData.unshift({
                id: Date.now(),
                groupName: g.name,
                member: currentUser.name,
                operator: selectedOperator,
                proof,
                amountCdf: g.amountCdf,
                date: "Aujourd'hui",
                status: "Déclarée",
                reason: ""
            });

            const me = g.members.find(m => m.name.includes('(Vous)'));
            if (me) me.status = "En attente de validation";

            activityLogData.unshift(`Aujourd'hui • Déclaration soumise pour ${g.name} (${proof})`);
            updateAllDisplays();
            showToast("Cotisation déclarée avec justificatif (en attente de validation).");
        }

        function renderContributions() {
            if (!document.getElementById('transactions-list')) return;
            document.getElementById('transactions-list').innerHTML = contributionsData.map(tx => `
                <div class="bg-white p-3.5 rounded-2xl border border-slate-200/80 space-y-2">
                    <div class="flex items-start justify-between gap-2">
                        <div>
                            <p class="text-xs font-bold text-slate-800">${tx.groupName}</p>
                            <p class="text-[11px] text-slate-500">${tx.member} • ${tx.operator} • Justificatif : <strong>${tx.proof}</strong></p>
                        </div>
                        <div class="text-right">
                            <p class="text-xs font-extrabold text-slate-900">${formatMoney(tx.amountCdf)}</p>
                            ${statusBadge(tx.status)}
                        </div>
                    </div>
                    ${tx.reason ? `<p class="text-[11px] text-rose-700 bg-rose-50 px-2.5 py-1 rounded-lg">Motif du rejet : ${tx.reason}</p>` : ''}
                    <div class="flex items-center justify-between pt-1 border-t border-slate-100 text-[11px]">
                        <span class="text-slate-400">${tx.date}</span>
                        <button onclick="openReceipt(${tx.id})" class="text-emerald-700 font-bold hover:underline">Reçu démo</button>
                    </div>
                </div>
            `).join('');
        }

        function openReceipt(id) {
            const tx = contributionsData.find(x => x.id === id);
            if (!tx) return;
            document.getElementById('receipt-content').innerHTML = `
                <p class="font-extrabold text-sm text-emerald-950">TONTINE+ — REÇU DE DÉMONSTRATION</p>
                <p>Référence : <strong>#REC-${tx.id}</strong></p>
                <p>Groupe : <strong>${tx.groupName}</strong></p>
                <p>Membre : <strong>${tx.member}</strong></p>
                <p>Montant : <strong>${formatMoney(tx.amountCdf)}</strong> (${tx.operator})</p>
                <p>Justificatif : <strong>${tx.proof}</strong></p>
                <p>Statut : <strong>${tx.status}</strong></p>
                <p class="text-[10px] text-slate-400 pt-2">Document fictif généré pour démonstration PWA.</p>
            `;
            openModal('receipt-modal');
        }

        function renderSchedules() {
            if (!document.getElementById('schedules-container')) return;
            document.getElementById('schedules-container').innerHTML = groupsData.map(g => `
                <div class="bg-white rounded-3xl p-4 border border-slate-200/80 space-y-3">
                    <div class="flex items-center justify-between">
                        <h4 class="font-bold text-slate-900 text-sm">${g.name}</h4>
                        <span class="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full">Échéance : ${g.nextDueDate}</span>
                    </div>
                    <div class="space-y-1.5">
                        ${g.members.map(m => `
                            <div class="flex items-center justify-between text-xs py-1 border-b border-slate-50">
                                <span><strong>#${m.turn}</strong> ${m.name}</span>
                                ${statusBadge(m.status)}
                            </div>
                        `).join('')}
                    </div>
                </div>
            `).join('');
        }

        function renderDirectory() {
            if (!document.getElementById('directory-members-list')) return;
            const names = [...new Set(groupsData.flatMap(g => g.members.map(m => m.name)))];
            document.getElementById('directory-members-list').innerHTML = names.map(n => `
                <div class="flex items-center justify-between py-2 border-b border-slate-100 last:border-0 text-xs">
                    <span class="font-bold text-slate-800">${n}</span>
                    <span class="text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-semibold">Membre vérifié</span>
                </div>
            `).join('');
        }

        function renderMemberClaims() {
            if (!document.getElementById('member-claims-list')) return;
            document.getElementById('member-claims-list').innerHTML = claimsData.map(c => `
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                    <div class="flex justify-between font-bold">
                        <span>${c.subject}</span>
                        <span class="text-amber-700">${c.status}</span>
                    </div>
                    <p class="text-slate-600">${c.message}</p>
                </div>
            `).join('');
        }

        function toggleCumulRule() {
            allowCumulPresidentTreasurer = !allowCumulPresidentTreasurer;
            const btn = document.getElementById('toggle-cumul-btn');
            btn.textContent = allowCumulPresidentTreasurer ? "Autorisé (selon règles)" : "Interdit (rôles séparés)";
            btn.className = allowCumulPresidentTreasurer
                ? "px-2.5 py-1 rounded-lg text-xs font-extrabold bg-emerald-100 text-emerald-800"
                : "px-2.5 py-1 rounded-lg text-xs font-extrabold bg-rose-100 text-rose-800";
            showToast("Règle de cumul mise à jour.");
        }

        function renderBureauViews() {
            if (!document.getElementById('president-late-list') || !document.getElementById('treasurer-declarations-list') || !document.getElementById('sensitive-ops-list')) return;
            const lateMembers = groupsData.flatMap(g => g.members.filter(m => m.status === "En retard").map(m => ({ group: g.name, name: m.name })));
            document.getElementById('president-late-list').innerHTML = lateMembers.length
                ? lateMembers.map(l => `<div class="p-2.5 rounded-xl bg-red-50 text-red-800 text-xs font-semibold flex justify-between"><span>${l.name} (${l.group})</span><span>En retard</span></div>`).join('')
                : `<p class="text-xs text-slate-400">Aucun retard signalé.</p>`;

            document.getElementById('president-claims-list').innerHTML = claimsData.map(c => `
                <div class="p-2.5 rounded-xl bg-slate-50 text-xs flex items-center justify-between">
                    <span><strong>${c.subject}</strong> — ${c.message}</span>
                    <button onclick="resolveClaim(${c.id})" class="text-emerald-700 font-bold ml-2">Traiter</button>
                </div>
            `).join('');

            const toVerify = contributionsData.filter(c => c.status === "Déclarée" || c.status === "En attente de validation");
            document.getElementById('treasurer-declarations-list').innerHTML = toVerify.length
                ? toVerify.map(c => `
                    <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div>
                            <p class="font-bold text-slate-900">${c.member} • ${c.groupName}</p>
                            <p class="text-slate-500">${formatMoney(c.amountCdf)} via ${c.operator} • Justificatif : <strong>${c.proof}</strong></p>
                        </div>
                        <div class="flex gap-2">
                            <button onclick="treasurerConfirm(${c.id})" class="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-xl">Confirmer</button>
                            <button onclick="treasurerReject(${c.id})" class="bg-rose-600 hover:bg-rose-700 text-white font-bold px-3 py-1.5 rounded-xl">Rejeter</button>
                        </div>
                    </div>
                `).join('')
                : `<p class="text-xs text-slate-400">Aucune cotisation déclarée en attente de vérification.</p>`;

            document.getElementById('sensitive-ops-list').innerHTML = sensitiveOpsData.map(op => `
                <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div>
                        <p class="font-bold text-slate-900">${op.label}</p>
                        <p class="text-slate-500 mt-0.5">
                            Président : <strong>${op.approvedByPresident ? 'Validé' : 'En attente'}</strong> •
                            Trésorier : <strong>${op.approvedByTreasurer ? 'Validé' : 'En attente'}</strong>
                        </p>
                    </div>
                    <div class="flex gap-2">
                        <button onclick="approveSensitive(${op.id}, 'pres')" class="px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 font-bold">Visa Président</button>
                        <button onclick="approveSensitive(${op.id}, 'tres')" class="px-2.5 py-1.5 rounded-xl bg-amber-500 text-white font-bold">Visa Trésorier</button>
                    </div>
                </div>
            `).join('');
        }

        function treasurerConfirm(id) {
            const c = contributionsData.find(x => x.id === id);
            if (!c) return;
            c.status = "Confirmée";
            activityLogData.unshift(`Aujourd'hui • Trésorier a confirmé ${formatMoney(c.amountCdf)} (${c.member})`);
            updateAllDisplays();
            showToast("Cotisation confirmée et ajoutée aux recettes confirmées.");
        }

        function treasurerReject(id) {
            const c = contributionsData.find(x => x.id === id);
            if (!c) return;
            c.status = "Rejetée";
            c.reason = "Justificatif non conforme ou référence introuvable";
            activityLogData.unshift(`Aujourd'hui • Trésorier a rejeté la déclaration de ${c.member}`);
            updateAllDisplays();
            showToast("Déclaration rejetée avec motif.");
        }

        function approveSensitive(id, role) {
            const op = sensitiveOpsData.find(x => x.id === id);
            if (!op) return;
            if (role === 'pres') op.approvedByPresident = true;
            if (role === 'tres') op.approvedByTreasurer = true;
            if (op.approvedByPresident && op.approvedByTreasurer) {
                showToast("Double validation complète : opération sensible exécutée !");
            } else {
                showToast("Visa enregistré. Deuxième validation requise.");
            }
            updateAllDisplays();
        }

        function resolveClaim(id) {
            const cl = claimsData.find(x => x.id === id);
            if (cl) cl.status = "Résolue";
            updateAllDisplays();
            showToast("Réclamation marquée comme résolue.");
        }

        function handlePublishAnnouncement(e) {
            e.preventDefault();
            const gid = parseInt(document.getElementById('announce-group-select').value);
            const g = groupsData.find(x => x.id === gid);
            announcementsData.unshift({
                group: g ? g.name : "Groupe",
                title: document.getElementById('announce-title').value.trim(),
                body: document.getElementById('announce-body').value.trim(),
                date: "À l'instant"
            });
            e.target.reset();
            updateAllDisplays();
            showToast("Annonce publiée aux membres.");
        }

        function renderAdminViews() {
            if (!document.getElementById('admin-groups-table') || !document.getElementById('admin-reports-list') || !document.getElementById('admin-activity-log')) return;
            setText('admin-groups-count', groupsData.length);
            const openReports = reportsData.filter(r => r.status === "Ouvert").length;
            setText('admin-reports-count', openReports);

            document.getElementById('admin-groups-table').innerHTML = groupsData.map(g => `
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs flex items-center justify-between">
                    <div>
                        <p class="font-bold text-slate-900">${g.name} <span class="text-slate-400">(${g.code})</span></p>
                        <p class="text-slate-500">Président : ${g.president} • Trésorier : ${g.treasurer}</p>
                    </div>
                    <span class="font-bold text-emerald-700">${formatMoney(g.amountCdf)}</span>
                </div>
            `).join('');

            document.getElementById('admin-reports-list').innerHTML = reportsData.map(r => `
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs flex items-center justify-between gap-2">
                    <div>
                        <p class="font-bold text-slate-900">${r.group}</p>
                        <p class="text-slate-500">${r.reason}</p>
                    </div>
                    ${r.status === "Ouvert"
                        ? `<button onclick="closeReport(${r.id})" class="px-2.5 py-1 rounded-lg bg-slate-900 text-white font-bold shrink-0">Clôturer</button>`
                        : `<span class="text-emerald-700 font-bold">Clôturé</span>`}
                </div>
            `).join('');

            document.getElementById('admin-activity-log').innerHTML = activityLogData.map(line => `
                <div class="py-1.5 border-b border-slate-100 last:border-0">${line}</div>
            `).join('');
        }

        function closeReport(id) {
            const r = reportsData.find(x => x.id === id);
            if (r) r.status = "Clôturé";
            updateAllDisplays();
            showToast("Signalement clôturé par l'administrateur général.");
        }

        function renderNotifications() {
            if (!document.getElementById('notifications-list')) return;
            document.getElementById('notifications-list').innerHTML = notificationsData.map(n => `
                <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-100">${n}</div>
            `).join('');
        }

        function handleCreateGroup(e) {
            e.preventDefault();
            const name = document.getElementById('new-group-name').value.trim();
            const type = document.getElementById('new-group-type').value;
            const enteredAmount = parseFloat(document.getElementById('new-group-amount').value);
            const amountCdf = currentCurrency === 'USD' ? Math.round(enteredAmount * demoExchangeRate) : enteredAmount;
            const frequency = document.getElementById('new-group-freq').value;
            const code = "RDC-" + Math.floor(100 + Math.random() * 900);

            groupsData.unshift({
                id: Date.now(),
                code,
                name,
                type,
                president: currentUser.name,
                treasurer: currentUser.name,
                amountCdf,
                frequency,
                nextDueDate: "15 Déc. 2026",
                currentCycle: 1,
                totalCycles: 4,
                nextBeneficiary: currentUser.name,
                daysLeft: 10,
                members: [
                    { name: `${currentUser.name} (Vous)`, turn: 1, status: "Confirmée", role: "Créateur • Tour 1" },
                    { name: "Membre Invité 2", turn: 2, status: "Déclarée", role: "Tour 2" }
                ]
            });

            closeModal('create-group-modal');
            e.target.reset();
            groupAmountDisplayCurrency = 'CDF';
            updateGroupAmountDisplay(currentCurrency);
            updateAllDisplays();
            showToast(`Groupe "${name}" créé (Code : ${code}).`);
        }

        function handleJoinGroup(e) {
            e.preventDefault();
            const code = document.getElementById('join-code-input').value.trim().toUpperCase();
            let g = groupsData.find(x => x.code === code);
            if (!g) {
                g = {
                    id: Date.now(),
                    code,
                    name: `Groupe rejoint (${code})`,
                    type: "Tontine rotative",
                    president: "Clarisse Kabeya",
                    treasurer: "Emmanuel Tshibangu",
                    amountCdf: 114000,
                    frequency: "Mensuelle",
                    nextDueDate: "18 Déc. 2026",
                    currentCycle: 1,
                    totalCycles: 4,
                    nextBeneficiary: "Clarisse Kabeya",
                    daysLeft: 13,
                    members: [
                        { name: "Clarisse Kabeya", turn: 1, status: "Confirmée", role: "Présidente" },
                        { name: `${currentUser.name} (Vous)`, turn: 2, status: "Déclarée", role: "Nouveau membre" }
                    ]
                };
                groupsData.unshift(g);
            }
            closeModal('join-group-modal');
            e.target.reset();
            updateAllDisplays();
            showToast(`Vous avez rejoint le groupe avec le code ${code}.`);
        }

        function switchDemoProfile(name, city) {
            currentUser = { name, city };
            document.getElementById('edit-profile-name').value = name;
            document.getElementById('edit-profile-city').value = city;
            closeModal('profile-modal');
            updateAllDisplays();
            showToast(`Connecté en tant que ${name}.`);
        }

        function handleUpdateProfile(e) {
            e.preventDefault();
            currentUser.name = document.getElementById('edit-profile-name').value.trim();
            currentUser.city = document.getElementById('edit-profile-city').value.trim();
            closeModal('profile-modal');
            updateAllDisplays();
            showToast("Profil de démonstration mis à jour.");
        }

        function handleSubmitClaim(e) {
            e.preventDefault();
            claimsData.unshift({
                id: Date.now(),
                subject: document.getElementById('claim-subject').value.trim(),
                message: document.getElementById('claim-message').value.trim(),
                status: "Envoyée"
            });
            closeModal('claim-modal');
            e.target.reset();
            updateAllDisplays();
            showToast("Réclamation enregistrée.");
        }

        function openModal(id) {
            document.getElementById(id).classList.remove('hidden');
            if (id === 'create-group-modal') updateGroupAmountDisplay(currentCurrency);
            if (window.lucide) window.lucide.createIcons();
        }

        function closeModal(id) {
            document.getElementById(id).classList.add('hidden');
        }

        function showToast(msg) {
            const container = document.getElementById('toast-container');
            const div = document.createElement('div');
            div.className = "bg-emerald-950 text-white border border-emerald-700 px-4 py-3 rounded-2xl shadow-xl text-xs font-semibold flex items-center gap-2";
            div.innerHTML = `<span class="w-2 h-2 rounded-full bg-amber-400 shrink-0"></span><span>${msg}</span>`;
            container.appendChild(div);
            setTimeout(() => div.remove(), 3000);
        }


function renderBottomNavigation() {
    const container = document.getElementById('bottom-navigation-items');
    if (!container) return;
    const items = bottomNavigationBySpace[activeSpace] || bottomNavigationBySpace.membre;
    container.style.gridTemplateColumns = `repeat(${items.length}, minmax(0, 1fr))`;
    container.innerHTML = items.map(item => {
        const active = activeSubView === item.id || (activeSpace === 'admin' && item.id === 'admin-overview');
        const action = activeSpace === 'admin'
            ? "switchSpace('admin', 'admin-overview')"
            : `switchSubView('${activeSpace}', '${item.id}')`;
        return `
            <button type="button" onclick="${action}" aria-label="${item.label}" aria-current="${active ? 'page' : 'false'}"
                class="flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[10px] font-bold transition-colors ${active ? 'text-emerald-800' : 'text-slate-500 hover:text-emerald-700'}">
                <i data-lucide="${item.icon}" class="h-5 w-5 ${active ? 'text-emerald-700' : 'text-slate-400'}"></i>
                <span class="truncate max-w-full">${item.label}</span>
                ${active ? '<span class="h-1 w-4 rounded-full bg-amber-400"></span>' : '<span class="h-1 w-4"></span>'}
            </button>
        `;
    }).join('');
    if (window.lucide) window.lucide.createIcons();
}


// Enregistrement des fonctions globales uniquement dans le navigateur.
if (typeof window !== "undefined") {
    window.initializeTontineLegacy = function () {
        switchSpace('membre', 'accueil');
        renderBottomNavigation();
    };

    // Expose les actions utilisées par les attributs onclick historiques.
    Object.assign(window, { formatMoney, toggleSidebar, switchSpace, switchSubView, changeLanguage, changeCurrency, toggleCurrency, statusBadge, updateAllDisplays, renderGroupsList, filterGroups, openGroupDetail, renderAnnouncements, renderDeclareSelects, selectOperator, handleDeclareContribution, renderContributions, openReceipt, renderSchedules, renderDirectory, renderMemberClaims, toggleCumulRule, renderBureauViews, treasurerConfirm, treasurerReject, approveSensitive, resolveClaim, handlePublishAnnouncement, renderAdminViews, closeReport, renderNotifications, handleCreateGroup, handleJoinGroup, switchDemoProfile, handleUpdateProfile, handleSubmitClaim, openModal, closeModal, showToast, renderBottomNavigation });
}

